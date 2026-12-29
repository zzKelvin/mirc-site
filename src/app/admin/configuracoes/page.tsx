"use client";

import { useEffect, useState, FormEvent } from "react";
import { Save, Plus, Trash2, CheckCircle2 } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface AttendanceSettings {
  normalMaxAbsences: number;
  attentionThreshold: number;
  warningThreshold: number;
  criticalThreshold: number;
  normalColor: string;
  attentionColor: string;
  warningColor: string;
  criticalColor: string;
}

interface Template {
  id: string;
  name: string;
  category: string;
  message: string;
}

export default function AdminSettingsPage() {
  const [attSettings, setAttSettings] = useState<AttendanceSettings | null>(
    null
  );
  const [templates, setTemplates] = useState<Template[]>([]);
  const [savedMsg, setSavedMsg] = useState("");

  // New template
  const [tplName, setTplName] = useState("");
  const [tplCategory, setTplCategory] = useState("SAUDACAO");
  const [tplMessage, setTplMessage] = useState("");

  async function loadAll() {
    const [sRes, tRes] = await Promise.all([
      fetch("/api/settings/attendance"),
      fetch("/api/templates"),
    ]);
    if (sRes.ok) {
      const sd = await sRes.json();
      setAttSettings(sd.settings);
    }
    if (tRes.ok) {
      const td = await tRes.json();
      setTemplates(td.templates || []);
    }
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function handleSaveSettings(e: FormEvent) {
    e.preventDefault();
    if (!attSettings) return;
    setSavedMsg("");
    const res = await fetch("/api/settings/attendance", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(attSettings),
    });
    if (res.ok) {
      setSavedMsg("Configurações de alertas de ausência salvas!");
    }
  }

  async function handleSaveTemplate(t: Template) {
    await fetch(`/api/templates/${t.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(t),
    });
    setSavedMsg(`Modelo "${t.name}" atualizado!`);
  }

  async function handleCreateTemplate(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/templates", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: tplName,
        category: tplCategory,
        message: tplMessage,
      }),
    });
    if (res.ok) {
      setTplName("");
      setTplMessage("");
      loadAll();
    }
  }

  async function handleDeleteTemplate(id: string) {
    if (!confirm("Remover este modelo de mensagem?")) return;
    await fetch(`/api/templates/${id}`, { method: "DELETE" });
    loadAll();
  }

  return (
    <AdminShell title="Configurações de Alertas e Mensagens">
      <div className="space-y-8">
        {savedMsg && (
          <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
            <CheckCircle2 className="h-5 w-5" />
            {savedMsg}
          </div>
        )}

        {/* Absence Thresholds */}
        {attSettings && (
          <form
            onSubmit={handleSaveSettings}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5"
          >
            <div>
              <h2 className="text-base font-bold text-slate-900">
                Configuração de Alertas de Ausência Consecutiva
              </h2>
              <p className="text-xs text-slate-500">
                Defina quantos cultos consecutivos sem presença geram cada
                nível de alerta e suas cores.
              </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Frequente / Normal (até X ausências)
                </label>
                <input
                  type="number"
                  min={0}
                  value={attSettings.normalMaxAbsences}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      normalMaxAbsences: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <input
                  type="color"
                  value={attSettings.normalColor}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      normalColor: e.target.value,
                    })
                  }
                  className="h-8 w-full cursor-pointer rounded"
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Atenção (a partir de X ausências)
                </label>
                <input
                  type="number"
                  min={1}
                  value={attSettings.attentionThreshold}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      attentionThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <input
                  type="color"
                  value={attSettings.attentionColor}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      attentionColor: e.target.value,
                    })
                  }
                  className="h-8 w-full cursor-pointer rounded"
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Ausência Preocupante (X+)
                </label>
                <input
                  type="number"
                  min={1}
                  value={attSettings.warningThreshold}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      warningThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <input
                  type="color"
                  value={attSettings.warningColor}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      warningColor: e.target.value,
                    })
                  }
                  className="h-8 w-full cursor-pointer rounded"
                />
              </div>

              <div className="rounded-xl border border-slate-200 p-4 space-y-2">
                <label className="block text-xs font-bold text-slate-700">
                  Ausência Prolongada (X+)
                </label>
                <input
                  type="number"
                  min={1}
                  value={attSettings.criticalThreshold}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      criticalThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-sm"
                />
                <input
                  type="color"
                  value={attSettings.criticalColor}
                  onChange={(e) =>
                    setAttSettings({
                      ...attSettings,
                      criticalColor: e.target.value,
                    })
                  }
                  className="h-8 w-full cursor-pointer rounded"
                />
              </div>
            </div>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#186e3c]"
            >
              <Save className="h-4 w-4" />
              Salvar Limites de Alerta
            </button>
          </form>
        )}

        {/* WhatsApp Message Templates */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Modelos de Mensagens do WhatsApp
            </h2>
            <p className="text-xs text-slate-500">
              Use <code>[NOME]</code> no texto para substituir automaticamente
              pelo nome do membro.
            </p>
          </div>

          <div className="space-y-4">
            {templates.map((t, idx) => (
              <div
                key={t.id}
                className="rounded-xl border border-slate-200 p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-3">
                  <input
                    type="text"
                    value={t.name}
                    onChange={(e) => {
                      const next = [...templates];
                      next[idx] = { ...t, name: e.target.value };
                      setTemplates(next);
                    }}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-bold"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleSaveTemplate(t)}
                      className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      Salvar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteTemplate(t.id)}
                      className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <textarea
                  rows={3}
                  value={t.message}
                  onChange={(e) => {
                    const next = [...templates];
                    next[idx] = { ...t, message: e.target.value };
                    setTemplates(next);
                  }}
                  className="w-full rounded-lg border border-slate-200 p-2.5 text-sm"
                />
              </div>
            ))}
          </div>

          <form
            onSubmit={handleCreateTemplate}
            className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 space-y-3"
          >
            <h3 className="text-sm font-bold text-slate-800">
              Novo Modelo de Mensagem
            </h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={tplName}
                onChange={(e) => setTplName(e.target.value)}
                placeholder="Nome do modelo"
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              />
              <select
                value={tplCategory}
                onChange={(e) => setTplCategory(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="SAUDACAO">Saudação</option>
                <option value="AUSENCIA_RECENTE">Ausência recente</option>
                <option value="AUSENCIA_PROLONGADA">Ausência prolongada</option>
                <option value="ANIVERSARIO">Aniversário</option>
                <option value="BOAS_VINDAS">Boas-vindas</option>
              </select>
            </div>
            <textarea
              rows={3}
              required
              value={tplMessage}
              onChange={(e) => setTplMessage(e.target.value)}
              placeholder="Olá, [NOME]! ..."
              className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8A4C] px-4 py-2 text-xs font-bold text-white hover:bg-[#186e3c]"
            >
              <Plus className="h-4 w-4" />
              Adicionar Modelo
            </button>
          </form>
        </div>
      </div>
    </AdminShell>
  );
}
