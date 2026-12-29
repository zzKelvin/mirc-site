"use client";

import { useEffect, useState, FormEvent, ChangeEvent } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  MessageCircle,
  Eye,
  Edit3,
  Trash2,
  X,
  Upload,
  Loader2,
  Cake,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { WhatsAppModal } from "@/components/WhatsAppModal";
import { validateAndCompressImage } from "@/lib/image-compress";

interface MemberItem {
  id: string;
  fullName: string;
  phone: string;
  address: string;
  neighborhood: string;
  city: string;
  birthDate: string | null;
  photoUrl: string | null;
  observations: string | null;
  ministryInterest: string | null;
  isBaptized: boolean;
  baptismDenom: string | null;
  wantsBaptism: boolean | null;
  acceptedJesus: boolean | null;
  status: string;
  registrationDate: string;
  frequency: {
    consecutiveAbsences: number;
    lastPresenceDate: string | null;
    level: string;
    label: string;
    color: string;
  };
  birthday: {
    daysUntil: number;
    isToday: boolean;
    isSoon: boolean;
    formattedDate: string;
    label: string;
  } | null;
}

const STATUS_LABELS: Record<string, string> = {
  ATIVO: "Ativo",
  INATIVO: "Inativo",
  AGUARDANDO_APROVACAO: "Aguardando aprovação",
  AFASTADO: "Afastado",
};

const MINISTRY_OPTIONS = [
  "Ministério de Dança",
  "Ministério de Mídia",
  "Ministério de Boas-Vindas",
  "Ministério de Louvor",
];

export default function AdminMembersPage() {
  const [members, setMembers] = useState<MemberItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [baptismFilter, setBaptismFilter] = useState("");
  const [sortBy, setSortBy] = useState("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<MemberItem | null>(null);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [formError, setFormError] = useState("");

  // Form fields
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [city, setCity] = useState("Manaus");
  const [birthDate, setBirthDate] = useState("");
  const [registrationDate, setRegistrationDate] = useState(
    new Date().toISOString().slice(0, 10)
  );
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [ministryInterest, setMinistryInterest] = useState("");
  const [isBaptized, setIsBaptized] = useState(false);
  const [baptismDenom, setBaptismDenom] = useState("");
  const [wantsBaptism, setWantsBaptism] = useState(false);
  const [acceptedJesus, setAcceptedJesus] = useState(true);
  const [observations, setObservations] = useState("");
  const [status, setStatus] = useState("ATIVO");

  // WhatsApp modal
  const [waTarget, setWaTarget] = useState<{
    name: string;
    phone: string;
    category?: string;
  } | null>(null);

  async function loadMembers() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (statusFilter) params.set("status", statusFilter);
    if (levelFilter) params.set("level", levelFilter);
    if (baptismFilter) params.set("baptism", baptismFilter);
    params.set("sortBy", sortBy);
    params.set("sortOrder", sortOrder);

    const res = await fetch(`/api/members?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setMembers(data.members || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(loadMembers, 180);
    return () => clearTimeout(t);
  }, [search, statusFilter, levelFilter, baptismFilter, sortBy, sortOrder]);

  function openCreateModal() {
    setEditingMember(null);
    setFullName("");
    setPhone("");
    setAddress("");
    setNeighborhood("");
    setCity("Manaus");
    setBirthDate("");
    setRegistrationDate(new Date().toISOString().slice(0, 10));
    setPhotoUrl(null);
    setMinistryInterest("");
    setIsBaptized(false);
    setBaptismDenom("");
    setWantsBaptism(false);
    setAcceptedJesus(true);
    setObservations("");
    setStatus("ATIVO");
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(m: MemberItem) {
    setEditingMember(m);
    setFullName(m.fullName);
    setPhone(m.phone);
    setAddress(m.address || "");
    setNeighborhood(m.neighborhood || "");
    setCity(m.city || "");
    setBirthDate(m.birthDate ? m.birthDate.slice(0, 10) : "");
    setRegistrationDate(m.registrationDate.slice(0, 10));
    setPhotoUrl(m.photoUrl);
    setMinistryInterest(m.ministryInterest || "");
    setIsBaptized(m.isBaptized);
    setBaptismDenom(m.baptismDenom || "");
    setWantsBaptism(Boolean(m.wantsBaptism));
    setAcceptedJesus(m.acceptedJesus ?? true);
    setObservations(m.observations || "");
    setStatus(m.status);
    setFormError("");
    setModalOpen(true);
  }

  async function handlePhotoUpload(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await validateAndCompressImage(file, {
        maxDimension: 900,
        quality: 0.82,
      });
      const fd = new FormData();
      fd.append("file", compressed);
      fd.append("scope", "member");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro no upload.");
      setPhotoUrl(data.url);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro no upload.");
    } finally {
      setUploading(false);
    }
  }

  async function handleSave(e: FormEvent) {
    e.preventDefault();
    setFormError("");
    if (!birthDate) {
      setFormError("A data de nascimento é obrigatória.");
      return;
    }
    setSaving(true);
    try {
      const payload = {
        fullName,
        phone,
        address,
        neighborhood,
        city,
        birthDate,
        registrationDate,
        photoUrl,
        ministryInterest: ministryInterest || null,
        isBaptized,
        baptismDenom: isBaptized ? baptismDenom || null : null,
        wantsBaptism: !isBaptized ? wantsBaptism : null,
        acceptedJesus: !isBaptized ? acceptedJesus : null,
        observations: observations || null,
        status,
      };
      const url = editingMember
        ? `/api/members/${editingMember.id}`
        : "/api/members";
      const method = editingMember ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Erro ao salvar membro.");
      setModalOpen(false);
      await loadMembers();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : "Erro ao salvar.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(m: MemberItem) {
    if (!confirm(`Deseja realmente excluir o membro "${m.fullName}"?`)) return;
    const res = await fetch(`/api/members/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      loadMembers();
    } else {
      const d = await res.json();
      alert(d.error || "Não foi possível excluir.");
    }
  }

  return (
    <AdminShell title="Gerenciamento de Membros">
      <div className="space-y-5">
        {/* Top bar */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Pesquisar por nome ou telefone..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#1F8A4C] focus:outline-none"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Todos os status</option>
              <option value="ATIVO">Ativo</option>
              <option value="INATIVO">Inativo</option>
              <option value="AGUARDANDO_APROVACAO">Aguardando aprovação</option>
              <option value="AFASTADO">Afastado</option>
            </select>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Todas as frequências</option>
              <option value="FREQUENTE">Frequente</option>
              <option value="ATENCAO">Atenção</option>
              <option value="ALERTA">Ausência preocupante</option>
              <option value="PROLONGADA">Ausência prolongada</option>
            </select>

            <select
              value={baptismFilter}
              onChange={(e) => setBaptismFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Batismo (Todos)</option>
              <option value="baptized">Já batizados</option>
              <option value="not_baptized">Não batizados</option>
              <option value="wants_baptism">Desejam se batizar</option>
            </select>

            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [by, ord] = e.target.value.split(":");
                setSortBy(by);
                setSortOrder(ord === "desc" ? "desc" : "asc");
              }}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="name:asc">Nome (A-Z)</option>
              <option value="name:desc">Nome (Z-A)</option>
              <option value="birthdays:asc">Próximos aniversários</option>
              <option value="lastPresence:desc">Última presença</option>
              <option value="absences:desc">Mais ausências</option>
            </select>
          </div>

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#186e3c]"
          >
            <Plus className="h-4 w-4" />
            Novo Membro
          </button>
        </div>

        {/* Table */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Membro</th>
                  <th className="px-4 py-3.5">Telefone</th>
                  <th className="px-4 py-3.5">Aniversário</th>
                  <th className="px-4 py-3.5">Batismo</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Frequência</th>
                  <th className="px-4 py-3.5 text-right">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Carregando membros...
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Nenhum membro encontrado com os filtros aplicados.
                    </td>
                  </tr>
                ) : (
                  members.map((m) => (
                    <tr key={m.id} className="hover:bg-slate-50/70">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/membros/${m.id}`}
                          className="flex items-center gap-3 font-semibold text-slate-900 hover:text-[#1F8A4C]"
                        >
                          {m.photoUrl ? (
                            <img
                              src={m.photoUrl}
                              alt={m.fullName}
                              className="h-10 w-10 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-200 text-xs font-bold text-slate-600">
                              {m.fullName.charAt(0).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <span className="block">{m.fullName}</span>
                            {m.ministryInterest && (
                              <span className="text-[11px] font-normal text-slate-500">
                                {m.ministryInterest}
                              </span>
                            )}
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{m.phone}</td>
                      <td className="px-4 py-3">
                        {m.birthday ? (
                          <div className="flex items-center gap-2">
                            <div>
                              <span className="block text-xs font-bold text-slate-800">
                                {m.birthday.formattedDate}
                              </span>
                              <span
                                className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                  m.birthday.isToday
                                    ? "bg-pink-100 text-pink-700"
                                    : m.birthday.isSoon
                                      ? "bg-amber-100 text-amber-800"
                                      : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {m.birthday.label}
                              </span>
                            </div>
                            <button
                              type="button"
                              title="Enviar mensagem de aniversário"
                              onClick={() =>
                                setWaTarget({
                                  name: m.fullName,
                                  phone: m.phone,
                                  category: "ANIVERSARIO",
                                })
                              }
                              className="rounded-lg p-1.5 text-pink-600 hover:bg-pink-50"
                            >
                              <Cake className="h-4 w-4" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {m.isBaptized ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
                            Batizado
                            {m.baptismDenom ? ` (${m.baptismDenom})` : ""}
                          </span>
                        ) : m.wantsBaptism ? (
                          <span className="rounded-full bg-blue-100 px-2.5 py-0.5 text-xs font-semibold text-blue-800">
                            Deseja se batizar
                          </span>
                        ) : (
                          <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                            Não batizado
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                          {STATUS_LABELS[m.status] || m.status}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="inline-block rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: m.frequency.color }}
                        >
                          {m.frequency.label}
                          {m.frequency.consecutiveAbsences > 0
                            ? ` (${m.frequency.consecutiveAbsences})`
                            : ""}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            title="Enviar WhatsApp"
                            onClick={() =>
                              setWaTarget({ name: m.fullName, phone: m.phone })
                            }
                            className="rounded-lg p-2 text-emerald-600 hover:bg-emerald-50"
                          >
                            <MessageCircle className="h-4 w-4" />
                          </button>
                          <Link
                            href={`/admin/membros/${m.id}`}
                            title="Ver detalhes"
                            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100"
                          >
                            <Eye className="h-4 w-4" />
                          </Link>
                          <button
                            type="button"
                            title="Editar"
                            onClick={() => openEditModal(m)}
                            className="rounded-lg p-2 text-blue-600 hover:bg-blue-50"
                          >
                            <Edit3 className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            title="Excluir"
                            onClick={() => handleDelete(m)}
                            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Create / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editingMember ? "Editar Membro" : "Novo Membro"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <div className="mt-4 rounded-xl bg-red-50 px-4 py-2.5 text-xs font-medium text-red-700">
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="mt-5 space-y-4">
              <div className="flex items-center gap-4">
                {photoUrl ? (
                  <img
                    src={photoUrl}
                    alt="Foto"
                    className="h-16 w-16 rounded-full object-cover ring-2 ring-[#1F8A4C]"
                  />
                ) : (
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-xs text-slate-400">
                    Foto
                  </div>
                )}
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50">
                  {uploading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Upload className="h-4 w-4" />
                  )}
                  {uploading ? "Enviando..." : "Enviar foto"}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Nome completo *
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Telefone / WhatsApp *
                  </label>
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Data de nascimento *
                  </label>
                  <input
                    type="date"
                    required
                    value={birthDate}
                    onChange={(e) => setBirthDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Endereço
                  </label>
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Status
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  >
                    <option value="ATIVO">Ativo</option>
                    <option value="INATIVO">Inativo</option>
                    <option value="AGUARDANDO_APROVACAO">
                      Aguardando aprovação
                    </option>
                    <option value="AFASTADO">Afastado</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700">
                    Data de cadastro
                  </label>
                  <input
                    type="date"
                    value={registrationDate}
                    onChange={(e) => setRegistrationDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Ministério de interesse (opcional)
                  </label>
                  <select
                    value={ministryInterest}
                    onChange={(e) => setMinistryInterest(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  >
                    <option value="">Nenhum selecionado</option>
                    {MINISTRY_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Batismo */}
                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-3">
                  <label className="flex cursor-pointer items-center gap-2 text-xs font-bold text-slate-800">
                    <input
                      type="checkbox"
                      checked={isBaptized}
                      onChange={(e) => setIsBaptized(e.target.checked)}
                      className="h-4 w-4 rounded text-[#1F8A4C]"
                    />
                    Já é batizado(a)
                  </label>

                  {isBaptized ? (
                    <div>
                      <label className="block text-xs font-semibold text-slate-700">
                        Denominação (opcional)
                      </label>
                      <input
                        type="text"
                        value={baptismDenom}
                        onChange={(e) => setBaptismDenom(e.target.value)}
                        className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-sm"
                      />
                    </div>
                  ) : (
                    <div className="flex flex-wrap gap-6">
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={wantsBaptism}
                          onChange={(e) => setWantsBaptism(e.target.checked)}
                          className="h-4 w-4 rounded text-[#1F8A4C]"
                        />
                        Deseja se batizar
                      </label>
                      <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-slate-700">
                        <input
                          type="checkbox"
                          checked={acceptedJesus}
                          onChange={(e) => setAcceptedJesus(e.target.checked)}
                          className="h-4 w-4 rounded text-[#1F8A4C]"
                        />
                        Já aceitou Jesus
                      </label>
                    </div>
                  )}
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700">
                    Observações administrativas
                  </label>
                  <textarea
                    rows={3}
                    value={observations}
                    onChange={(e) => setObservations(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving || uploading}
                  className="rounded-xl bg-[#1F8A4C] px-5 py-2 text-sm font-bold text-white hover:bg-[#186e3c]"
                >
                  {saving ? "Salvando..." : "Salvar"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {waTarget && (
        <WhatsAppModal
          open={true}
          onClose={() => setWaTarget(null)}
          memberName={waTarget.name}
          phone={waTarget.phone}
          defaultCategory={waTarget.category}
        />
      )}
    </AdminShell>
  );
}
