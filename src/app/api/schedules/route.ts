import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  await ensureSeeded();
  const schedules = await prisma.serviceSchedule.findMany({
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ schedules });
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin();
    const body = await request.json();

    const title = String(body.title || "").trim();
    const dayOfWeek = String(body.dayOfWeek || "").trim();
    const startTime = String(body.startTime || "").trim();

    if (!title || !dayOfWeek || !startTime) {
      return NextResponse.json(
        { error: "Nome do culto, dia da semana e horário são obrigatórios." },
        { status: 400 }
      );
    }

    const schedule = await prisma.serviceSchedule.create({
      data: {
        title,
        dayOfWeek,
        startTime,
        description: body.description ? String(body.description).trim() : null,
        sortOrder: Number(body.sortOrder) || 0,
        active: body.active !== false,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "CREATE",
      entity: "ServiceSchedule",
      entityId: schedule.id,
      details: `Programação criada: ${schedule.title} (${schedule.dayOfWeek} - ${schedule.startTime})`,
    });

    return NextResponse.json({ schedule }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Erro ao criar programação." },
      { status: 500 }
    );
  }
}
