"use client";

import { useEffect, useState, FormEvent } from "react";
import {
  Check,
  Plus,
  Search,
  Save,
  Calendar,
  CheckCheck,
  Ban,
  Loader2,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface ServiceItem {
  id: string;
  title: string;
  description: string | null;
  serviceDate: string;
  startTime: string;
  status: string;
  presentCount: number;
  totalRecords: number;
}

interface ChecklistRow {
  memberId: string;
  fullName: string;
  phone: string;
  photoUrl: string | null;
  present: boolean;
}

export default function AdminAttendancePage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [selectedServiceId, setSelectedServiceId] = useState<string>("");
  const [checklist, setChecklist] = useState<ChecklistRow[]>([]);
  const [search, setSearch] = useState("");
  const [loadingServices, setLoadingServices] = useState(true);
  const [loadingList, setLoadingList] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");

  // New Service form
  const [showNewForm, setShowNewForm] = useState(false);
  const [newTitle, setNewTitle] = useState("Culto de Celebração");
  const [newDate, setNewDate] = useState(new Date().toISOString().slice(0, 10));
  const [newTime, setNewTime] = useState("18:15");
  const [newStatus, setNewStatus] = useState("REALIZADO");

  async function loadServices(selectId?: string) {
    setLoadingServices(true);
    const res = await fetch("/api/services");
    if (res.ok) {
      const data = await res.json();
      const list: ServiceItem[] = data.services || [];
      setServices(list);
      const targetId = selectId || selectedServiceId || list[0]?.id || "";
      if (targetId) {
        setSelectedServiceId(targetId);
      }
    }
    setLoadingServices(false);
  }

  useEffect(() => {
    loadServices();
  }, []);

  useEffect(() => {
    if (!selectedServiceId) return;
    setLoadingList(true);
    setSaveMessage("");
    fetch(`/api/attendance?serviceId=${selectedServiceId}`)
      .then((r) => r.json())
      .then((d) => {
        setChecklist(d.checklist || []);
        setLoadingList(false);
      })
      .catch(() => setLoadingList(false));
  }, [selectedServiceId]);

  async function handleCreateService(e: FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/services", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: newTitle,
        serviceDate: newDate,
        startTime: newTime,
        status: newStatus,
      }),
    });
    if (res.ok) {
      const data = await res.json();
      setShowNewForm(false);
      await loadServices(data.service.id);
    }
  }

  async function handleToggleServiceStatus(svc: ServiceItem, nextStatus: string) {
    const res = await fetch(`/api/services/${svc.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      await loadServices(svc.id);
    }
  }

  function toggleMember(memberId: string) {
    setChecklist((prev) =>
      prev.map((row) =>
        row.memberId === memberId ? { ...row, present: !row.present } : row
      )
    );
  }

  function markAll(present: boolean) {
    setChecklist((prev) => prev.map((row) => ({ ...row, present })));
  }

  async function handleSaveAttendance() {
    if (!selectedServiceId) return;
    setSaving(true);
    setSaveMessage("");
    try {
      const res = await fetch("/api/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          serviceId: selectedServiceId,
          records: checklist.map((c) => ({
            memberId: c.memberId,
            present: c.present,
          })),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar.");
      setSaveMessage(
        `Presenças salvas com sucesso! (${data.presentCount} presentes de ${data.savedCount} membros)`
      );
      await loadServices(selectedServiceId);
    } catch (err) {
      alert(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  const selectedService = services.find((s) => s.id === selectedServiceId);
  const filteredChecklist = checklist.filter((c) =>
    c.fullName.toLowerCase().includes(search.trim().toLowerCase())
  );
  const presentCount = checklist.filter((c) => c.present).length;

  return (
    <AdminShell title="Controle de Frequência">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left column: Services selector & New service */}
        <div className="space-y-4 lg:col-span-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">
                Cultos e Reuniões
              </h2>
              <button
                type="button"
                onClick={() => setShowNewForm(!showNewForm)}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8A4C] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#186e3c]"
              >
                <Plus className="h-3.5 w-3.5" />
                Novo Culto
              </button>
            </div>

            {showNewForm && (
              <form
                onSubmit={handleCreateService}
                className="mt-4 space-y-3 rounded-xl border border-slate-200 bg-slate-50 p-3.5"
              >
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Tipo de Culto / Reunião
                  </label>
                  <select
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="Culto de Celebração">
                      Culto de Celebração (Domingo)
                    </option>
                    <option value="Culto de Quarta-feira">
                      Culto de Quarta-feira
                    </option>
                    <option value="Culto de Sábado">Culto de Sábado</option>
                    <option value="GPM (Grupo Pequeno)">
                      GPM (Grupo Pequeno)
                    </option>
                    <option value="Reunião de Oração">Reunião de Oração</option>
                    <option value="Culto Especial">Culto Especial</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Data
                    </label>
                    <input
                      type="date"
                      required
                      value={newDate}
                      onChange={(e) => setNewDate(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-700">
                      Horário
                    </label>
                    <input
                      type="time"
                      required
                      value={newTime}
                      onChange={(e) => setNewTime(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Situação
                  </label>
                  <select
                    value={newStatus}
                    onChange={(e) => setNewStatus(e.target.value)}
                    className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs"
                  >
                    <option value="REALIZADO">Realizado</option>
                    <option value="AGENDADO">Agendado (Futuro)</option>
                    <option value="CANCELADO">Cancelado</option>
                  </select>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-lg bg-slate-900 py-2 text-xs font-bold text-white hover:bg-slate-800"
                >
                  Criar Culto e Registrar Presença
                </button>
              </form>
            )}

            <div className="mt-4 max-h-[520px] space-y-2 overflow-y-auto pr-1">
              {loadingServices ? (
                <p className="py-6 text-center text-xs text-slate-500">
                  Carregando cultos...
                </p>
              ) : (
                services.map((s) => {
                  const active = s.id === selectedServiceId;
                  return (
                    <div
                      key={s.id}
                      onClick={() => setSelectedServiceId(s.id)}
                      className={`cursor-pointer rounded-xl border p-3 transition-all ${
                        active
                          ? "border-[#1F8A4C] bg-emerald-50/70 shadow-sm"
                          : "border-slate-200 bg-white hover:bg-slate-50"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="text-sm font-bold text-slate-900">
                            {s.title}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-slate-500">
                            <Calendar className="h-3.5 w-3.5" />
                            {new Date(s.serviceDate).toLocaleDateString(
                              "pt-BR"
                            )}{" "}
                            • {s.startTime}
                          </p>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            s.status === "REALIZADO"
                              ? "bg-emerald-100 text-emerald-800"
                              : s.status === "CANCELADO"
                                ? "bg-red-100 text-red-700"
                                : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
                        <span>{s.presentCount} presente(s)</span>
                        {s.status !== "CANCELADO" ? (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleServiceStatus(s, "CANCELADO");
                            }}
                            className="inline-flex items-center gap-1 text-[11px] text-slate-400 hover:text-red-600"
                          >
                            <Ban className="h-3 w-3" />
                            Cancelar
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleToggleServiceStatus(s, "REALIZADO");
                            }}
                            className="text-[11px] font-semibold text-emerald-700 hover:underline"
                          >
                            Reativar
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right column: Attendance Checklist */}
        <div className="lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            {selectedService ? (
              <>
                <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                  <div>
                    <h2 className="text-lg font-bold text-slate-900">
                      {selectedService.title}
                    </h2>
                    <p className="text-xs text-slate-500">
                      {new Date(selectedService.serviceDate).toLocaleDateString(
                        "pt-BR"
                      )}{" "}
                      às {selectedService.startTime} •{" "}
                      <strong>{presentCount}</strong> de{" "}
                      <strong>{checklist.length}</strong> presentes
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleSaveAttendance}
                    disabled={saving || selectedService.status === "CANCELADO"}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-5 py-2.5 text-sm font-bold text-white shadow-sm hover:bg-[#186e3c] disabled:opacity-50"
                  >
                    {saving ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {saving ? "Salvando..." : "Salvar Presenças"}
                  </button>
                </div>

                {selectedService.status === "CANCELADO" && (
                  <div className="mt-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
                    Este culto está marcado como CANCELADO e não contabiliza
                    ausências para os membros.
                  </div>
                )}

                {saveMessage && (
                  <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-800">
                    {saveMessage}
                  </div>
                )}

                {/* Quick search & mark all */}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="relative min-w-[220px] flex-1">
                    <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Buscar membro na lista..."
                      className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#1F8A4C] focus:outline-none"
                    />
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => markAll(true)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      <CheckCheck className="h-4 w-4 text-[#1F8A4C]" />
                      Marcar todos
                    </button>
                    <button
                      type="button"
                      onClick={() => markAll(false)}
                      className="rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
                    >
                      Desmarcar todos
                    </button>
                  </div>
                </div>

                {/* Members checklist */}
                <div className="mt-4 divide-y divide-slate-100">
                  {loadingList ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      Carregando lista de membros...
                    </p>
                  ) : filteredChecklist.length === 0 ? (
                    <p className="py-10 text-center text-sm text-slate-500">
                      Nenhum membro ativo encontrado.
                    </p>
                  ) : (
                    filteredChecklist.map((row) => (
                      <div
                        key={row.memberId}
                        onClick={() => toggleMember(row.memberId)}
                        className="flex cursor-pointer items-center justify-between py-3 px-2 rounded-xl transition-colors hover:bg-slate-50"
                      >
                        <div className="flex items-center gap-3">
                          {row.photoUrl ? (
                            <img
                              src={row.photoUrl}
                              alt={row.fullName}
                              className="h-11 w-11 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-slate-200 text-sm font-bold text-slate-600">
                              {row.fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold text-slate-900">
                              {row.fullName}
                            </p>
                            <p className="text-xs text-slate-500">{row.phone}</p>
                          </div>
                        </div>

                        <button
                          type="button"
                          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
                            row.present
                              ? "bg-[#1F8A4C] text-white shadow-sm"
                              : "border border-slate-300 bg-white text-slate-600"
                          }`}
                        >
                          <Check
                            className={`h-4 w-4 ${
                              row.present ? "opacity-100" : "opacity-30"
                            }`}
                          />
                          {row.present ? "Presente" : "Ausente"}
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </>
            ) : (
              <p className="py-12 text-center text-sm text-slate-500">
                Selecione ou crie um culto ao lado para registrar as presenças.
              </p>
            )}
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
