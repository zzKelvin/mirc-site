import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { calculateMemberFrequency } from "@/lib/attendance-calc";
import { getBirthdayInfo } from "@/lib/birthday";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: Request) {
  try {
    await requireAuth();
    await ensureSeeded();

    const { searchParams } = new URL(request.url);
    const search = (searchParams.get("search") || "").trim().toLowerCase();
    const status = searchParams.get("status") || "";
    const level = searchParams.get("level") || "";
    const baptism = searchParams.get("baptism") || "";
    const onlyFollowUp = searchParams.get("followUp") === "true";
    const sortBy = searchParams.get("sortBy") || "name";
    const sortOrder = searchParams.get("sortOrder") === "desc" ? "desc" : "asc";

    const [members, services, attendances, attSettings] = await Promise.all([
      prisma.member.findMany({ orderBy: { fullName: "asc" } }),
      prisma.service.findMany({ orderBy: { serviceDate: "desc" } }),
      prisma.attendance.findMany(),
      prisma.attendanceSettings.findUnique({ where: { id: "default" } }),
    ]);

    const settings = attSettings ?? {
      normalMaxAbsences: 1,
      attentionThreshold: 2,
      warningThreshold: 3,
      criticalThreshold: 4,
      normalColor: "#16A34A",
      attentionColor: "#EAB308",
      warningColor: "#F97316",
      criticalColor: "#DC2626",
    };

    const now = new Date();

    let enriched = members.map((m) => {
      const frequency = calculateMemberFrequency(
        m,
        services,
        attendances,
        settings,
        now
      );
      const birthday = getBirthdayInfo(m.birthDate, now);
      return {
        ...m,
        frequency,
        birthday,
      };
    });

    if (search) {
      const digitsSearch = search.replace(/\D/g, "");
      enriched = enriched.filter((m) => {
        const nameMatch = m.fullName.toLowerCase().includes(search);
        const phoneMatch =
          m.phone.toLowerCase().includes(search) ||
          (digitsSearch.length > 0 &&
            m.phone.replace(/\D/g, "").includes(digitsSearch));
        return nameMatch || phoneMatch;
      });
    }

    if (status) {
      enriched = enriched.filter((m) => m.status === status);
    }

    if (level) {
      enriched = enriched.filter((m) => m.frequency.level === level);
    }

    if (baptism === "baptized") {
      enriched = enriched.filter((m) => m.isBaptized);
    } else if (baptism === "not_baptized") {
      enriched = enriched.filter((m) => !m.isBaptized);
    } else if (baptism === "wants_baptism") {
      enriched = enriched.filter((m) => !m.isBaptized && m.wantsBaptism === true);
    }

    if (onlyFollowUp) {
      enriched = enriched.filter(
        (m) => m.status === "ATIVO" && m.frequency.needsFollowUp
      );
    }

    enriched.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "lastPresence") {
        const ta = a.frequency.lastPresenceDate
          ? new Date(a.frequency.lastPresenceDate).getTime()
          : 0;
        const tb = b.frequency.lastPresenceDate
          ? new Date(b.frequency.lastPresenceDate).getTime()
          : 0;
        cmp = ta - tb;
      } else if (sortBy === "absences") {
        cmp = a.frequency.consecutiveAbsences - b.frequency.consecutiveAbsences;
      } else if (sortBy === "birthdays") {
        const da = a.birthday ? a.birthday.daysUntil : 9999;
        const db = b.birthday ? b.birthday.daysUntil : 9999;
        cmp = da - db;
      } else {
        cmp = a.fullName.localeCompare(b.fullName, "pt-BR");
      }
      return sortOrder === "desc" ? -cmp : cmp;
    });

    return NextResponse.json({ members: enriched, settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Members GET error:", error);
    return NextResponse.json(
      { error: "Erro ao listar membros." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    await ensureSeeded();

    const body = await request.json();
    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const birthDateRaw = body.birthDate ? String(body.birthDate).trim() : "";

    if (!fullName || !phone || !birthDateRaw) {
      return NextResponse.json(
        { error: "Nome completo, telefone e data de nascimento são obrigatórios." },
        { status: 400 }
      );
    }

    const allowedStatuses = [
      "ATIVO",
      "INATIVO",
      "AGUARDANDO_APROVACAO",
      "AFASTADO",
    ];
    const status = allowedStatuses.includes(body.status)
      ? body.status
      : "ATIVO";

    const birthDate = new Date(`${birthDateRaw.slice(0, 10)}T12:00:00`);
    const registrationDate = body.registrationDate
      ? new Date(`${String(body.registrationDate).slice(0, 10)}T12:00:00`)
      : new Date();

    const isBaptized = Boolean(body.isBaptized);

    const member = await prisma.member.create({
      data: {
        fullName,
        phone,
        address: String(body.address || "").trim(),
        neighborhood: String(body.neighborhood || "").trim(),
        city: String(body.city || "").trim(),
        birthDate,
        photoUrl: body.photoUrl ? String(body.photoUrl).trim() : null,
        observations: body.observations
          ? String(body.observations).trim()
          : null,
        ministryInterest: body.ministryInterest
          ? String(body.ministryInterest).trim()
          : null,
        isBaptized,
        baptismDenom:
          isBaptized && body.baptismDenom
            ? String(body.baptismDenom).trim()
            : null,
        wantsBaptism: !isBaptized
          ? typeof body.wantsBaptism === "boolean"
            ? body.wantsBaptism
            : null
          : null,
        acceptedJesus: !isBaptized
          ? typeof body.acceptedJesus === "boolean"
            ? body.acceptedJesus
            : null
          : null,
        status,
        registrationDate,
        lgpdAccepted: true,
        lgpdAcceptedAt: new Date(),
        reviewedById: session.id,
        reviewedAt: new Date(),
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "CREATE",
      entity: "Member",
      entityId: member.id,
      details: `Membro cadastrado: ${member.fullName} (${member.status})`,
    });

    return NextResponse.json({ member }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Members POST error:", error);
    return NextResponse.json(
      { error: "Erro ao cadastrar membro." },
      { status: 500 }
    );
  }
}
