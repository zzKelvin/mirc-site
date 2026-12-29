"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search, MessageCircle, AlertTriangle } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { WhatsAppModal } from "@/components/WhatsAppModal";

interface AbsentMember {
  id: string;
  fullName: string;
  phone: string;
  photoUrl: string | null;
  frequency: {
    consecutiveAbsences: number;
    lastPresenceDate: string | null;
    lastAbsenceDate: string | null;
    level: string;
    label: string;
    color: string;
  };
}

export default function AdminAbsentMembersPage() {
  const [members, setMembers] = useState<AbsentMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");
  const [waTarget, setWaTarget] = useState<{
    name: string;
    phone: string;
    category: string;
  } | null>(null);

  async function loadAbsent() {
    setLoading(true);
    const params = new URLSearchParams({
      followUp: "true",
      sortBy: "absences",
      sortOrder: "desc",
    });
    if (search) params.set("search", search);
    if (levelFilter) params.set("level", levelFilter);

    const res = await fetch(`/api/members?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setMembers(data.members || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    const t = setTimeout(loadAbsent, 180);
    return () => clearTimeout(t);
  }, [search, levelFilter]);

  return (
    <AdminShell title="Membros para Acompanhamento">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-1 flex-wrap items-center gap-3">
            <div className="relative min-w-[220px] flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filtrar por nome ou telefone..."
                className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-sm focus:border-[#1F8A4C] focus:outline-none"
              />
            </div>

            <select
              value={levelFilter}
              onChange={(e) => setLevelFilter(e.target.value)}
              className="rounded-xl border border-slate-200 px-3 py-2 text-sm"
            >
              <option value="">Todos os níveis de alerta</option>
              <option value="ATENCAO">Atenção</option>
              <option value="ALERTA">Ausência preocupante</option>
              <option value="PROLONGADA">Ausência prolongada</option>
            </select>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl bg-orange-50 px-3.5 py-2 text-xs font-semibold text-orange-800">
            <AlertTriangle className="h-4 w-4" />
            {members.length} membro(s) precisando de acompanhamento
          </div>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                <tr>
                  <th className="px-4 py-3.5">Membro</th>
                  <th className="px-4 py-3.5">Telefone</th>
                  <th className="px-4 py-3.5">Última Presença</th>
                  <th className="px-4 py-3.5">Cultos Ausentes</th>
                  <th className="px-4 py-3.5">Última Ausência</th>
                  <th className="px-4 py-3.5">Situação Atual</th>
                  <th className="px-4 py-3.5 text-right">Contato</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Carregando lista de acompanhamento...
                    </td>
                  </tr>
                ) : members.length === 0 ? (
                  <tr>
                    <td
                      colSpan={7}
                      className="px-4 py-10 text-center text-slate-500"
                    >
                      Nenhum membro ativo atingiu o limite de ausências
                      configurado.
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
                              {m.fullName.charAt(0)}
                            </div>
                          )}
                          <span>{m.fullName}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-slate-600">{m.phone}</td>
                      <td className="px-4 py-3 text-slate-600">
                        {m.frequency.lastPresenceDate
                          ? new Date(
                              m.frequency.lastPresenceDate
                            ).toLocaleDateString("pt-BR")
                          : "Sem registro"}
                      </td>
                      <td className="px-4 py-3 font-bold text-slate-900">
                        {m.frequency.consecutiveAbsences} culto(s)
                      </td>
                      <td className="px-4 py-3 text-slate-600">
                        {m.frequency.lastAbsenceDate
                          ? new Date(
                              m.frequency.lastAbsenceDate
                            ).toLocaleDateString("pt-BR")
                          : "—"}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: m.frequency.color }}
                        >
                          {m.frequency.label}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          onClick={() =>
                            setWaTarget({
                              name: m.fullName,
                              phone: m.phone,
                              category:
                                m.frequency.level === "PROLONGADA"
                                  ? "AUSENCIA_PROLONGADA"
                                  : "AUSENCIA_RECENTE",
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-xl bg-[#1F8A4C] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#186e3c]"
                        >
                          <MessageCircle className="h-3.5 w-3.5" />
                          WhatsApp
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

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
