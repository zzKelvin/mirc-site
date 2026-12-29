import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.serviceSchedule.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Programação não encontrada." },
        { status: 404 }
      );
    }

    const updated = await prisma.serviceSchedule.update({
      where: { id },
      data: {
        title: body.title !== undefined ? String(body.title).trim() : existing.title,
        dayOfWeek:
          body.dayOfWeek !== undefined
            ? String(body.dayOfWeek).trim()
            : existing.dayOfWeek,
        startTime:
          body.startTime !== undefined
            ? String(body.startTime).trim()
            : existing.startTime,
        description:
          body.description !== undefined ? body.description : existing.description,
        sortOrder:
          body.sortOrder !== undefined ? Number(body.sortOrder) : existing.sortOrder,
        active: body.active !== undefined ? Boolean(body.active) : existing.active,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "UPDATE",
      entity: "ServiceSchedule",
      entityId: updated.id,
      details: `Programação atualizada: ${updated.title}`,
    });

    return NextResponse.json({ schedule: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Erro ao atualizar programação." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    const { id } = await context.params;

    const existing = await prisma.serviceSchedule.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Programação não encontrada." },
        { status: 404 }
      );
    }

    await prisma.serviceSchedule.delete({ where: { id } });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "DELETE",
      entity: "ServiceSchedule",
      entityId: id,
      details: `Programação removida: ${existing.title}`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Erro ao remover programação." },
      { status: 500 }
    );
  }
}
