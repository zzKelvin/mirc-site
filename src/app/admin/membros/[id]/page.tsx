"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  MessageCircle,
  CheckCircle2,
  XCircle,
  MapPin,
  Phone,
  Calendar,
  Cake,
} from "lucide-react";
import { AdminShell } from "@/components/AdminShell";
import { WhatsAppModal } from "@/components/WhatsAppModal";

interface MemberDetailResponse {
  member: {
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
  };
  frequency: {
    consecutiveAbsences: number;
    lastPresenceDate: string | null;
    totalPresences: number;
    totalEligibleServices: number;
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
  history: Array<{
    serviceId: string;
    title: string;
    serviceDate: string;
    startTime: string;
    present: boolean;
  }>;
}

export default function MemberDetailPage() {
  const params = useParams();
  const id = String(params.id || "");
  const [data, setData] = useState<MemberDetailResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [waCategory, setWaCategory] = useState<string | undefined>(undefined);
  const [waOpen, setWaOpen] = useState(false);

  useEffect(() => {
    fetch(`/api/members/${id}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        setData(d);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [id]);

  return (
    <AdminShell title="Detalhes do Membro">
      <Link
        href="/admin/membros"
        className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para membros
      </Link>

      {loading ? (
        <div className="h-48 animate-pulse rounded-2xl bg-white p-6" />
      ) : !data ? (
        <div className="rounded-2xl bg-white p-8 text-center text-slate-500">
          Membro não encontrado.
        </div>
      ) : (
        <div className="space-y-6">
          <div className="flex flex-col justify-between gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:flex-row md:items-center">
            <div className="flex items-center gap-5">
              {data.member.photoUrl ? (
                <img
                  src={data.member.photoUrl}
                  alt={data.member.fullName}
                  className="h-20 w-20 rounded-full object-cover ring-2 ring-[#1F8A4C]"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-full bg-slate-200 text-2xl font-bold text-slate-600">
                  {data.member.fullName.charAt(0)}
                </div>
              )}
              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2 className="text-xl font-bold text-slate-900">
                    {data.member.fullName}
                  </h2>
                  <span
                    className="rounded-full px-3 py-0.5 text-xs font-bold text-white"
                    style={{ backgroundColor: data.frequency.color }}
                  >
                    {data.frequency.label}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-4 text-sm text-slate-600">
                  <span className="inline-flex items-center gap-1.5">
                    <Phone className="h-4 w-4 text-slate-400" />
                    {data.member.phone}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {data.member.address}, {data.member.neighborhood} -{" "}
                    {data.member.city}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Cadastro:{" "}
                    {new Date(data.member.registrationDate).toLocaleDateString(
                      "pt-BR"
                    )}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {data.birthday && (
                <button
                  type="button"
                  onClick={() => {
                    setWaCategory("ANIVERSARIO");
                    setWaOpen(true);
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-pink-200 bg-pink-50 px-4 py-3 text-sm font-bold text-pink-700 hover:bg-pink-100"
                >
                  <Cake className="h-4 w-4" />
                  Mensagem de Aniversário
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setWaCategory(undefined);
                  setWaOpen(true);
                }}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#1F8A4C] px-5 py-3 text-sm font-bold text-white hover:bg-[#186e3c]"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </button>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Aniversário</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {data.birthday
                  ? `${data.birthday.formattedDate} (${data.birthday.label})`
                  : "Não informado"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">Batismo</p>
              <p className="mt-1 text-base font-bold text-slate-900">
                {data.member.isBaptized
                  ? `Sim${data.member.baptismDenom ? ` (${data.member.baptismDenom})` : ""}`
                  : data.member.wantsBaptism
                    ? "Não (Deseja se batizar)"
                    : "Não batizado"}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">
                Ministério / Fé
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900">
                {data.member.ministryInterest || "Nenhum selecionado"}
              </p>
              {!data.member.isBaptized && data.member.acceptedJesus !== null && (
                <p className="text-xs text-slate-500">
                  Aceitou Jesus: {data.member.acceptedJesus ? "Sim" : "Não"}
                </p>
              )}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">
                Ausências Consecutivas
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {data.frequency.consecutiveAbsences} culto(s)
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <p className="text-xs font-semibold text-slate-500">
                Total de Presenças
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900">
                {data.frequency.totalPresences} /{" "}
                {data.frequency.totalEligibleServices}
              </p>
            </div>
          </div>

          {data.member.observations && (
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Observações Administrativas
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {data.member.observations}
              </p>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900">
              Histórico Completo de Frequência
            </h3>
            <div className="mt-4 divide-y divide-slate-100">
              {data.history.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Nenhum culto realizado após a data de cadastro deste membro.
                </p>
              ) : (
                data.history.map((h) => (
                  <div
                    key={h.serviceId}
                    className="flex items-center justify-between py-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-slate-900">
                        {h.title}
                      </p>
                      <p className="text-xs text-slate-500">
                        {new Date(h.serviceDate).toLocaleDateString("pt-BR")} às{" "}
                        {h.startTime}
                      </p>
                    </div>
                    {h.present ? (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Presente
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-red-100 px-3 py-1 text-xs font-bold text-red-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Ausente
                      </span>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {data && (
        <WhatsAppModal
          open={waOpen}
          onClose={() => setWaOpen(false)}
          memberName={data.member.fullName}
          phone={data.member.phone}
          defaultCategory={waCategory}
        />
      )}
    </AdminShell>
  );
}
