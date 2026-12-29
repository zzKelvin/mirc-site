import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const serviceId = searchParams.get("serviceId");

    if (!serviceId) {
      return NextResponse.json(
        { error: "Informe o serviceId." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Culto não encontrado." },
        { status: 404 }
      );
    }

    const [members, attendances] = await Promise.all([
      prisma.member.findMany({
        where: { status: "ATIVO" },
        orderBy: { fullName: "asc" },
      }),
      prisma.attendance.findMany({
        where: { serviceId },
      }),
    ]);

    const attMap = new Map(attendances.map((a) => [a.memberId, a.present]));

    const checklist = members.map((m) => ({
      memberId: m.id,
      fullName: m.fullName,
      phone: m.phone,
      photoUrl: m.photoUrl,
      present: attMap.get(m.id) === true,
      hasRecord: attMap.has(m.id),
    }));

    return NextResponse.json({ service, checklist });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Attendance GET error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar lista de frequência." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();

    const serviceId = String(body.serviceId || "").trim();
    const records = Array.isArray(body.records) ? body.records : [];

    if (!serviceId) {
      return NextResponse.json(
        { error: "Culto não selecionado." },
        { status: 400 }
      );
    }

    const service = await prisma.service.findUnique({
      where: { id: serviceId },
    });
    if (!service) {
      return NextResponse.json(
        { error: "Culto não encontrado." },
        { status: 404 }
      );
    }

    // Deduplicate by memberId and upsert atomically
    const uniqueRecords = new Map<string, boolean>();
    for (const r of records) {
      if (r && typeof r.memberId === "string") {
        uniqueRecords.set(r.memberId, Boolean(r.present));
      }
    }

    await prisma.$transaction(
      Array.from(uniqueRecords.entries()).map(([memberId, present]) =>
        prisma.attendance.upsert({
          where: {
            memberId_serviceId: {
              memberId,
              serviceId,
            },
          },
          update: {
            present,
            registeredById: session.id,
          },
          create: {
            memberId,
            serviceId,
            present,
            registeredById: session.id,
          },
        })
      )
    );

    const presentCount = Array.from(uniqueRecords.values()).filter(Boolean).length;

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "ATTENDANCE",
      entity: "Service",
      entityId: serviceId,
      details: `Frequência salva para "${service.title}": ${presentCount} presentes de ${uniqueRecords.size} registros.`,
    });

    return NextResponse.json({
      ok: true,
      savedCount: uniqueRecords.size,
      presentCount,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Attendance POST error:", error);
    return NextResponse.json(
      { error: "Erro ao salvar presenças." },
      { status: 500 }
    );
  }
}
