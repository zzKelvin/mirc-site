import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAuth();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Culto não encontrado." },
        { status: 404 }
      );
    }

    const updated = await prisma.service.update({
      where: { id },
      data: {
        title:
          body.title !== undefined ? String(body.title).trim() : existing.title,
        description:
          body.description !== undefined
            ? body.description
            : existing.description,
        serviceDate: body.serviceDate
          ? new Date(`${String(body.serviceDate).slice(0, 10)}T12:00:00`)
          : existing.serviceDate,
        startTime:
          body.startTime !== undefined
            ? String(body.startTime).trim()
            : existing.startTime,
        status:
          body.status &&
          ["REALIZADO", "AGENDADO", "CANCELADO"].includes(body.status)
            ? body.status
            : existing.status,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "UPDATE",
      entity: "Service",
      entityId: updated.id,
      details: `Culto atualizado: ${updated.title} (${updated.status})`,
    });

    return NextResponse.json({ service: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Service PATCH error:", error);
    return NextResponse.json(
      { error: "Erro ao atualizar culto." },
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

    const existing = await prisma.service.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Culto não encontrado." },
        { status: 404 }
      );
    }

    await prisma.service.delete({ where: { id } });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "DELETE",
      entity: "Service",
      entityId: id,
      details: `Culto excluído: ${existing.title}`,
    });

    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Service DELETE error:", error);
    return NextResponse.json(
      { error: "Erro ao excluir culto." },
      { status: 500 }
    );
  }
}
