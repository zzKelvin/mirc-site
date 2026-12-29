import { NextResponse } from "next/server";
import crypto from "crypto";
import { prisma } from "@/lib/prisma";
import { ensureSeeded } from "@/lib/seed";
import { hashPassword } from "@/lib/auth";
import { recordAuditLog } from "@/lib/audit";

export async function POST(request: Request) {
  try {
    await ensureSeeded();
    const body = await request.json();
    const action = body.action || "request";

    if (action === "request") {
      const email = String(body.email || "").trim().toLowerCase();
      if (!email) {
        return NextResponse.json(
          { error: "Informe o e-mail cadastrado." },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (!user || !user.active) {
        return NextResponse.json({
          message:
            "Se o e-mail estiver cadastrado e ativo, um código de recuperação foi gerado.",
        });
      }

      const token = crypto.randomInt(100000, 999999).toString();
      const expiry = new Date(Date.now() + 30 * 60 * 1000); // 30 min

      await prisma.user.update({
        where: { id: user.id },
        data: { resetToken: token, resetTokenExpiry: expiry },
      });

      return NextResponse.json({
        message:
          "Código de recuperação gerado com sucesso. Use o código abaixo para definir uma nova senha (em produção, este código é enviado por e-mail).",
        devResetCode: token,
      });
    }

    if (action === "reset") {
      const email = String(body.email || "").trim().toLowerCase();
      const code = String(body.code || "").trim();
      const newPassword = String(body.newPassword || "");

      if (!email || !code || newPassword.length < 6) {
        return NextResponse.json(
          {
            error:
              "Informe e-mail, código de recuperação e uma nova senha (mínimo 6 caracteres).",
          },
          { status: 400 }
        );
      }

      const user = await prisma.user.findUnique({ where: { email } });
      if (
        !user ||
        !user.resetToken ||
        user.resetToken !== code ||
        !user.resetTokenExpiry ||
        user.resetTokenExpiry < new Date()
      ) {
        return NextResponse.json(
          { error: "Código inválido ou expirado." },
          { status: 400 }
        );
      }

      const passwordHash = await hashPassword(newPassword);
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordHash,
          resetToken: null,
          resetTokenExpiry: null,
        },
      });

      await recordAuditLog({
        userId: user.id,
        userName: user.name,
        action: "UPDATE",
        entity: "User",
        entityId: user.id,
        details: "Senha redefinida via recuperação de senha",
      });

      return NextResponse.json({
        message: "Senha redefinida com sucesso! Você já pode fazer login.",
      });
    }

    return NextResponse.json({ error: "Ação inválida." }, { status: 400 });
  } catch (error) {
    console.error("Recover error:", error);
    return NextResponse.json(
      { error: "Erro ao processar recuperação de senha." },
      { status: 500 }
    );
  }
}
