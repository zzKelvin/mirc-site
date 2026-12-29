"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Users,
  UserCheck,
  UserMinus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  CalendarCheck,
  ArrowRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { AdminShell } from "@/components/AdminShell";

interface DashboardData {
  cards: {
    totalMembers: number;
    activeMembers: number;
    inactiveMembers: number;
    pendingMembers: number;
    frequentMembers: number;
    worrisomeAbsenceMembers: number;
    monthlyPresences: number;
  };
  charts: {
    attendanceEvolution: Array<{
      name: string;
      date: string;
      presentes: number;
      ausentes: number;
    }>;
    presencesByMonth: Array<{ month: string; total: number }>;
    statusDistribution: Array<{ name: string; value: number; color: string }>;
    topAbsentMembers: Array<{
      id: string;
      fullName: string;
      consecutiveAbsences: number;
      label: string;
      color: string;
    }>;
  };
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/dashboard")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d && d.cards) {
          setData(d);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AdminShell title="Dashboard Administrativo">
      {loading || !data || !data.cards ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="h-28 animate-pulse rounded-2xl bg-white p-5 shadow-sm"
            />
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Pending Notification Banner */}
          {data.cards.pendingMembers > 0 && (
            <div className="flex flex-col items-start justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50 p-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-200/70 text-amber-800">
                  <Clock className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-amber-950">
                    {data.cards.pendingMembers} novo(s) cadastro(s) pendente(s)
                    de aprovação
                  </p>
                  <p className="text-xs text-amber-800">
                    Solicitações enviadas pelo formulário público aguardando
                    validação da secretaria.
                  </p>
                </div>
              </div>
              <Link
                href="/admin/pendentes"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white hover:bg-amber-700"
              >
                Revisar cadastros
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          {/* 7 KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <KpiCard
              title="Total de Membros"
              value={data.cards.totalMembers}
              icon={Users}
              accent="bg-slate-100 text-slate-700"
            />
            <KpiCard
              title="Membros Ativos"
              value={data.cards.activeMembers}
              icon={UserCheck}
              accent="bg-emerald-100 text-emerald-700"
            />
            <KpiCard
              title="Membros Inativos"
              value={data.cards.inactiveMembers}
              icon={UserMinus}
              accent="bg-slate-100 text-slate-600"
            />
            <KpiCard
              title="Cadastros Pendentes"
              value={data.cards.pendingMembers}
              icon={Clock}
              accent="bg-blue-100 text-blue-700"
              href="/admin/pendentes"
            />
            <KpiCard
              title="Membros Frequentes"
              value={data.cards.frequentMembers}
              icon={CheckCircle2}
              accent="bg-green-100 text-green-700"
            />
            <KpiCard
              title="Ausência Preocupante"
              value={data.cards.worrisomeAbsenceMembers}
              icon={AlertTriangle}
              accent="bg-orange-100 text-orange-700"
              href="/admin/ausentes"
            />
            <KpiCard
              title="Presenças no Mês"
              value={data.cards.monthlyPresences}
              icon={CalendarCheck}
              accent="bg-amber-100 text-amber-800"
              href="/admin/frequencia"
            />
          </div>

          {/* Charts Grid */}
          <div className="grid gap-6 lg:grid-cols-2">
            {/* 1. Evolução da Frequência */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900">
                Evolução da Frequência nos Cultos
              </h2>
              <p className="text-xs text-slate-500">
                Presentes vs. ausentes nos últimos cultos realizados
              </p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={data.charts.attendanceEvolution}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="date" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="presentes"
                      name="Presentes"
                      stroke="#1F8A4C"
                      fill="#1F8A4C"
                      fillOpacity={0.2}
                    />
                    <Area
                      type="monotone"
                      dataKey="ausentes"
                      name="Ausentes"
                      stroke="#F97316"
                      fill="#F97316"
                      fillOpacity={0.15}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 2. Presenças por Mês */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900">
                Quantidade de Presenças por Mês
              </h2>
              <p className="text-xs text-slate-500">
                Total acumulado nos últimos 6 meses
              </p>
              <div className="mt-4 h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.charts.presencesByMonth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar
                      dataKey="total"
                      name="Presenças"
                      fill="#1F8A4C"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* 3. Membros Ativos vs Inativos */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <h2 className="text-sm font-bold text-slate-900">
                Distribuição de Membros por Status
              </h2>
              <p className="text-xs text-slate-500">
                Proporção entre ativos, inativos, afastados e pendentes
              </p>
              <div className="mt-4 flex h-64 items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={data.charts.statusDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                    >
                      {data.charts.statusDistribution.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap justify-center gap-4 text-xs">
                {data.charts.statusDistribution.map((s) => (
                  <span key={s.name} className="flex items-center gap-1.5">
                    <span
                      className="h-2.5 w-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    {s.name}: <strong>{s.value}</strong>
                  </span>
                ))}
              </div>
            </div>

            {/* 4. Membros com Maior Índice de Ausência */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">
                    Membros com Maior Índice de Ausência
                  </h2>
                  <p className="text-xs text-slate-500">
                    Ranking de ausências consecutivas atuais
                  </p>
                </div>
                <Link
                  href="/admin/ausentes"
                  className="text-xs font-semibold text-[#1F8A4C] hover:underline"
                >
                  Ver todos
                </Link>
              </div>

              <div className="mt-4 space-y-2.5">
                {data.charts.topAbsentMembers.length === 0 ? (
                  <p className="py-10 text-center text-sm text-slate-500">
                    Nenhum membro ativo com ausências consecutivas.
                  </p>
                ) : (
                  data.charts.topAbsentMembers.map((m) => (
                    <Link
                      key={m.id}
                      href={`/admin/membros/${m.id}`}
                      className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 transition-colors hover:bg-slate-100"
                    >
                      <span className="text-sm font-medium text-slate-800">
                        {m.fullName}
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className="rounded-full px-2.5 py-0.5 text-xs font-bold text-white"
                          style={{ backgroundColor: m.color }}
                        >
                          {m.consecutiveAbsences} culto(s)
                        </span>
                      </div>
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  );
}

function KpiCard({
  title,
  value,
  icon: Icon,
  accent,
  href,
}: {
  title: string;
  value: number;
  icon: React.ElementType;
  accent: string;
  href?: string;
}) {
  const content = (
    <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {title}
        </p>
        <p className="mt-1.5 text-3xl font-extrabold text-slate-900">{value}</p>
      </div>
      <div
        className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accent}`}
      >
        <Icon className="h-6 w-6" />
      </div>
    </div>
  );

  return href ? <Link href={href}>{content}</Link> : content;
}
