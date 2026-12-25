import type { Language } from '../types';

export interface LeadWhatsAppOptions {
  phone: string;
  name: string;
  productLabel: string;
  county: string;
  language: Language;
}

/**
 * Normalizes a phone string into E.164 digits suitable for https://wa.me/<digits>.
 * Defaults 10-digit US/Florida numbers to country code "1".
 */
export function normalizePhoneForWhatsApp(rawPhone: string): string | null {
  const digits = rawPhone.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  if (digits.length === 10) return `1${digits}`;
  return digits;
}

/**
 * Builds a wa.me link with a concise, non-sensitive pre-filled greeting
 * in the lead's preferred language (no birth year, medical details, or email).
 */
export function buildLeadWhatsAppUrl({
  phone,
  name,
  productLabel,
  county,
  language,
}: LeadWhatsAppOptions): string | null {
  const normalized = normalizePhoneForWhatsApp(phone);
  if (!normalized) return null;

  const firstName = name.trim().split(/\s+/)[0] || (language === 'es' ? 'cliente' : 'there');
  const safeCounty = county.trim() || 'Florida';
  const safeProduct = productLabel.trim() || (language === 'es' ? 'seguros' : 'insurance');

  const greeting =
    language === 'es'
      ? `Hola ${firstName}, soy Andrés Bozo de AHB Insurance Solutions. Recibí su consulta sobre ${safeProduct} en el condado de ${safeCounty}. ¿Tiene un momento para conversar?`
      : `Hello ${firstName}, this is Andres Bozo with AHB Insurance Solutions. I received your inquiry about ${safeProduct} in ${safeCounty} County. Do you have a moment to chat?`;

  return `https://wa.me/${normalized}?text=${encodeURIComponent(greeting)}`;
}
