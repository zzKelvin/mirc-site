import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.messageTemplate.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Modelo não encontrado." },
        { status: 404 }
      );
    }

    const updated = await prisma.messageTemplate.update({
      where: { id },
      data: {
        name: body.name !== undefined ? String(body.name).trim() : existing.name,
        category:
          body.category !== undefined
            ? String(body.category).trim()
            : existing.category,
        message:
          body.message !== undefined
            ? String(body.message).trim()
            : existing.message,
        active: body.active !== undefined ? Boolean(body.active) : existing.active,
      },
    });

    return NextResponse.json({ template: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao atualizar modelo." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    await requireAuth();
    const { id } = await context.params;
    await prisma.messageTemplate.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao excluir modelo." },
      { status: 500 }
    );
  }
}
