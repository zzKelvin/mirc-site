import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword, requireAdmin } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireAdmin();
    const { id } = await context.params;
    const body = await request.json();

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Usuário não encontrado." },
        { status: 404 }
      );
    }

    if (id === session.id && body.active === false) {
      return NextResponse.json(
        { error: "Você não pode desativar sua própria conta." },
        { status: 400 }
      );
    }

    const updateData: {
      name?: string;
      email?: string;
      role?: string;
      active?: boolean;
      passwordHash?: string;
    } = {};

    if (body.name !== undefined) updateData.name = String(body.name).trim();
    if (body.email !== undefined)
      updateData.email = String(body.email).trim().toLowerCase();
    if (body.role !== undefined)
      updateData.role = body.role === "ADMIN" ? "ADMIN" : "SECRETARIO";
    if (body.active !== undefined) updateData.active = Boolean(body.active);
    if (body.password && String(body.password).length >= 6) {
      updateData.passwordHash = await hashPassword(String(body.password));
    }

    const updated = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        active: true,
        createdAt: true,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "UPDATE",
      entity: "User",
      entityId: updated.id,
      details: `Usuário atualizado: ${updated.email} (${updated.role}, Ativo=${updated.active})`,
    });

    return NextResponse.json({ user: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Erro ao atualizar usuário." },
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

    if (id === session.id) {
      return NextResponse.json(
        { error: "Você não pode excluir sua própria conta." },
        { status: 400 }
      );
    }

    const existing = await prisma.user.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json(
        { error: "Usuário não encontrado." },
        { status: 404 }
      );
    }

    await prisma.user.delete({ where: { id } });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "DELETE",
      entity: "User",
      entityId: id,
      details: `Usuário removido: ${existing.email}`,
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
      { error: "Erro ao excluir usuário." },
      { status: 500 }
    );
  }
}
