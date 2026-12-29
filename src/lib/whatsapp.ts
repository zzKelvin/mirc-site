/**
 * Normalizes a Brazilian phone number to digits-only with country code 55.
 * Example: "(92) 99999-8888" -> "5592999998888"
 */
export function normalizeWhatsAppPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "").replace(/^0+/, "");
  if (!digits) return "";
  if (digits.startsWith("55") && digits.length >= 12) {
    return digits;
  }
  return `55${digits}`;
}

export function formatWhatsAppLink(phone: string, message?: string): string {
  const normalized = normalizeWhatsAppPhone(phone);
  if (!normalized) return "#";
  const base = `https://wa.me/${normalized}`;
  if (message && message.trim().length > 0) {
    return `${base}?text=${encodeURIComponent(message.trim())}`;
  }
  return base;
}

export function applyMessageTemplate(
  template: string,
  memberName: string
): string {
  const firstName = memberName.trim().split(/\s+/)[0] || memberName;
  return template
    .replace(/\[NOME\]/gi, memberName)
    .replace(/\[PRIMEIRO_NOME\]/gi, firstName);
}
