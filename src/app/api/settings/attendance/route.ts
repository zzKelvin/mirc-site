import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    await requireAuth();
    await ensureSeeded();
    const settings = await prisma.attendanceSettings.findUnique({
      where: { id: "default" },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao carregar configurações de frequência." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdmin();
    await ensureSeeded();
    const body = await request.json();

    const normalMaxAbsences = Math.max(0, Number(body.normalMaxAbsences ?? 1));
    const attentionThreshold = Math.max(1, Number(body.attentionThreshold ?? 2));
    const warningThreshold = Math.max(
      attentionThreshold,
      Number(body.warningThreshold ?? 3)
    );
    const criticalThreshold = Math.max(
      warningThreshold,
      Number(body.criticalThreshold ?? 4)
    );

    const updated = await prisma.attendanceSettings.update({
      where: { id: "default" },
      data: {
        normalMaxAbsences,
        attentionThreshold,
        warningThreshold,
        criticalThreshold,
        normalColor: String(body.normalColor || "#16A34A"),
        attentionColor: String(body.attentionColor || "#EAB308"),
        warningColor: String(body.warningColor || "#F97316"),
        criticalColor: String(body.criticalColor || "#DC2626"),
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "UPDATE",
      entity: "AttendanceSettings",
      entityId: "default",
      details: `Limites de ausência atualizados: Atenção=${attentionThreshold}, Alerta=${warningThreshold}, Prolongada=${criticalThreshold}`,
    });

    return NextResponse.json({ settings: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    return NextResponse.json(
      { error: "Erro ao salvar configurações." },
      { status: 500 }
    );
  }
}
