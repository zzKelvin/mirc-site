import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAuth } from "@/lib/auth";
import { calculateMemberFrequency } from "@/lib/attendance-calc";

export async function GET(request: Request) {
  try {
    await requireAuth();
    const { searchParams } = new URL(request.url);
    const startDateStr = searchParams.get("startDate");
    const endDateStr = searchParams.get("endDate");

    const now = new Date();
    const defaultStart = new Date(now.getFullYear(), now.getMonth() - 2, 1);

    const startDate = startDateStr
      ? new Date(`${startDateStr}T00:00:00`)
      : defaultStart;
    const endDate = endDateStr
      ? new Date(`${endDateStr}T23:59:59.999`)
      : new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);

    const [members, services, attendances, attSettings, auditLogs] =
      await Promise.all([
        prisma.member.findMany({ orderBy: { fullName: "asc" } }),
        prisma.service.findMany({
          where: {
            serviceDate: { gte: startDate, lte: endDate },
          },
          orderBy: { serviceDate: "desc" },
        }),
        prisma.attendance.findMany(),
        prisma.attendanceSettings.findUnique({ where: { id: "default" } }),
        prisma.auditLog.findMany({
          where: {
            createdAt: { gte: startDate, lte: endDate },
          },
          orderBy: { createdAt: "desc" },
          take: 100,
        }),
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

    const periodServices = services.filter((s) => s.status === "REALIZADO");
    const periodServiceIds = new Set(periodServices.map((s) => s.id));

    const memberReports = members.map((m) => {
      let presencesInPeriod = 0;
      let absencesInPeriod = 0;
      const regStart = new Date(m.registrationDate);
      regStart.setHours(0, 0, 0, 0);

      for (const s of periodServices) {
        if (new Date(s.serviceDate).getTime() < regStart.getTime()) continue;
        const att = attendances.find(
          (a) => a.memberId === m.id && a.serviceId === s.id
        );
        if (att?.present) presencesInPeriod++;
        else absencesInPeriod++;
      }

      const freq = calculateMemberFrequency(m, periodServices, attendances, settings, now);

      return {
        id: m.id,
        fullName: m.fullName,
        phone: m.phone,
        status: m.status,
        registrationDate: m.registrationDate,
        presencesInPeriod,
        absencesInPeriod,
        consecutiveAbsences: freq.consecutiveAbsences,
        levelLabel: freq.label,
        levelColor: freq.color,
      };
    });

    const newMembersInPeriod = members.filter((m) => {
      const reg = new Date(m.registrationDate);
      return reg >= startDate && reg <= endDate;
    });

    const serviceReports = periodServices.map((s) => {
      const svcAtt = attendances.filter((a) => a.serviceId === s.id);
      const presentCount = svcAtt.filter((a) => a.present).length;
      return {
        id: s.id,
        title: s.title,
        serviceDate: s.serviceDate,
        startTime: s.startTime,
        presentCount,
        absentCount: svcAtt.filter((a) => !a.present).length,
      };
    });

    const mostFrequent = [...memberReports]
      .filter((m) => m.status === "ATIVO")
      .sort((a, b) => b.presencesInPeriod - a.presencesInPeriod)
      .slice(0, 10);

    const mostAbsent = [...memberReports]
      .filter((m) => m.status === "ATIVO")
      .sort((a, b) => b.absencesInPeriod - a.absencesInPeriod)
      .slice(0, 10);

    return NextResponse.json({
      period: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      },
      summary: {
        totalServices: periodServices.length,
        totalPresences: Array.from(periodServiceIds).reduce(
          (acc, sid) =>
            acc +
            attendances.filter((a) => a.serviceId === sid && a.present).length,
          0
        ),
        newMembersCount: newMembersInPeriod.length,
      },
      memberReports,
      serviceReports,
      mostFrequent,
      mostAbsent,
      newMembers: newMembersInPeriod,
      auditLogs,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }
    console.error("Reports GET error:", error);
    return NextResponse.json(
      { error: "Erro ao gerar relatórios." },
      { status: 500 }
    );
  }
}
