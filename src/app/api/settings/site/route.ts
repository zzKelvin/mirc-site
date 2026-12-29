import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin, requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function GET() {
  try {
    await requireAuth();
    await ensureSeeded();
    const settings = await prisma.siteSettings.findUnique({
      where: { id: "default" },
    });
    return NextResponse.json({ settings });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Erro ao carregar configurações do site." },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const session = await requireAdmin();
    await ensureSeeded();
    const body = await request.json();

    const updated = await prisma.siteSettings.update({
      where: { id: "default" },
      data: {
        churchName: String(body.churchName || "Ministério Recomeçar em Cristo").trim(),
        shortName: String(body.shortName || "MIRC").trim(),
        logoUrl: body.logoUrl || null,
        heroImageUrl: body.heroImageUrl || null,
        welcomeTitle: String(body.welcomeTitle || "").trim(),
        welcomeText: String(body.welcomeText || "").trim(),
        aboutText: String(body.aboutText || "").trim(),
        mission: String(body.mission || "").trim(),
        vision: String(body.vision || "").trim(),
        values: String(body.values || "").trim(),
        purpose: String(body.purpose || "").trim(),
        address: String(body.address || "").trim(),
        neighborhood: String(body.neighborhood || "").trim(),
        city: String(body.city || "").trim(),
        state: String(body.state || "").trim(),
        cep: String(body.cep || "").trim(),
        mapsUrl: body.mapsUrl ? String(body.mapsUrl).trim() : null,
        phone: String(body.phone || "").trim(),
        whatsapp: String(body.whatsapp || "").trim(),
        pastorName: String(body.pastorName || "").trim(),
        pastorInstagram: String(body.pastorInstagram || "").trim(),
        instagramUrl: String(body.instagramUrl || "").trim(),
        tiktokUrl: String(body.tiktokUrl || "").trim(),
        youtubeUrl: body.youtubeUrl ? String(body.youtubeUrl).trim() : null,
        facebookUrl: body.facebookUrl ? String(body.facebookUrl).trim() : null,
        additionalInfo: body.additionalInfo
          ? String(body.additionalInfo).trim()
          : null,
      },
    });

    await recordAuditLog({
      userId: session.id,
      userName: session.name,
      action: "UPDATE",
      entity: "SiteSettings",
      entityId: "default",
      details: "Configurações do site institucional atualizadas",
    });

    return NextResponse.json({ settings: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    if (error instanceof Error && error.message === "FORBIDDEN") {
      return NextResponse.json({ error: "Acesso negado" }, { status: 403 });
    }
    console.error("Site settings PUT error:", error);
    return NextResponse.json(
      { error: "Erro ao salvar configurações do site." },
      { status: 500 }
    );
  }
}
