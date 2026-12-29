import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { calculateMemberFrequency } from "@/lib/attendance-calc";
import { getBirthdayInfo } from "@/lib/birthday";
import { recordAuditLog } from "@/lib/audit";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await context.params;

    const member = await prisma.member.findUnique({
      where: { id },
      include: {
        reviewedBy: { select: { id: true, name: true } },
      },
    });

    if (!member) {
      return NextResponse.json(
        { error: "Membro não encontrado." },
        { status: 404 }
      );
    }

    const [services, attendances, attSettings] = await Promise.all([
      prisma.service.findMany({ orderBy: { serviceDate: "desc" } }),
      prisma.attendance.findMany({ where: { memberId: id } }),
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

    const frequency = calculateMemberFrequency(
      member,
      services,
      attendances,
      settings
    );
    const birthday = getBirthdayInfo(member.birthDate);

    const attMap = new Map(attendances.map((a) => [a.serviceId, a.present]));
    const regStart = new Date(member.registrationDate);
    regStart.setHours(0, 0, 0, 0);
    const nowEnd = new Date();
    nowEnd.setHours(23, 59, 59, 999);

    const history = services
      .filter((s) => {
        const sd = new Date(s.serviceDate);
        return (
          s.status === "REALIZADO" &&
          sd.getTime() <= nowEnd.getTime() &&
          sd.getTime() >= regStart.getTime()
        );
      })
      .map((s) => ({
        serviceId: s.id,
        title: s.title,
        serviceDate: s.serviceDate,
        startTime: s.startTime,
        present: attMap.get(s.id) === true,
      }));

    return NextResponse.json({ member, frequency, birthday, history, settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Member GET error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar membro." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Membro não encontrado." },
        { status: 404 }
      );
    }

    const allowedStatuses = [
      "ATIVO",
      "INATIVO",
      "AGUARDANDO_APROVACAO",
      "AFASTADO",
    ];
    const nextStatus =
      body.status && allowedStatuses.includes(body.status)
        ? body.status
        : existing.status;

    const isApproval =
      existing.status === "AGUARDANDO_APROVACAO" && nextStatus === "ATIVO";

    const updated = await prisma.member.update({
      where: { id },
      data: {
        fullName:
          body.fullName !== undefined
            ? String(body.fullName).trim()
            : existing.fullName,
        phone:
          body.phone !== undefined ? String(body.phone).trim() : existing.phone,
        address:
          body.address !== undefined
            ? String(body.address).trim()
            : existing.address,
        neighborhood:
          body.neighborhood !== undefined
            ? String(body.neighborhood).trim()
            : existing.neighborhood,
        city:
          body.city !== undefined ? String(body.city).trim() : existing.city,
        birthDate:
          body.birthDate !== undefined
            ? body.birthDate
              ? new Date(`${String(body.birthDate).slice(0, 10)}T12:00:00`)
              : null
            : existing.birthDate,
        photoUrl:
          body.photoUrl !== undefined ? body.photoUrl : existing.photoUrl,
        observations:
          body.observations !== undefined
            ? body.observations
            : existing.observations,
        ministryInterest:
          body.ministryInterest !== undefined
            ? body.ministryInterest
            : existing.ministryInterest,
        isBaptized:
          body.isBaptized !== undefined
            ? Boolean(body.isBaptized)
            : existing.isBaptized,
        baptismDenom:
          body.baptismDenom !== undefined
            ? body.baptismDenom
            : existing.baptismDenom,
        wantsBaptism:
          body.wantsBaptism !== undefined
            ? body.wantsBaptism
            : existing.wantsBaptism,
        acceptedJesus:
          body.acceptedJesus !== undefined
            ? body.acceptedJesus
            : existing.acceptedJesus,
        status: nextStatus,
        reviewedById: isApproval ? session.id : existing.reviewedById,
        reviewedAt: isApproval ? new Date() : existing.reviewedAt,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: isApproval ? "APPROVE" : "UPDATE",
      entity: "Member",
      entityId: updated.id,
      details: isApproval
        ? `Cadastro público aprovado: ${updated.fullName}`
        : `Membro atualizado: ${updated.fullName} (Status: ${updated.status})`,
    });

    return NextResponse.json({ member: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Member PATCH error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar membro." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;

    const existing = await prisma.member.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Membro não encontrado." },
        { status: 404 }
      );
    }

    // Secretário pode rejeitar pendentes, mas exclusão definitiva de membros ativos/inativos é restrita ao Admin
    if (
      session.role !== "ADMIN" &&
      existing.status !== "AGUARDANDO_APROVACAO"
    ) {
      return NextResponse.json(
        { error: "Apenas administradores podem excluir membros cadastrados." },
        { status: 403 }
      );
    }

    await prisma.member.delete({ where: { id } });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action:
        existing.status === "AGUARDANDO_APROVACAO" ? "REJECT" : "DELETE",
      entity: "Member",
      entityId: id,
      details: `Membro removido: ${existing.fullName}`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Member DELETE error:", error);
    return NextResponse.json(
      { error: "Erro ao excluir membro." },
      { status: 500 }
    );
  }
}
