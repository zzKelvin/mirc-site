"use client";

import { useEffect, useState, FormEvent } from "react";
import { Plus, Edit3, Trash2, Clock, Calendar } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface ScheduleItem {
  id: string;
  title: string;
  dayOfWeek: string;
  startTime: string;
  description: string | null;
  sortOrder: number;
  active: boolean;
}

export default function AdminSchedulesPage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [editing, setEditing] = useState<ScheduleItem | null>(null);
  const [title, setTitle] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState("Domingo");
  const [startTime, setStartTime] = useState("18:15");
  const [description, setDescription] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [saving, setSaving] = useState(false);

  async function load() {
    const res = await fetch("/api/schedules");
    if (res.ok) {
      const data = await res.json();
      setSchedules(data.schedules || []);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(item: ScheduleItem) {
    setEditing(item);
    setTitle(item.title);
    setDayOfWeek(item.dayOfWeek);
    setStartTime(item.startTime);
    setDescription(item.description || "");
    setSortOrder(item.sortOrder);
  }

  function resetForm() {
    setEditing(null);
    setTitle("");
    setDayOfWeek("Domingo");
    setStartTime("18:15");
    setDescription("");
    setSortOrder(0);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setSaving(true);
    const url = editing ? `/api/schedules/${editing.id}` : "/api/schedules";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        dayOfWeek,
        startTime,
        description: description || null,
        sortOrder,
      }),
    });
    setSaving(false);
    if (res.ok) {
      resetForm();
      load();
    } else {
      const d = await res.json();
      alert(d.error || "Erro ao salvar programação.");
    }
  }

  async function handleDelete(id: string) {
    if (!confirm("Remover esta programação do site público?")) return;
    const res = await fetch(`/api/schedules/${id}`, { method: "DELETE" });
    if (res.ok) load();
  }

  return (
    <AdminShell title="Programação dos Cultos (Site Público)">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-4"
          >
            <h2 className="text-base font-bold text-slate-900">
              {editing ? "Editar Programação" : "Adicionar Programação"}
            </h2>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Nome do culto ou evento *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ex: Culto de Celebração"
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Dia da semana *
                </label>
                <input
                  type="text"
                  required
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value)}
                  placeholder="Ex: Domingo"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700">
                  Horário *
                </label>
                <input
                  type="text"
                  required
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder="Ex: 18:15"
                  className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700">
                Descrição (opcional)
              </label>
              <textarea
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
              />
            </div>
            <div className="flex gap-2">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] py-2.5 text-sm font-bold text-white hover:bg-[#186e3c]"
              >
                <Plus className="h-4 w-4" />
                {editing ? "Atualizar" : "Adicionar"}
              </button>
              {editing && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600"
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-3">
          {schedules.map((item) => (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-center gap-3 text-xs font-semibold text-[#1F8A4C]">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="h-3.5 w-3.5" />
                    {item.dayOfWeek}
                  </span>
                  <span className="inline-flex items-center gap-1 text-slate-800">
                    <Clock className="h-3.5 w-3.5 text-[#C89B3C]" />
                    {item.startTime}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-slate-900">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="mt-1 text-sm text-slate-600">
                    {item.description}
                  </p>
                )}
              </div>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => startEdit(item)}
                  className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                >
                  <Edit3 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(item.id)}
                  className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AdminShell>
  );
}
