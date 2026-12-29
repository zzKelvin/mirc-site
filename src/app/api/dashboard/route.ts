import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { ensureSeeded } from "@/lib/seed";
import { calculateMemberFrequency } from "@/lib/attendance-calc";

export async function GET() {
  try {
    await requireAuth();
    await ensureSeeded();

    const [members, services, attendances, attSettings] = await Promise.all([
      prisma.member.findMany({ orderBy: { fullName: "asc" } }),
      prisma.service.findMany({ orderBy: { serviceDate: "asc" } }),
      prisma.attendance.findMany(),
      prisma.attendanceSettings.findUnique({ where: { id: "default" } }),
    ]);

    const settings = attSettings ?? {
      normalMaxAbsences: 1,
      attentionThreshold: 2,
      warningThreshold: 3,
      criticalThreshold: 4,
      normalColor: "#16A34A",
      attentionColor: "#EAB308",
      warningColor: "#F97316",
      criticalColor: "#DC2626",
    };

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);

    let activeCount = 0;
    let inactiveCount = 0;
    let pendingCount = 0;
    let afastadoCount = 0;
    let frequentCount = 0;
    let worrisomeAbsenceCount = 0;

    const topAbsentMembers: Array<{
      id: string;
      fullName: string;
      consecutiveAbsences: number;
      label: string;
      color: string;
    }> = [];

    for (const m of members) {
      if (m.status === "ATIVO") activeCount++;
      else if (m.status === "INATIVO") inactiveCount++;
      else if (m.status === "AGUARDANDO_APROVACAO") pendingCount++;
      else if (m.status === "AFASTADO") afastadoCount++;

      if (m.status === "ATIVO") {
        const freq = calculateMemberFrequency(m, services, attendances, settings, now);
        if (freq.level === "FREQUENTE") {
          frequentCount++;
        }
        if (freq.level === "ALERTA" || freq.level === "PROLONGADA") {
          worrisomeAbsenceCount++;
        }
        if (freq.consecutiveAbsences > 0) {
          topAbsentMembers.push({
            id: m.id,
            fullName: m.fullName,
            consecutiveAbsences: freq.consecutiveAbsences,
            label: freq.label,
            color: freq.color,
          });
        }
      }
    }

    topAbsentMembers.sort((a, b) => b.consecutiveAbsences - a.consecutiveAbsences);

    // Total attendances in current month
    const completedServicesThisMonth = services.filter((s) => {
      const d = new Date(s.serviceDate);
      return s.status === "REALIZADO" && d >= startOfMonth && d <= endOfMonth;
    });
    const completedMonthIds = new Set(completedServicesThisMonth.map((s) => s.id));
    const monthlyPresences = attendances.filter(
      (a) => a.present && completedMonthIds.has(a.serviceId)
    ).length;

    // Chart 1: Attendance evolution across last 10 completed services
    const completedServices = services
      .filter((s) => s.status === "REALIZADO" && new Date(s.serviceDate) <= now)
      .slice(-10);

    const attendanceEvolution = completedServices.map((s) => {
      const svcAtt = attendances.filter((a) => a.serviceId === s.id);
      const presentes = svcAtt.filter((a) => a.present).length;
      const ausentes = svcAtt.filter((a) => !a.present).length;
      const dateStr = new Date(s.serviceDate).toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "2-digit",
      });
      return {
        name: `${dateStr} (${s.title.split(" ").slice(0, 2).join(" ")})`,
        date: dateStr,
        presentes,
        ausentes,
      };
    });

    // Chart 2: Monthly presences (last 6 months)
    const monthlyMap = new Map<string, number>();
    for (let i = 5; i >= 0; i--) {
      const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = dt.toLocaleDateString("pt-BR", {
        month: "short",
        year: "2-digit",
      });
      monthlyMap.set(key, 0);
    }
    for (const s of services) {
      if (s.status !== "REALIZADO") continue;
      const dt = new Date(s.serviceDate);
      const key = dt.toLocaleDateString("pt-BR", {
        month: "short",
        year: "2-digit",
      });
      if (monthlyMap.has(key)) {
        const count = attendances.filter(
          (a) => a.serviceId === s.id && a.present
        ).length;
        monthlyMap.set(key, (monthlyMap.get(key) || 0) + count);
      }
    }
    const presencesByMonth = Array.from(monthlyMap.entries()).map(
      ([month, total]) => ({ month, total })
    );

    // Chart 3: Status distribution
    const statusDistribution = [
      { name: "Ativos", value: activeCount, color: "#16A34A" },
      { name: "Inativos", value: inactiveCount, color: "#64748B" },
      { name: "Afastados", value: afastadoCount, color: "#F59E0B" },
      { name: "Pendentes", value: pendingCount, color: "#3B82F6" },
    ].filter((item) => item.value > 0);

    return NextResponse.json({
      cards: {
        totalMembers: members.length,
        activeMembers: activeCount,
        inactiveMembers: inactiveCount,
        pendingMembers: pendingCount,
        frequentMembers: frequentCount,
        worrisomeAbsenceMembers: worrisomeAbsenceCount,
        monthlyPresences,
      },
      charts: {
        attendanceEvolution,
        presencesByMonth,
        statusDistribution,
        topAbsentMembers: topAbsentMembers.slice(0, 8),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Dashboard error:", error);
    return NextResponse.json(
      { error: "Erro ao carregar dashboard." },
      { status: 500 }
    );
  }
}
