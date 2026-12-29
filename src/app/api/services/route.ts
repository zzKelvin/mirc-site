import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    await requireAuth();
    await ensureSeeded();

    const services = await prisma.service.findMany({
      orderBy: { serviceDate: "desc" },
      include: {
        attendances: {
          select: { present: true },
        },
      },
    });

    const formatted = services.map((s) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      serviceDate: s.serviceDate,
      startTime: s.startTime,
      status: s.status,
      createdAt: s.createdAt,
      presentCount: s.attendances.filter((a) => a.present).length,
      totalRecords: s.attendances.length,
    }));

    return NextResponse.json({ services: formatted });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Services GET error:", error);
    return NextResponse.json(
      { error: "Erro ao listar cultos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAuth();
    const body = await request.json();

    const title = String(body.title || "").trim();
    const dateStr = String(body.serviceDate || "").trim();
    const startTime = String(body.startTime || "19:00").trim();
    const status = ["REALIZADO", "AGENDADO", "CANCELADO"].includes(body.status)
      ? body.status
      : "REALIZADO";

    if (!title || !dateStr) {
      return NextResponse.json(
        { error: "Título e data do culto são obrigatórios." },
        { status: 400 }
      );
    }

    const serviceDate = new Date(`${dateStr.slice(0, 10)}T12:00:00`);
    if (Number.isNaN(serviceDate.getTime())) {
      return NextResponse.json(
        { error: "Data do culto inválida." },
        { status: 400 }
      );
    }

    const service = await prisma.service.create({
      data: {
        title,
        description: body.description ? String(body.description).trim() : null,
        serviceDate,
        startTime,
        status,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "CREATE",
      entity: "Service",
      entityId: service.id,
      details: `Culto registrado: ${service.title} em ${dateStr.slice(0, 10)} (${service.status})`,
    });

    return NextResponse.json({ service }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Services POST error:", error);
    return NextResponse.json(
      { error: "Erro ao criar culto." },
      { status: 500 }
    );
  }
}
