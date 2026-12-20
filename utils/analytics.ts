import type { Language } from '../types';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    __gaLoaded?: boolean;
    __ahbGaListenersBound?: boolean;
  }
}

export const GA_MEASUREMENT_ID = 'G-G84T1W2Z2V';

type AnalyticsParams = Record<string, string | number | boolean | undefined>;

const ensureGtag = (): ((...args: unknown[]) => void) | null => {
  if (typeof window === 'undefined') return null;
  if (typeof window.gtag === 'function') return window.gtag;
  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag(...args: unknown[]) {
    window.dataLayer!.push(args);
  };
  return window.gtag;
};

const ensureScriptLoaded = (): void => {
  if (typeof window === 'undefined' || window.__gaLoaded) return;
  window.__gaLoaded = true;
  const script = document.createElement('script');
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  script.async = true;
  document.head.appendChild(script);
};

const getCurrentLanguage = (): Language => {
  if (typeof window === 'undefined') return 'en';
  const p = window.location.pathname;
  return p.startsWith('/es') || p === '/spanish-insurance-orlando' ? 'es' : 'en';
};

const resolveLinkLocation = (el: HTMLElement): string => {
  const explicit = el.closest('[data-ga-location]')?.getAttribute('data-ga-location');
  if (explicit) return explicit;
  if (el.closest('header')) return 'header';
  if (el.closest('footer')) return 'footer';
  if (el.closest('#contact')) return 'contact_section';
  if (el.closest('#estimator')) return 'estimator_section';
  if (el.closest('nav')) return 'navigation';
  return 'page_body';
};

export const trackEvent = (
  eventName: string,
  params: AnalyticsParams = {},
  eagerLoad = false
): void => {
  const gtag = ensureGtag();
  if (!gtag) return;

  const cleanParams: Record<string, string | number | boolean> = {
    language: getCurrentLanguage(),
  };

  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== '') {
      cleanParams[key] = value;
    }
  }

  gtag('event', eventName, cleanParams);

  if (eagerLoad) {
    ensureScriptLoaded();
  }
};

export const trackPageView = (path: string, title: string, language: Language): void => {
  if (typeof window === 'undefined') return;
  trackEvent('page_view', {
    page_path: path,
    page_location: `${window.location.origin}${path}`,
    page_title: title,
    language,
  });
};

export const trackLeadSubmission = (params: {
  formType: 'quote_wizard' | 'direct_message';
  product: string;
  county?: string;
  consultationMode?: string;
  language: Language;
}): void => {
  // Never pass PII (name, email, phone, message) to GA4.
  trackEvent(
    'generate_lead',
    {
      form_type: params.formType,
      product: params.product,
      county: params.county || 'unspecified',
      consultation_mode: params.consultationMode || 'unspecified',
      language: params.language,
      page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
    },
    true
  );
};

export const trackEstimatorModeSwitch = (
  mode: 'medigap' | 'burial',
  language: Language
): void => {
  trackEvent('estimator_mode_switch', {
    estimator_mode: mode,
    language,
  });
};

export const trackEstimatorCta = (
  mode: 'medigap' | 'burial',
  product: string,
  language: Language
): void => {
  trackEvent('estimator_cta_click', {
    estimator_mode: mode,
    product,
    language,
  });
};

export const trackStickyQuoteClick = (language: Language): void => {
  trackEvent('sticky_quote_click', {
    link_location: 'mobile_sticky_bar',
    language,
    page_path: typeof window !== 'undefined' ? window.location.pathname : '/',
  });
};

export const initGlobalClickTracking = (): (() => void) => {
  if (typeof document === 'undefined') return () => {};
  if (window.__ahbGaListenersBound) return () => {};
  window.__ahbGaListenersBound = true;

  const handleClick = (event: MouseEvent) => {
    const target = event.target as HTMLElement | null;
    if (!target) return;
    const anchor = target.closest('a[href]') as HTMLAnchorElement | null;
    if (!anchor) return;

    const href = anchor.getAttribute('href') || '';
    const linkLocation = resolveLinkLocation(anchor);
    const pagePath = window.location.pathname;

    if (href.startsWith('tel:')) {
      trackEvent(
        'click_call',
        {
          link_location: linkLocation,
          page_path: pagePath,
          transport_type: 'beacon',
        },
        true
      );
      return;
    }

    if (href.includes('wa.me/') || href.includes('api.whatsapp.com/')) {
      trackEvent(
        'click_whatsapp',
        {
          link_location: linkLocation,
          page_path: pagePath,
          transport_type: 'beacon',
        },
        true
      );
    }
  };

  document.addEventListener('click', handleClick, { capture: true, passive: true });
  return () => {
    document.removeEventListener('click', handleClick, { capture: true });
    window.__ahbGaListenersBound = false;
  };
};
