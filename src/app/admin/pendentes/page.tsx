"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Phone, MapPin, Calendar } from "lucide-react";
import { AdminShell } from "@/components/AdminShell";

interface PendingMember {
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
  registrationDate: string;
}

export default function AdminPendingPage() {
  const [members, setMembers] = useState<PendingMember[]>([]);
  const [loading, setLoading] = useState(true);

  async function loadPending() {
    setLoading(true);
    const res = await fetch("/api/members?status=AGUARDANDO_APROVACAO");
    if (res.ok) {
      const data = await res.json();
      setMembers(data.members || []);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadPending();
  }, []);

  async function handleApprove(m: PendingMember) {
    const res = await fetch(`/api/members/${m.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: "ATIVO" }),
    });
    if (res.ok) {
      loadPending();
    }
  }

  async function handleReject(m: PendingMember) {
    if (!confirm(`Recusar e remover a solicitação de "${m.fullName}"?`)) return;
    const res = await fetch(`/api/members/${m.id}`, { method: "DELETE" });
    if (res.ok) {
      loadPending();
    }
  }

  return (
    <AdminShell title="Cadastros Pendentes de Aprovação">
      {loading ? (
        <div className="h-32 animate-pulse rounded-2xl bg-white p-6" />
      ) : members.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center shadow-sm">
          <p className="text-base font-semibold text-slate-800">
            Nenhum cadastro pendente no momento!
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Novos cadastros enviados pelo site público aparecerão aqui para
            aprovação.
          </p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {members.map((m) => (
            <div
              key={m.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-3.5">
                    {m.photoUrl ? (
                      <img
                        src={m.photoUrl}
                        alt={m.fullName}
                        className="h-14 w-14 rounded-full object-cover"
                      />
                    ) : (
                      <div className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-200 text-lg font-bold text-slate-600">
                        {m.fullName.charAt(0)}
                      </div>
                    )}
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {m.fullName}
                      </h3>
                      <span className="inline-block rounded-full bg-blue-100 px-2.5 py-0.5 text-[11px] font-bold text-blue-800">
                        Aguardando aprovação
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 space-y-1.5 text-xs text-slate-600">
                  <p className="flex items-center gap-2">
                    <Phone className="h-3.5 w-3.5 text-slate-400" />
                    {m.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-3.5 w-3.5 text-slate-400" />
                    {m.address}, {m.neighborhood} - {m.city}
                  </p>
                  <p className="flex items-center gap-2">
                    <Calendar className="h-3.5 w-3.5 text-slate-400" />
                    Nascimento:{" "}
                    {m.birthDate
                      ? new Date(m.birthDate).toLocaleDateString("pt-BR")
                      : "Não informado"}{" "}
                    • Enviado em{" "}
                    {new Date(m.registrationDate).toLocaleDateString("pt-BR")}
                  </p>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {m.isBaptized ? (
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                      Já batizado
                      {m.baptismDenom ? ` (${m.baptismDenom})` : ""}
                    </span>
                  ) : (
                    <>
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                          m.wantsBaptism
                            ? "bg-blue-100 text-blue-800"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {m.wantsBaptism
                          ? "Deseja se batizar"
                          : "Não deseja se batizar"}
                      </span>
                      {m.acceptedJesus !== null && (
                        <span className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                          Aceitou Jesus: {m.acceptedJesus ? "Sim" : "Não"}
                        </span>
                      )}
                    </>
                  )}
                  {m.ministryInterest && (
                    <span className="rounded-full bg-purple-100 px-2.5 py-0.5 text-[11px] font-bold text-purple-800">
                      {m.ministryInterest}
                    </span>
                  )}
                </div>

                {m.observations && (
                  <div className="mt-3 rounded-xl bg-slate-50 p-3 text-xs text-slate-700">
                    <strong>Observações:</strong> {m.observations}
                  </div>
                )}
              </div>

              <div className="mt-5 flex gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => handleApprove(m)}
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#1F8A4C] py-2.5 text-xs font-bold text-white hover:bg-[#186e3c]"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  Aprovar Membro
                </button>
                <button
                  type="button"
                  onClick={() => handleReject(m)}
                  className="flex items-center justify-center gap-1.5 rounded-xl border border-red-200 px-4 py-2.5 text-xs font-bold text-red-600 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4" />
                  Recusar
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
