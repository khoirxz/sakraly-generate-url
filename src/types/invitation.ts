export type GuestStatus = 'pending' | 'shared';

export interface Guest {
  id: string;
  name: string;
  phone?: string;
  category?: string;
  status: GuestStatus;
  sharedAt?: string;
  createdAt: string;
}

export interface MessageTemplatePreset {
  id: string;
  label: string;
  content: string;
}

export function normalizeBaseUrl(rawUrl: string): string {
  const trimmed = rawUrl.trim();
  if (!trimmed) {
    return 'https://contohundangan.com/';
  }

  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;

  try {
    const parsed = new URL(withProtocol);
    // Keep clean root slash when pathname is empty
    return parsed.toString();
  } catch {
    return withProtocol;
  }
}

export function isValidHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  const withProtocol = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const parsed = new URL(withProtocol);
    return (parsed.protocol === 'http:' || parsed.protocol === 'https:') && parsed.hostname.includes('.');
  } catch {
    return false;
  }
}

export function buildGuestUrl(baseUrl: string, guestName: string): string {
  const normalized = normalizeBaseUrl(baseUrl);
  const cleanName = guestName.trim();

  try {
    const parsed = new URL(normalized);
    // Remove existing `to` parameter if present, then append cleanly with %20 encoding
    parsed.searchParams.delete('to');
    const baseWithoutTo = parsed.toString();
    const separator = parsed.search ? '&' : '?';
    return `${baseWithoutTo}${separator}to=${encodeURIComponent(cleanName)}`;
  } catch {
    const separator = normalized.includes('?') ? '&' : '?';
    return `${normalized}${separator}to=${encodeURIComponent(cleanName)}`;
  }
}

export function formatWhatsappPhone(phone?: string): string {
  if (!phone) return '';
  const digits = phone.replace(/\D/g, '');
  if (!digits) return '';
  if (digits.startsWith('0')) {
    return `62${digits.slice(1)}`;
  }
  if (digits.startsWith('8')) {
    return `62${digits}`;
  }
  return digits;
}

export function buildInvitationMessage(template: string, guestName: string, guestUrl: string): string {
  const cleanName = guestName.trim() || 'Tamu Undangan';
  let output = template
    .replace(/\{nama\}/gi, cleanName)
    .replace(/\{link\}/gi, guestUrl)
    .replace(/\{url\}/gi, guestUrl);

  if (!/\{link\}|\{url\}/i.test(template)) {
    output = `${output.trimEnd()}\n\n${guestUrl}`;
  }

  return output;
}

export function buildWhatsappShareUrl(message: string, phone?: string): string {
  const formattedPhone = formatWhatsappPhone(phone);
  const encodedMessage = encodeURIComponent(message);
  if (formattedPhone) {
    return `https://wa.me/${formattedPhone}?text=${encodedMessage}`;
  }
  return `https://wa.me/?text=${encodedMessage}`;
}
