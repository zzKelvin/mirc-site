export interface BirthdayInfo {
  daysUntil: number;
  isToday: boolean;
  isSoon: boolean;
  formattedDate: string;
  label: string;
}

export function getBirthdayInfo(
  birthDate: Date | string | null | undefined,
  now: Date = new Date()
): BirthdayInfo | null {
  if (!birthDate) return null;
  const d = new Date(birthDate);
  if (Number.isNaN(d.getTime())) return null;

  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const month = d.getMonth();
  const day = d.getDate();

  let nextBirthday = new Date(today.getFullYear(), month, day);
  if (nextBirthday.getTime() < today.getTime()) {
    nextBirthday = new Date(today.getFullYear() + 1, month, day);
  }

  const diffMs = nextBirthday.getTime() - today.getTime();
  const daysUntil = Math.round(diffMs / (1000 * 60 * 60 * 24));

  const formattedDate = `${String(day).padStart(2, "0")}/${String(
    month + 1
  ).padStart(2, "0")}`;

  let label = `Faltam ${daysUntil} dias`;
  if (daysUntil === 0) label = "Hoje!";
  else if (daysUntil === 1) label = "Amanhã!";

  return {
    daysUntil,
    isToday: daysUntil === 0,
    isSoon: daysUntil <= 7,
    formattedDate,
    label,
  };
}
