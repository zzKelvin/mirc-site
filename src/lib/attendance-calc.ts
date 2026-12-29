export interface AttendanceSettingsConfig {
  normalMaxAbsences: number;
  attentionThreshold: number;
  warningThreshold: number;
  criticalThreshold: number;
  normalColor: string;
  attentionColor: string;
  warningColor: string;
  criticalColor: string;
}

export type FrequencyLevel =
  | "FREQUENTE"
  | "ATENCAO"
  | "ALERTA"
  | "PROLONGADA"
  | "INATIVO";

export interface MemberFrequencySummary {
  consecutiveAbsences: number;
  lastPresenceDate: Date | null;
  lastAbsenceDate: Date | null;
  totalPresences: number;
  totalEligibleServices: number;
  level: FrequencyLevel;
  label: string;
  color: string;
  needsFollowUp: boolean;
}

export interface SimpleService {
  id: string;
  title: string;
  serviceDate: Date;
  status: string;
}

export interface SimpleAttendance {
  memberId: string;
  serviceId: string;
  present: boolean;
}

function startOfDay(date: Date): number {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function calculateMemberFrequency(
  member: {
    id: string;
    status: string;
    registrationDate: Date;
  },
  services: SimpleService[],
  attendances: SimpleAttendance[],
  settings: AttendanceSettingsConfig,
  now: Date = new Date()
): MemberFrequencySummary {
  const nowEnd = new Date(now);
  nowEnd.setHours(23, 59, 59, 999);

  const regStart = startOfDay(member.registrationDate);

  // Map attendance by serviceId for this member
  const attendanceMap = new Map<string, boolean>();
  for (const att of attendances) {
    if (att.memberId === member.id) {
      attendanceMap.set(att.serviceId, att.present);
    }
  }

  // Only completed services (REALIZADO), not future, on or after member registration date
  const eligibleServices = services
    .filter((s) => {
      if (s.status !== "REALIZADO") return false;
      const sDate = new Date(s.serviceDate);
      if (sDate.getTime() > nowEnd.getTime()) return false;
      if (startOfDay(sDate) < regStart) return false;
      return true;
    })
    .sort(
      (a, b) =>
        new Date(b.serviceDate).getTime() - new Date(a.serviceDate).getTime()
    );

  let consecutiveAbsences = 0;
  let countingStreak = true;
  let lastPresenceDate: Date | null = null;
  let lastAbsenceDate: Date | null = null;
  let totalPresences = 0;

  for (const svc of eligibleServices) {
    const isPresent = attendanceMap.get(svc.id) === true;
    if (isPresent) {
      totalPresences += 1;
      if (!lastPresenceDate) {
        lastPresenceDate = new Date(svc.serviceDate);
      }
      countingStreak = false;
    } else {
      if (!lastAbsenceDate) {
        lastAbsenceDate = new Date(svc.serviceDate);
      }
      if (countingStreak) {
        consecutiveAbsences += 1;
      }
    }
  }

  // Inactive / Afastado / Aguardando Aprovação do not generate absence alerts
  if (member.status !== "ATIVO") {
    return {
      consecutiveAbsences: 0,
      lastPresenceDate,
      lastAbsenceDate: null,
      totalPresences,
      totalEligibleServices: eligibleServices.length,
      level: "INATIVO",
      label:
        member.status === "AGUARDANDO_APROVACAO"
          ? "Aguardando"
          : member.status === "AFASTADO"
            ? "Afastado"
            : "Inativo",
      color: "#64748B",
      needsFollowUp: false,
    };
  }

  let level: FrequencyLevel = "FREQUENTE";
  let label = "Frequente";
  let color = settings.normalColor;
  let needsFollowUp = false;

  if (consecutiveAbsences >= settings.criticalThreshold) {
    level = "PROLONGADA";
    label = "Ausência prolongada";
    color = settings.criticalColor;
    needsFollowUp = true;
  } else if (consecutiveAbsences >= settings.warningThreshold) {
    level = "ALERTA";
    label = "Ausência preocupante";
    color = settings.warningColor;
    needsFollowUp = true;
  } else if (consecutiveAbsences >= settings.attentionThreshold) {
    level = "ATENCAO";
    label = "Atenção";
    color = settings.attentionColor;
    needsFollowUp = true;
  } else {
    level = "FREQUENTE";
    label = consecutiveAbsences === 0 ? "Frequente" : "Normal";
    color = settings.normalColor;
    needsFollowUp = false;
  }

  return {
    consecutiveAbsences,
    lastPresenceDate,
    lastAbsenceDate,
    totalPresences,
    totalEligibleServices: eligibleServices.length,
    level,
    label,
    color,
    needsFollowUp,
  };
}
