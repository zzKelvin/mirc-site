import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";

export async function GET() {
  try {
    await ensureSeeded();
    const [settings, schedules] = await Promise.all([
      prisma.siteSettings.findUnique({ where: { id: "default" } }),
      prisma.serviceSchedule.findMany({
        where: { active: true },
        orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      }),
    ]);

    return NextResponse.json({ settings, schedules });
  } catch (error) {
    console.error("Public site GET error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar informações do site." },
      { status: 500 }
    );
  }
}
