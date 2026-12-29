import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  try {
    await requireAuth();
    await ensureSeeded();
    const templates = await prisma.messageTemplate.findMany({
      orderBy: { createdAt: "asc" },
    });
    return NextResponse.json({ templates });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao carregar modelos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAuth();
    const body = await request.json();

    const name = String(body.name || "").trim();
    const category = String(body.category || "OUTRO").trim();
    const message = String(body.message || "").trim();

    if (!name || !message) {
      return NextResponse.json(
        { error: "Nome e texto da mensagem são obrigatórios." },
        { status: 400 }
      );
    }

    const template = await prisma.messageTemplate.create({
      data: {
        name,
        category,
        message,
        active: body.active !== false,
      },
    });

    return NextResponse.json({ template }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao criar modelo." },
      { status: 500 }
    );
  }
}
