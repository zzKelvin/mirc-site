"use client";

import { useEffect, useState } from "react";
import { Download, FileSpreadsheet, FileText, Filter } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { AdminShell } from "@/components/AdminShell";

interface ReportData {
  summary: {
    totalServices: number;
    totalPresences: number;
    newMembersCount: number;
  };
  memberReports: Array<{
    id: string;
    fullName: string;
    phone: string;
    status: string;
    presencesInPeriod: number;
    absencesInPeriod: number;
    consecutiveAbsences: number;
    levelLabel: string;
  }>;
  mostFrequent: Array<{
    id: string;
    fullName: string;
    presencesInPeriod: number;
  }>;
  mostAbsent: Array<{
    id: string;
    fullName: string;
    absencesInPeriod: number;
    consecutiveAbsences: number;
  }>;
  auditLogs: Array<{
    id: string;
    userName: string | null;
    action: string;
    entity: string;
    details: string | null;
    createdAt: string;
  }>;
}

export default function AdminReportsPage() {
  const now = new Date();
  const defaultStart = new Date(now.getFullYear(), now.getMonth() - 2, 1)
    .toISOString()
    .slice(0, 10);
  const defaultEnd = now.toISOString().slice(0, 10);

  const [startDate, setStartDate] = useState(defaultStart);
  const [endDate, setEndDate] = useState(defaultEnd);
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"members" | "ranking" | "audit">("members");

  async function loadReports() {
    setLoading(true);
    const res = await fetch(
      `/api/reports?startDate=${startDate}&endDate=${endDate}`
    );
    if (res.ok) {
      setData(await res.json());
    }
    setLoading(false);
  }

  useEffect(() => {
    loadReports();
  }, []);

  function exportExcel() {
    if (!data) return;
    const rows = data.memberReports.map((m) => ({
      Nome: m.fullName,
      Telefone: m.phone,
      Status: m.status,
      "Presenças no Período": m.presencesInPeriod,
      "Ausências no Período": m.absencesInPeriod,
      "Ausências Consecutivas": m.consecutiveAbsences,
      Situação: m.levelLabel,
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Frequencia_MIRC");
    XLSX.writeFile(wb, `relatorio-mirc-${startDate}-a-${endDate}.xlsx`);
  }

  function exportPDF() {
    if (!data) return;
    const doc = new jsPDF();
    doc.setFontSize(14);
    doc.text("Ministério Recomeçar em Cristo - Relatório de Frequência", 14, 16);
    doc.setFontSize(10);
    doc.text(`Período: ${startDate} a ${endDate}`, 14, 23);

    autoTable(doc, {
      startY: 28,
      head: [
        [
          "Nome",
          "Telefone",
          "Status",
          "Presenças",
          "Ausências",
          "Consecutivas",
          "Situação",
        ],
      ],
      body: data.memberReports.map((m) => [
        m.fullName,
        m.phone,
        m.status,
        String(m.presencesInPeriod),
        String(m.absencesInPeriod),
        String(m.consecutiveAbsences),
        m.levelLabel,
      ]),
      styles: { fontSize: 8 },
    });

    doc.save(`relatorio-mirc-${startDate}-a-${endDate}.pdf`);
  }

  return (
    <AdminShell title="Histórico e Relatórios">
      <div className="space-y-6">
        {/* Filter Bar */}
        <div className="flex flex-wrap items-end justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex flex-wrap items-end gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Data Inicial
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600">
                Data Final
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 rounded-xl border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={loadReports}
              className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-bold text-white hover:bg-slate-800"
            >
              <Filter className="h-4 w-4" />
              Filtrar
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={exportExcel}
              disabled={!data}
              className="inline-flex items-center gap-2 rounded-xl bg-[#1F8A4C] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#186e3c]"
            >
              <FileSpreadsheet className="h-4 w-4" />
              Exportar Excel
            </button>
            <button
              type="button"
              onClick={exportPDF}
              disabled={!data}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-bold text-slate-800 hover:bg-slate-50"
            >
              <FileText className="h-4 w-4 text-red-600" />
              Exportar PDF
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        {data && (
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Cultos Realizados no Período
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {data.summary.totalServices}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Total de Presenças
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#1F8A4C]">
                {data.summary.totalPresences}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-xs font-semibold uppercase text-slate-500">
                Novos Membros no Período
              </p>
              <p className="mt-1 text-2xl font-extrabold text-slate-900">
                {data.summary.newMembersCount}
              </p>
            </div>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setTab("members")}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
              tab === "members"
                ? "border-[#1F8A4C] text-[#1F8A4C]"
                : "border-transparent text-slate-500"
            }`}
          >
            Frequência por Membro
          </button>
          <button
            type="button"
            onClick={() => setTab("ranking")}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
              tab === "ranking"
                ? "border-[#1F8A4C] text-[#1F8A4C]"
                : "border-transparent text-slate-500"
            }`}
          >
            Mais Frequentes & Mais Ausentes
          </button>
          <button
            type="button"
            onClick={() => setTab("audit")}
            className={`border-b-2 px-4 py-2.5 text-sm font-bold ${
              tab === "audit"
                ? "border-[#1F8A4C] text-[#1F8A4C]"
                : "border-transparent text-slate-500"
            }`}
          >
            Histórico de Alterações (Auditoria)
          </button>
        </div>

        {loading || !data ? (
          <div className="h-40 animate-pulse rounded-2xl bg-white p-6" />
        ) : tab === "members" ? (
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-600">
                  <tr>
                    <th className="px-4 py-3">Membro</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Presenças</th>
                    <th className="px-4 py-3">Ausências</th>
                    <th className="px-4 py-3">Consecutivas</th>
                    <th className="px-4 py-3">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {data.memberReports.map((m) => (
                    <tr key={m.id}>
                      <td className="px-4 py-3 font-semibold text-slate-900">
                        {m.fullName}
                      </td>
                      <td className="px-4 py-3 text-slate-600">{m.status}</td>
                      <td className="px-4 py-3 font-bold text-[#1F8A4C]">
                        {m.presencesInPeriod}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {m.absencesInPeriod}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        {m.consecutiveAbsences}
                      </td>
                      <td className="px-4 py-3 text-xs font-semibold">
                        {m.levelLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : tab === "ranking" ? (
          <div className="grid gap-6 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Membros Mais Frequentes
              </h3>
              <div className="mt-3 divide-y divide-slate-100">
                {data.mostFrequent.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-medium text-slate-800">
                      {m.fullName}
                    </span>
                    <span className="font-bold text-[#1F8A4C]">
                      {m.presencesInPeriod} presença(s)
                    </span>
                  </div>
                ))}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <h3 className="text-sm font-bold text-slate-900">
                Maior Número de Ausências
              </h3>
              <div className="mt-3 divide-y divide-slate-100">
                {data.mostAbsent.map((m) => (
                  <div
                    key={m.id}
                    className="flex items-center justify-between py-2.5 text-sm"
                  >
                    <span className="font-medium text-slate-800">
                      {m.fullName}
                    </span>
                    <span className="font-bold text-orange-600">
                      {m.absencesInPeriod} ausência(s)
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="divide-y divide-slate-100">
              {data.auditLogs.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500">
                  Nenhum registro de auditoria no período.
                </p>
              ) : (
                data.auditLogs.map((log) => (
                  <div
                    key={log.id}
                    className="flex flex-col justify-between gap-1 py-3 sm:flex-row sm:items-center"
                  >
                    <div>
                      <span className="mr-2 rounded bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                        {log.action}
                      </span>
                      <span className="text-sm font-medium text-slate-900">
                        {log.details}
                      </span>
                      <p className="text-xs text-slate-500">
                        Por: {log.userName || "Sistema"} • Entidade: {log.entity}
                      </p>
                    </div>
                    <span className="text-xs text-slate-400">
                      {new Date(log.createdAt).toLocaleString("pt-BR")}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </AdminShell>
  );
}
