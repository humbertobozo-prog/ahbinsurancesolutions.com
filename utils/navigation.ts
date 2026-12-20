import type { Language } from '../types';
import type { ProductInterest } from './floridaZipValidator';

export const QUOTE_PREFILL_STORAGE_KEY = '__ahb_estimator_prefill__';

export interface QuotePrefillPayload {
  product?: ProductInterest;
  mode?: 'message' | 'quote';
  summary?: string;
  scrollToForm?: boolean;
}

export const inferProductFromPath = (pathname: string): ProductInterest | undefined => {
  const p = (pathname || '').toLowerCase();
  if (p.includes('medicare') || p.includes('medigap')) return 'medicare';
  if (p.includes('final-expense') || p.includes('gastos-finales') || p.includes('burial')) {
    return 'final-expense';
  }
  if (p.includes('iul')) return 'iul';
  if (p.includes('annuit') || p.includes('anualidad')) return 'annuities';
  if (p.includes('dental') || p.includes('vision')) return 'dental-vision';
  return undefined;
};

export const getStickyHeaderOffset = (): number => {
  if (typeof document === 'undefined') return 64;
  const header = document.querySelector('header');
  if (!header) return window.innerWidth >= 1024 ? 76 : 64;
  const rect = header.getBoundingClientRect();
  return Math.max(56, Math.round(rect.height));
};

let activeCancelFn: (() => void) | null = null;

export const scrollToElementById = (
  targetId: string,
  options?: { behavior?: ScrollBehavior; maxWaitMs?: number }
): boolean => {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  if (activeCancelFn) {
    activeCancelFn();
    activeCancelFn = null;
  }

  const behavior: ScrollBehavior = options?.behavior ?? 'smooth';
  const maxWaitMs = options?.maxWaitMs ?? 1600;
  let cancelled = false;
  let pollTimer: number | null = null;
  let settleTimer: number | null = null;

  const cancel = () => {
    cancelled = true;
    if (pollTimer !== null) window.clearTimeout(pollTimer);
    if (settleTimer !== null) window.clearTimeout(settleTimer);
    window.removeEventListener('wheel', cancel);
    window.removeEventListener('touchstart', cancel);
    window.removeEventListener('keydown', cancel);
    if (activeCancelFn === cancel) activeCancelFn = null;
  };

  activeCancelFn = cancel;
  window.addEventListener('wheel', cancel, { passive: true, once: true });
  window.addEventListener('touchstart', cancel, { passive: true, once: true });
  window.addEventListener('keydown', cancel, { passive: true, once: true });

  const computeScrollTop = (el: HTMLElement) => {
    const offset = getStickyHeaderOffset();
    const rawTop = el.getBoundingClientRect().top + window.scrollY - offset;
    return Math.max(0, Math.round(rawTop));
  };

  const startedAt = Date.now();

  const performScroll = () => {
    if (cancelled) return;
    const el = document.getElementById(targetId);
    if (!el) {
      if (Date.now() - startedAt < maxWaitMs) {
        pollTimer = window.setTimeout(performScroll, 80);
      } else {
        cancel();
      }
      return;
    }

    const firstTop = computeScrollTop(el);
    window.scrollTo({ top: firstTop, behavior });

    // Single stabilization pass in case lazy content / images above target shift height
    settleTimer = window.setTimeout(() => {
      if (cancelled) return;
      const settledEl = document.getElementById(targetId);
      if (!settledEl) {
        cancel();
        return;
      }
      const nextTop = computeScrollTop(settledEl);
      if (Math.abs(nextTop - window.scrollY) > 28) {
        window.scrollTo({ top: nextTop, behavior: 'auto' });
      }
      cancel();
    }, 450);
  };

  const existsNow = Boolean(document.getElementById(targetId));
  performScroll();
  return existsNow;
};

export const saveQuotePrefill = (payload: QuotePrefillPayload): void => {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(QUOTE_PREFILL_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage restrictions
  }
};

export const consumeQuotePrefill = (): QuotePrefillPayload | null => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.sessionStorage.getItem(QUOTE_PREFILL_STORAGE_KEY);
    if (!raw) return null;
    window.sessionStorage.removeItem(QUOTE_PREFILL_STORAGE_KEY);
    const parsed = JSON.parse(raw) as QuotePrefillPayload;
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
};

export const navigateToQuotePage = (
  language: Language,
  options: QuotePrefillPayload = {}
): void => {
  if (typeof window === 'undefined') return;
  const inferredProduct = options.product ?? inferProductFromPath(window.location.pathname);
  const payload: QuotePrefillPayload = {
    product: inferredProduct,
    mode: options.mode ?? 'quote',
    summary: options.summary,
    scrollToForm: options.scrollToForm ?? true,
  };
  saveQuotePrefill(payload);

  const target = language === 'es' ? '/es/contacto' : '/contact';
  const alreadyOnContact =
    window.location.pathname === '/contact' || window.location.pathname === '/es/contacto';

  if (alreadyOnContact) {
    scrollToElementById('contact-form-panel');
    return;
  }

  window.history.pushState({}, '', target);
  window.dispatchEvent(new Event('popstate'));
  // Let ContactPage mount and consume prefill; fallback scroll if it didn't already
  scrollToElementById('contact-form-panel', { maxWaitMs: 1800 });
};
