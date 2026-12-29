"use client";

import { useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import {
  UserPlus,
  CheckCircle2,
  Upload,
  ArrowLeft,
  ShieldCheck,
  Loader2,
} from "lucide-react";
import { PublicHeader } from "@/components/PublicHeader";
import { validateAndCompressImage } from "@/lib/image-compress";

const MINISTRY_OPTIONS = [
  "Ministério de Dança",
  "Ministério de Mídia",
  "Ministério de Boas-Vindas",
  "Ministério de Louvor",
];

export default function PublicRegisterPage() {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("Manaus");
  const [birthDate, setBirthDate] = useState("");
  const [ministryInterest, setMinistryInterest] = useState("");
  const [isBaptized, setIsBaptized] = useState<"" | "sim" | "nao">("");
  const [baptismDenom, setBaptismDenom] = useState("");
  const [wantsBaptism, setWantsBaptism] = useState<"" | "sim" | "nao">("");
  const [acceptedJesus, setAcceptedJesus] = useState<"" | "sim" | "nao">("");
  const [observations, setObservations] = useState("");
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [lgpdAccepted, setLgpdAccepted] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);
    try {
      const compressed = await validateAndCompressImage(file, {
        maxDimension: 900,
        quality: 0.82,
      });
      const formData = new FormData();
      formData.append("file", compressed);
      formData.append("scope", "member-public");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao enviar foto.");
      setPhotoUrl(data.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar foto.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");

    if (!birthDate) {
      setError("Informe sua data de nascimento.");
      return;
    }
    if (!isBaptized) {
      setError("Informe se você já é batizado.");
      return;
    }
    if (isBaptized === "nao" && (!wantsBaptism || !acceptedJesus)) {
      setError("Responda se deseja se batizar e se já aceitou Jesus.");
      return;
    }
    if (!lgpdAccepted) {
      setError(
        "Você precisa concordar com a Política de Privacidade e tratamento de dados (LGPD)."
      );
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/public/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName,
          phone,
          address,
          neighborhood,
          city,
          birthDate,
          photoUrl,
          ministryInterest: ministryInterest || null,
          isBaptized: isBaptized === "sim",
          baptismDenom: isBaptized === "sim" ? baptismDenom || null : null,
          wantsBaptism:
            isBaptized === "nao" ? wantsBaptism === "sim" : null,
          acceptedJesus:
            isBaptized === "nao" ? acceptedJesus === "sim" : null,
          observations: observations || null,
          lgpdAccepted,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Erro ao enviar cadastro.");
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Erro ao enviar cadastro.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#FAF9F6]">
      <PublicHeader
        churchName="Ministério Recomeçar em Cristo"
        shortName="MIRC"
        logoUrl="/images/logo.png"
      />

      <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <Link
          href="/"
          className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o início
        </Link>

        {success ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-[#1F8A4C]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h1 className="mt-5 font-serif text-2xl font-bold text-slate-900">
              Cadastro enviado com sucesso!
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Obrigado, <strong>{fullName}</strong>! Sua solicitação foi
              registrada com o status <strong>Aguardando aprovação</strong>.
              Nossa equipe pastoral e secretaria analisará seus dados e entrará
              em contato em breve.
            </p>
            <div className="mt-7 flex justify-center gap-3">
              <Link
                href="/"
                className="rounded-full bg-[#1F8A4C] px-6 py-3 text-sm font-semibold text-white hover:bg-[#186e3c]"
              >
                Voltar para a página inicial
              </Link>
            </div>
          </div>
        ) : (
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#1F8A4C]/10 text-[#1F8A4C]">
                <UserPlus className="h-6 w-6" />
              </div>
              <div>
                <h1 className="font-serif text-2xl font-bold text-slate-900">
                  Quero fazer parte
                </h1>
                <p className="text-sm text-slate-600">
                  Preencha seus dados para se cadastrar como membro do MIRC.
                </p>
              </div>
            </div>

            {error && (
              <div className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-7 space-y-5">
              {/* Photo Upload */}
              <div>
                <label className="block text-sm font-semibold text-slate-700">
                  Fotografia (opcional)
                </label>
                <div className="mt-2 flex items-center gap-4">
                  {photoUrl ? (
                    <img
                      src={photoUrl}
                      alt="Prévia"
                      className="h-16 w-16 rounded-full object-cover ring-2 ring-[#1F8A4C]"
                    />
                  ) : (
                    <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-xs font-medium text-slate-400">
                      Foto
                    </div>
                  )}
                  <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100">
                    {uploading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Upload className="h-4 w-4" />
                    )}
                    {uploading ? "Enviando..." : "Escolher foto"}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      onChange={handlePhotoUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ex: João da Silva"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(92) 99999-9999"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Data de nascimento *
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Endereço *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Rua, número e complemento"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Bairro *
                  </label>
                  <input
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    placeholder="Ex: Tarumã"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700">
                    Cidade *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Ex: Manaus"
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>

                {/* Ministério de interesse (Opcional) */}
                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Se você fosse participar de algum ministério, qual você se
                    identificaria? (opcional)
                  </label>
                  <select
                    value={ministryInterest}
                    onChange={(e) => setMinistryInterest(e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  >
                    <option value="">Selecione uma opção (opcional)</option>
                    {MINISTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Batismo e Fé */}
                <div className="sm:col-span-2 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-slate-700">
                      Você já é batizado? *
                    </label>
                    <div className="mt-2 flex gap-4">
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                        <input
                          type="radio"
                          name="isBaptized"
                          required
                          checked={isBaptized === "sim"}
                          onChange={() => {
                            setIsBaptized("sim");
                            setWantsBaptism("");
                            setAcceptedJesus("");
                          }}
                          className="h-4 w-4 text-[#1F8A4C]"
                        />
                        Sim
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                        <input
                          type="radio"
                          name="isBaptized"
                          required
                          checked={isBaptized === "nao"}
                          onChange={() => {
                            setIsBaptized("nao");
                            setBaptismDenom("");
                          }}
                          className="h-4 w-4 text-[#1F8A4C]"
                        />
                        Não
                      </label>
                    </div>
                  </div>

                  {isBaptized === "sim" && (
                    <div>
                      <label className="block text-sm font-semibold text-slate-700">
                        Qual Denominação? (opcional)
                      </label>
                      <input
                        type="text"
                        value={baptismDenom}
                        onChange={(e) => setBaptismDenom(e.target.value)}
                        placeholder="Ex: MIRC, Batista, Assembleia de Deus..."
                        className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none"
                      />
                    </div>
                  )}

                  {isBaptized === "nao" && (
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="block text-sm font-semibold text-slate-700">
                          Deseja se batizar? *
                        </label>
                        <div className="mt-2 flex gap-4">
                          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                            <input
                              type="radio"
                              name="wantsBaptism"
                              required
                              checked={wantsBaptism === "sim"}
                              onChange={() => setWantsBaptism("sim")}
                              className="h-4 w-4 text-[#1F8A4C]"
                            />
                            Sim
                          </label>
                          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                            <input
                              type="radio"
                              name="wantsBaptism"
                              required
                              checked={wantsBaptism === "nao"}
                              onChange={() => setWantsBaptism("nao")}
                              className="h-4 w-4 text-[#1F8A4C]"
                            />
                            Não
                          </label>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-semibold text-slate-700">
                          Já aceitou Jesus? *
                        </label>
                        <div className="mt-2 flex gap-4">
                          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                            <input
                              type="radio"
                              name="acceptedJesus"
                              required
                              checked={acceptedJesus === "sim"}
                              onChange={() => setAcceptedJesus("sim")}
                              className="h-4 w-4 text-[#1F8A4C]"
                            />
                            Sim
                          </label>
                          <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-700">
                            <input
                              type="radio"
                              name="acceptedJesus"
                              required
                              checked={acceptedJesus === "nao"}
                              onChange={() => setAcceptedJesus("nao")}
                              className="h-4 w-4 text-[#1F8A4C]"
                            />
                            Não
                          </label>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700">
                    Observações (opcional)
                  </label>
                  <textarea
                    rows={3}
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    placeholder="Pedido de oração ou informações adicionais..."
                    className="mt-1.5 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm focus:border-[#1F8A4C] focus:outline-none focus:ring-2 focus:ring-[#1F8A4C]/20"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={lgpdAccepted}
                    onChange={(e) => setLgpdAccepted(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-[#1F8A4C] focus:ring-[#1F8A4C]"
                  />
                  <span className="text-xs leading-relaxed text-slate-600">
                    Declaro que li e concordo com a{" "}
                    <Link
                      href="/privacidade"
                      target="_blank"
                      className="font-semibold text-[#1F8A4C] underline"
                    >
                      Política de Privacidade e Tratamento de Dados (LGPD)
                    </Link>{" "}
                    do Ministério Recomeçar em Cristo, autorizando o uso das
                    informações exclusivamente para fins de acompanhamento
                    pastoral e secretaria da igreja.
                  </span>
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting || uploading}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-6 py-3.5 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#186e3c] disabled:opacity-60"
              >
                {submitting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                {submitting ? "Enviando cadastro..." : "Enviar cadastro"}
              </button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
