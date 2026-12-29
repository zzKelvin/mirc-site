import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import crypto from "crypto";
import { getSession } from "@/lib/auth";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "image/gif",
]);

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const scope = String(formData.get("scope") || "member-public");

    if (scope !== "member-public") {
      const session = await getSession();
      if (!session) {
        return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
      }
      if (scope === "site" && session.role !== "ADMIN") {
        return NextResponse.json({ error: "Acesso negado." }, { status: 403 });
      }
    }

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Nenhum arquivo enviado." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: "Formato inválido. Envie JPG, PNG, WEBP ou GIF." },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "A imagem deve ter no máximo 10 MB." },
        { status: 400 }
      );
    }

    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/webp"
          ? "webp"
          : file.type === "image/gif"
            ? "gif"
            : "jpg";

    const folder = scope === "site" ? "site" : "members";
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}.${ext}`;
    const objectPath = `${folder}/${filename}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    // Use Supabase Storage when configured (required on Vercel)
    const supabaseUrl = process.env.SUPABASE_URL?.replace(/\/$/, "");
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "mirc-uploads";

    if (supabaseUrl && supabaseKey) {
      const uploadRes = await fetch(
        `${supabaseUrl}/storage/v1/object/${bucket}/${objectPath}`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${supabaseKey}`,
            apikey: supabaseKey,
            "Content-Type": file.type,
            "x-upsert": "true",
          },
          body: buffer,
        }
      );

      if (!uploadRes.ok) {
        const errText = await uploadRes.text();
        console.error("Supabase Storage upload error:", errText);
        return NextResponse.json(
          { error: "Erro ao enviar imagem para o armazenamento em nuvem." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        url: `${supabaseUrl}/storage/v1/object/public/${bucket}/${objectPath}`,
      });
    }

    // Fallback to local disk for offline/local development
    const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, filename), buffer);

    return NextResponse.json({
      url: `/uploads/${folder}/${filename}`,
    });
  } catch (error) {
    console.error("Upload error:", error);
    return NextResponse.json(
      { error: "Erro ao fazer upload da imagem." },
      { status: 500 }
    );
  }
}
