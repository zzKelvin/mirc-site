"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import { Save, Upload, Loader2, CheckCircle2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { validateAndCompressImage } from "@/lib/image-compress";

interface SiteSettingsForm {
  churchName: string;
  shortName: string;
  logoUrl: string;
  heroImageUrl: string;
  welcomeTitle: string;
  welcomeText: string;
  aboutText: string;
  mission: string;
  vision: string;
  values: string;
  purpose: string;
  address: string;
  neighborhood: string;
  city: string;
  state: string;
  cep: string;
  mapsUrl: string;
  phone: string;
  whatsapp: string;
  pastorName: string;
  pastorInstagram: string;
  instagramUrl: string;
  tiktokUrl: string;
  youtubeUrl: string;
  facebookUrl: string;
  additionalInfo: string;
}

export default function AdminSiteCustomizationPage() {
  const [form, setForm] = useState<SiteSettingsForm | null>(null);
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");
  const [uploadingField, setUploadingField] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/settings/site")
      .then((r) => r.json())
      .then((d) => {
        if (d.settings) {
          setForm({
            ...d.settings,
            logoUrl: d.settings.logoUrl || "",
            heroImageUrl: d.settings.heroImageUrl || "",
            mapsUrl: d.settings.mapsUrl || "",
            youtubeUrl: d.settings.youtubeUrl || "",
            facebookUrl: d.settings.facebookUrl || "",
            additionalInfo: d.settings.additionalInfo || "",
          });
        }
      });
  }, []);

  async function handleImageUpload(
    e: ChangeEvent<HTMLInputElement>,
    field: "logoUrl" | "heroImageUrl"
  ) {
    const file = e.target.files?.[0];
    if (!file || !form) return;
    setUploadingField(field);
    try {
      const compressed = await validateAndCompressImage(file, {
        maxDimension: field === "logoUrl" ? 800 : 1600,
        quality: 0.85,
      });
      const fd = new FormData();
      fd.append("file", compressed);
      fd.append("scope", "site");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok) {
        setForm({ ...form, [field]: data.url });
      } else {
        alert(data.error || "Erro no upload.");
      }
    } finally {
      setUploadingField(null);
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setSaving(true);
    setSavedMsg("");
    const res = await fetch("/api/settings/site", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSaving(false);
    if (res.ok) {
      setSavedMsg("Alterações salvas e publicadas no site institucional!");
    } else {
      const d = await res.json();
      alert(d.error || "Erro ao salvar.");
    }
  }

  if (!form) {
    return (
      <AdminShell title="Personalização do Site">
        <div className="h-48 animate-pulse rounded-2xl bg-white p-6" />
      </AdminShell>
    );
  }

  return (
    <AdminShell title="Personalização do Site Institucional">
      <form onSubmit={handleSubmit} className="space-y-6">
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            {savedMsg}
          </div>
        )}

        {/* Images */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-base font-bold text-slate-900">
            Identidade Visual e Imagens
          </h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Logo da Igreja
              </label>
              <div className="mt-2 flex items-center gap-4">
                {form.logoUrl && (
                  <img
                    src={form.logoUrl}
                    alt="Logo"
                    className="h-16 w-16 rounded-full object-cover ring-2 ring-[#C89B3C]"
                  />
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  {uploadingField === "logoUrl" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Alterar Logo
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "logoUrl")}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Fotografia Principal (Banner Inicial)
              </label>
              <div className="mt-2 flex items-center gap-4">
                {form.heroImageUrl && (
                  <img
                    src={form.heroImageUrl}
                    alt="Hero"
                    className="h-16 w-28 rounded-xl object-cover ring-1 ring-slate-200"
                  />
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  {uploadingField === "heroImageUrl" ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  Alterar Banner
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) => handleImageUpload(e, "heroImageUrl")}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Texts */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Textos Institucionais
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nome da Igreja
              </label>
              <input
                type="text"
                value={form.churchName}
                onChange={(e) =>
                  setForm({ ...form, churchName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Sigla / Nome Curto
              </label>
              <input
                type="text"
                value={form.shortName}
                onChange={(e) => setForm({ ...form, shortName: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Título de Boas-vindas
              </label>
              <input
                type="text"
                value={form.welcomeTitle}
                onChange={(e) =>
                  setForm({ ...form, welcomeTitle: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Texto de Boas-vindas
              </label>
              <textarea
                rows={3}
                value={form.welcomeText}
                onChange={(e) =>
                  setForm({ ...form, welcomeText: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                História da Igreja (Sobre Nós)
              </label>
              <textarea
                rows={3}
                value={form.aboutText}
                onChange={(e) => setForm({ ...form, aboutText: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Missão
              </label>
              <textarea
                rows={3}
                value={form.mission}
                onChange={(e) => setForm({ ...form, mission: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Visão
              </label>
              <textarea
                rows={3}
                value={form.vision}
                onChange={(e) => setForm({ ...form, vision: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Valores
              </label>
              <textarea
                rows={3}
                value={form.values}
                onChange={(e) => setForm({ ...form, values: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Propósito Ministerial
              </label>
              <textarea
                rows={3}
                value={form.purpose}
                onChange={(e) => setForm({ ...form, purpose: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        {/* Address & Social */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4">
          <h2 className="text-base font-bold text-slate-900">
            Endereço, Contato e Redes Sociais
          </h2>
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Endereço
              </label>
              <input
                type="text"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Bairro
              </label>
              <input
                type="text"
                value={form.neighborhood}
                onChange={(e) =>
                  setForm({ ...form, neighborhood: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Cidade
              </label>
              <input
                type="text"
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Estado (UF)
              </label>
              <input
                type="text"
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                CEP
              </label>
              <input
                type="text"
                value={form.cep}
                onChange={(e) => setForm({ ...form, cep: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-3">
              <label className="block text-xs font-semibold text-slate-700">
                Link do Google Maps
              </label>
              <input
                type="url"
                value={form.mapsUrl}
                onChange={(e) => setForm({ ...form, mapsUrl: e.target.value })}
                placeholder="https://maps.app.goo.gl/..."
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                WhatsApp (com DDD)
              </label>
              <input
                type="text"
                value={form.whatsapp}
                onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Pastor Responsável
              </label>
              <input
                type="text"
                value={form.pastorName}
                onChange={(e) =>
                  setForm({ ...form, pastorName: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Instagram do Pastor
              </label>
              <input
                type="text"
                value={form.pastorInstagram}
                onChange={(e) =>
                  setForm({ ...form, pastorInstagram: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700">
                Instagram da Igreja (URL)
              </label>
              <input
                type="url"
                value={form.instagramUrl}
                onChange={(e) =>
                  setForm({ ...form, instagramUrl: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                TikTok (URL)
              </label>
              <input
                type="url"
                value={form.tiktokUrl}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-6 py-3 text-sm font-bold text-white shadow-sm hover:bg-[#186e3c]"
          >
            {saving ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            {saving ? "Salvando..." : "Salvar Alterações"}
          </button>
        </div>
      </form>
    </AdminShell>
  );
}
