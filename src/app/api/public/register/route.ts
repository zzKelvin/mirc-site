import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = await request.json();

    const fullName = String(body.fullName || "").trim();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const neighborhood = String(body.neighborhood || "").trim();
    const city = String(body.city || "").trim();
    const birthDateRaw = body.birthDate ? String(body.birthDate).trim() : "";
    const photoUrl = body.photoUrl ? String(body.photoUrl).trim() : null;
    const observations = body.observations
      ? String(body.observations).trim()
      : null;
    const lgpdAccepted = body.lgpdAccepted === true;

    if (!fullName || !phone || !address || !neighborhood || !city) {
      return NextResponse.json(
        {
          error:
            "Preencha todos os campos obrigatórios: nome completo, telefone, endereço, bairro e cidade.",
        },
        { status: 400 }
      );
    }

    if (!lgpdAccepted) {
      return NextResponse.json(
        {
          error:
            "É necessário aceitar a Política de Privacidade e o tratamento dos dados (LGPD).",
        },
        { status: 400 }
      );
    }

    const birthDate = birthDateRaw ? new Date(`${birthDateRaw}T12:00:00`) : null;
    if (birthDateRaw && Number.isNaN(birthDate?.getTime())) {
      return NextResponse.json(
        { error: "Data de nascimento inválida." },
        { status: 400 }
      );
    }

    // Always force AGUARDANDO_APROVACAO on public registration
    const member = await prisma.member.create({
      data: {
        fullName,
        phone,
        address,
        neighborhood,
        city,
        birthDate,
        photoUrl,
        observations,
        status: "AGUARDANDO_APROVACAO",
        lgpdAccepted: true,
        lgpdAcceptedAt: new Date(),
      },
    });

    await recordAuditLog({
      userName: "Cadastro Público",
      action: "CREATE",
      entity: "Member",
      entityId: member.id,
      details: `Nova solicitação pública de cadastro: ${member.fullName}`,
    });

    return NextResponse.json(
      {
        message:
          "Cadastro enviado com sucesso! Sua solicitação está aguardando aprovação da secretaria da igreja.",
        id: member.id,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Public register error:", error);
    return NextResponse.json(
      { error: "Erro ao enviar cadastro." },
      { status: 500 }
    );
  }
}
