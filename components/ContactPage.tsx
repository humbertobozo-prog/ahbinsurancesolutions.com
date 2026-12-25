import React, { useEffect, useState } from 'react';
import type { Language } from '../types';
import { SEOHead } from './SEOHead';
import { ContactForm } from './ContactForm';
import { translations } from '../constants/translations';
import {
  FLORIDA_COUNTIES,
  CONSULTATION_MODE_OPTIONS,
  ConsultationMode,
  ProductInterest,
  isLocalInPersonCounty,
  suggestCountyFromZip,
} from '../utils/floridaZipValidator';
import { trackLeadSubmission } from '../utils/analytics';
import { consumeQuotePrefill, scrollToElementById } from '../utils/navigation';

import { buildLeadWhatsAppUrl } from '../utils/whatsapp';

interface ContactPageProps {
  language: Language;
}

const SERVICE_ID = 'service_42y9pla';
const TEMPLATE_ID = 'template_yv3sr56';
const PUBLIC_KEY = 'QIDX04EOLTHErRZ7l';
const DESTINATION_EMAIL = 'andreshbozo@ahbinsurancesolutions.com';

interface DirectFormState {
  name: string;
  phone: string;
  email: string;
  zipCode: string;
  county: string;
  consultationMode: ConsultationMode;
  message: string;
  fax_number: string;
}

interface DirectFormErrors {
  name?: string;
  phone?: string;
  email?: string;
  county?: string;
  message?: string;
}

export const ContactPage: React.FC<ContactPageProps> = ({ language }) => {
  const isEs =
    language === 'es' ||
    (typeof window !== 'undefined' && window.location.pathname.startsWith('/es'));
  const baseUrl = 'https://www.ahbinsurancesolutions.com';

  const title = isEs
    ? 'Hable con Andrés H. Bozo | Cotización | AHB'
    : 'Talk With Andres H. Bozo | Free Quote | AHB';

  const description = isEs
    ? 'Escriba a Andrés Bozo (NPN 21228432) para cotizar gratis Medicare, Gastos Finales o IUL en Florida. Llame hoy al (352) 225-8389.'
    : 'Direct message licensed Florida broker Andres H. Bozo (NPN 21228432) or request a free Medicare, Final Expense, or IUL consultation at (352) 225-8389.';

  const content = translations[language];
  const [selectedService, setSelectedService] = useState<ProductInterest>('medicare');
  const [activeMode, setActiveMode] = useState<'message' | 'quote'>('message');

  const [directForm, setDirectForm] = useState<DirectFormState>({
    name: '',
    phone: '',
    email: '',
    zipCode: '',
    county: '',
    consultationMode: 'phone',
    message: '',
    fax_number: '',
  });
  const [directErrors, setDirectErrors] = useState<DirectFormErrors>({});
  const [directStatus, setDirectStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [savedLeadId, setSavedLeadId] = useState<string | null>(null);
  const [countyNotice, setCountyNotice] = useState<string | null>(null);

  useEffect(() => {
    const parsed = consumeQuotePrefill();
    if (!parsed) return;
    if (parsed.product) {
      setSelectedService(parsed.product);
    }
    if (parsed.mode === 'quote' || parsed.mode === 'message') {
      setActiveMode(parsed.mode);
    } else if (parsed.summary) {
      setActiveMode('message');
    }
    if (parsed.summary) {
      setDirectForm((prev) => ({ ...prev, message: parsed.summary || prev.message }));
    }
    if (parsed.scrollToForm) {
      window.setTimeout(() => {
        scrollToElementById('contact-form-panel', { behavior: 'smooth', maxWaitMs: 800 });
      }, 120);
    }
  }, []);

  const services: Array<{ id: ProductInterest; labelEn: string; labelEs: string }> = [
    { id: 'medicare', labelEn: 'Medicare Comparison', labelEs: 'Comparación Medicare' },
    { id: 'final-expense', labelEn: 'Final Expense Quote', labelEs: 'Cotización Gastos Finales' },
    { id: 'iul', labelEn: 'IUL Review', labelEs: 'Revisión IUL' },
    { id: 'annuities', labelEn: 'Retirement Income Review', labelEs: 'Revisión Jubilación' },
    { id: 'general', labelEn: 'Ask Andres a Question', labelEs: 'Hacer Pregunta a Andrés' },
  ];

  const selectedServiceObj = services.find((s) => s.id === selectedService);
  const selectedServiceLabel = selectedServiceObj
    ? isEs
      ? selectedServiceObj.labelEs
      : selectedServiceObj.labelEn
    : isEs
    ? 'Asesoría General'
    : 'General Consultation';

  const selectedModeObj = CONSULTATION_MODE_OPTIONS.find(
    (m) => m.id === directForm.consultationMode
  );
  const selectedModeLabel = selectedModeObj
    ? isEs
      ? selectedModeObj.labelEs
      : selectedModeObj.labelEn
    : directForm.consultationMode;

  const canScheduleInPerson = !directForm.county || isLocalInPersonCounty(directForm.county);

  const handleDirectChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'zipCode') {
      const nextZip = value.replace(/\D/g, '').slice(0, 5);
      const suggested = nextZip.length === 5 ? suggestCountyFromZip(nextZip) : '';
      setDirectForm((prev) => {
        const nextCounty = suggested || prev.county;
        let nextMode = prev.consultationMode;
        if (nextMode === 'in_person_scheduled' && nextCounty && !isLocalInPersonCounty(nextCounty)) {
          nextMode = 'phone';
        }
        return { ...prev, zipCode: nextZip, county: nextCounty, consultationMode: nextMode };
      });
      return;
    }

    if (name === 'county') {
      setCountyNotice(null);
      setDirectForm((prev) => {
        let nextMode = prev.consultationMode;
        if (nextMode === 'in_person_scheduled' && value && !isLocalInPersonCounty(value)) {
          nextMode = 'phone';
          setCountyNotice(
            isEs
              ? `En el condado de ${value} la asesoría es remota (teléfono o videollamada). Las citas presenciales cubren Alachua, Marion, Lake y Putnam.`
              : `In ${value} County consultations are remote by phone or video. Scheduled in-person visits cover Alachua, Marion, Lake, and Putnam.`
          );
        }
        return { ...prev, county: value, consultationMode: nextMode };
      });
      if (directErrors.county) {
        setDirectErrors((prev) => ({ ...prev, county: undefined }));
      }
      return;
    }

    setDirectForm((prev) => ({ ...prev, [name]: value }));
    if (directErrors[name as keyof DirectFormErrors]) {
      setDirectErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleDirectSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (directForm.fax_number !== '') return;

    const nextErrors: DirectFormErrors = {};
    if (!directForm.name.trim() || directForm.name.trim().length < 2) {
      nextErrors.name = content.contactForm.errors.nameRequired;
    }
    const cleanPhone = directForm.phone.replace(/\D/g, '');
    if (!directForm.phone.trim() || cleanPhone.length < 10) {
      nextErrors.phone = content.contactForm.errors.phoneInvalid;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!directForm.email.trim() || !emailRegex.test(directForm.email)) {
      nextErrors.email = content.contactForm.errors.emailInvalid;
    }
    if (!directForm.county.trim()) {
      nextErrors.county = isEs
        ? 'Seleccione su condado en Florida.'
        : 'Please select your Florida county.';
    }
    if (!directForm.message.trim() || directForm.message.trim().length < 5) {
      nextErrors.message = isEs
        ? 'Por favor escriba su mensaje o consulta para Andrés.'
        : 'Please enter a short message or question for Andres.';
    }

    if (Object.keys(nextErrors).length > 0) {
      setDirectErrors(nextErrors);
      return;
    }

    setDirectStatus('loading');

    const safeCounty = directForm.county.trim();
    const trimmedMsg = directForm.message.trim();
    const whatsappUrl = buildLeadWhatsAppUrl({
      phone: directForm.phone.trim(),
      name: directForm.name.trim(),
      productLabel: selectedServiceLabel,
      county: safeCounty,
      language,
    });
    const whatsappLine = whatsappUrl ? `\nWhatsApp: ${whatsappUrl}` : '';

    const templateParams = {
      to_email: DESTINATION_EMAIL,
      to_name: 'Andres H. Bozo',
      from_name: directForm.name.trim(),
      user_email: directForm.email.trim().toLowerCase(),
      user_phone: directForm.phone.trim(),
      zip_code: directForm.zipCode.trim() || 'Not provided',
      florida_region: `${safeCounty} County · Direct Message`,
      birth_year: 'N/A',
      estimated_age: 'Not specified',
      coverage_eligibility: `Direct Message [${safeCounty} County | ${selectedServiceLabel} | ${selectedModeLabel}] - ${trimmedMsg}${whatsappUrl ? ` | WhatsApp: ${whatsappUrl}` : ''}`,
      whatsapp_url: whatsappUrl || '',
      message: `[${safeCounty} County | ${selectedServiceLabel} | ${selectedModeLabel}] ${trimmedMsg}${whatsappLine}`,
      submission_date: new Date().toLocaleString(),
    };

    let emailDeliveryStatus: 'sent' | 'failed' = 'failed';
    try {
      const emailjsModule = await import('@emailjs/browser');
      const emailjs = emailjsModule.default || emailjsModule;
      const emailPromise = emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('EmailJS timeout')), 7500)
      );
      const result = await Promise.race([emailPromise, timeoutPromise]);
      if (result.status === 200) {
        emailDeliveryStatus = 'sent';
      }
    } catch (emailErr) {
      console.warn('Direct EmailJS notification failed; persisting lead to Firestore:', emailErr);
      emailDeliveryStatus = 'failed';
    }

    let persistedLeadId: string | null = null;
    try {
      const { saveLeadToFirestore } = await import('../utils/firebase');
      persistedLeadId = await saveLeadToFirestore({
        name: directForm.name.trim(),
        email: directForm.email.trim().toLowerCase(),
        phone: directForm.phone.trim(),
        zipCode: directForm.zipCode.trim(),
        county: safeCounty,
        region: `${safeCounty} County, Florida`,
        product: selectedService,
        consultationMode: directForm.consultationMode,
        message: trimmedMsg,
        language: isEs ? 'es' : 'en',
        sourceForm: 'direct_contact',
        sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/contact',
        emailDeliveryStatus,
      });
      setSavedLeadId(persistedLeadId);
    } catch (firestoreErr) {
      console.error('Direct form Firestore persistence error:', firestoreErr);
    }

    fetch('/api/contact', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId: persistedLeadId || undefined,
        name: directForm.name.trim(),
        email: directForm.email.trim().toLowerCase(),
        phone: directForm.phone.trim(),
        zipCode: directForm.zipCode.trim() || undefined,
        county: safeCounty,
        product: selectedService,
        consultationMode: directForm.consultationMode,
        emailDeliveryStatus,
        message: trimmedMsg,
      }),
    }).catch((err) => console.warn('Server contact backup ping failed:', err));

    if (persistedLeadId || emailDeliveryStatus === 'sent') {
      trackLeadSubmission({
        formType: 'direct_message',
        product: selectedService,
        county: safeCounty,
        consultationMode: directForm.consultationMode,
        language: isEs ? 'es' : 'en',
      });
      setDirectStatus('success');
    } else {
      setDirectStatus('error');
      setTimeout(() => setDirectStatus('idle'), 6000);
    }
  };

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: title,
    description: description,
    mainEntity: {
      '@type': 'Organization',
      '@id': `${baseUrl}/#organization`,
    },
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: isEs ? 'Inicio' : 'Home',
        item: `${baseUrl}${isEs ? '/es' : '/'}`,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: isEs ? 'Hablar con Andrés' : 'Talk With Andres',
        item: `${baseUrl}${isEs ? '/es/contacto' : '/contact'}`,
      },
    ],
  };

  return (
    <div className="bg-white min-h-screen text-dark-gray font-sans pb-24 md:pb-16">
      <SEOHead
        title={title}
        description={description}
        language={language}
        ogImage="https://www.ahbinsurancesolutions.com/og/andres-bozo-og.jpg"
        ogImageAlt={
          isEs
            ? 'Hable directamente con Andrés H. Bozo - AHB Insurance Solutions'
            : 'Talk Directly With Andres H. Bozo - AHB Insurance Solutions'
        }
        datePublished="2024-01-15"
        dateModified="2026-11-18"
        schema={[contactSchema, breadcrumbSchema]}
      />

      <div className="bg-light-gray border-b border-gray-200 py-2">
        <div className="container mx-auto px-4 md:px-6 text-xs text-gray-600 font-medium flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <a href={isEs ? '/es' : '/'} className="hover:text-primary transition-colors">
              {isEs ? 'Inicio' : 'Home'}
            </a>
            <span>/</span>
            <span className="text-primary font-bold">
              {isEs ? 'Hablar con Andrés Bozo' : 'Talk With Andres Bozo'}
            </span>
          </div>
          <span className="text-gray-700 font-semibold">
            {isEs
              ? 'Andrés H. Bozo · NPN 21228432 · Actualizado: 18 Nov 2026'
              : 'Andres H. Bozo · NPN 21228432 · Updated: Nov 18, 2026'}
          </span>
        </div>
      </div>

      <section className="bg-primary text-white py-8 md:py-10 text-center border-b border-white/10">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-2.5">
            <span className="bg-accent text-primary text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
              {isEs ? 'Atención Directa con Andrés' : 'Direct Broker Access'}
            </span>
            <span className="bg-white/10 text-accent border border-accent/30 text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full">
              NPN: 21228432
            </span>
          </div>
          <h1 className="text-2xl md:text-4xl font-black font-heading mb-2.5">
            {isEs ? 'Hable Directamente con Andrés H. Bozo' : 'Talk Directly With Andres H. Bozo'}
          </h1>
          <p className="text-gray-200 text-xs md:text-base font-medium max-w-2xl mx-auto">
            {isEs
              ? 'Envíe un mensaje directo a Andrés o verifique su elegibilidad en Florida para recibir opciones claras de Medicare, Gastos Finales e IUL sin costo ni presión.'
              : 'Send a direct message to Andres or run a quick 2027 Florida rate check for unbiased Medicare, Final Expense, or IUL guidance with zero broker fees.'}
          </p>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <a
              href={isEs ? '/es/sobre-andres-bozo' : '/about-andres-bozo'}
              onClick={(e) => {
                e.preventDefault();
                const target = isEs ? '/es/sobre-andres-bozo' : '/about-andres-bozo';
                window.history.pushState({}, '', target);
                window.dispatchEvent(new Event('popstate'));
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              className="group inline-flex items-center gap-3 bg-white/10 hover:bg-white/20 border border-white/20 hover:border-accent/60 rounded-2xl p-2.5 pr-4 transition-all shadow-md active:scale-95 cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-accent shrink-0 group-hover:scale-105 transition-transform bg-slate-100">
                <img
                  src="/andresbozoofi-sm.webp"
                  alt={isEs ? 'Andrés H. Bozo, broker independiente de seguros en Florida (NPN 21228432)' : 'Andres H. Bozo, independent licensed Florida insurance broker (NPN 21228432)'}
                  className="w-full h-full object-cover"
                  width="48"
                  height="48"
                  loading="eager"
                  decoding="async"
                />
              </div>
              <div className="text-left">
                <div className="text-sm lg:text-base font-black text-white group-hover:text-accent transition-colors flex items-center gap-1">
                  <span>Andres H. Bozo</span>
                  <span className="text-xs text-accent">➔</span>
                </div>
                <div className="text-xs font-bold text-gray-200">
                  {isEs ? 'Corredor Licenciado Florida · NPN: 21228432' : 'Licensed Florida Broker · NPN: 21228432'}
                </div>
                <div className="text-xs text-amber-300 font-black uppercase tracking-wider">
                  {isEs ? 'Acerca de Andrés Bozo' : 'About Andres Bozo'}
                </div>
              </div>
            </a>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <a
                href="tel:+13522258389"
                className="inline-flex items-center justify-center gap-2 bg-emerald-700 hover:bg-emerald-600 text-white px-4 py-3 rounded-xl font-black text-sm lg:text-base transition-all shadow-md"
              >
                <span>📞</span>
                <span>(352) 225-8389</span>
              </a>
              <a
                href="https://wa.me/13522258389"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 border border-white/25 text-white px-4 py-3 rounded-xl font-black text-sm lg:text-base transition-all shadow-md"
              >
                <span>💬</span>
                <span>{isEs ? 'WhatsApp Directo' : 'WhatsApp Andres'}</span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Topic Selector + Mode Toggle */}
      <section id="contact-form-panel" className="pt-6 pb-4 bg-white scroll-mt-16 lg:scroll-mt-[4.75rem]">
        <div className="container mx-auto px-4 text-center max-w-4xl">
          <h2 className="text-lg md:text-xl font-black text-primary mb-4">
            {isEs ? '1. ¿Sobre qué tema desea hablar con Andrés?' : '1. What would you like to talk with Andres about?'}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5 mb-8">
            {services.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedService(s.id)}
                className={`p-3 rounded-xl text-xs md:text-sm font-bold transition-all border ${
                  selectedService === s.id
                    ? 'bg-primary text-white border-primary shadow-md'
                    : 'bg-light-gray hover:bg-gray-200 border-gray-200 text-dark-gray'
                }`}
              >
                {isEs ? s.labelEs : s.labelEn}
              </button>
            ))}
          </div>

          <div className="inline-flex flex-wrap justify-center gap-2 bg-gray-100 p-1.5 rounded-2xl border border-gray-200">
            <button
              type="button"
              onClick={() => setActiveMode('message')}
              className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-black uppercase tracking-wider transition-all ${
                activeMode === 'message'
                  ? 'bg-accent text-primary shadow-sm'
                  : 'text-gray-700 hover:text-primary'
              }`}
            >
              ✉️ {isEs ? 'Enviar Mensaje a Andrés' : 'Send a Message to Andres'}
            </button>
            <button
              type="button"
              onClick={() => setActiveMode('quote')}
              className={`px-5 py-2.5 rounded-xl text-xs md:text-sm font-black uppercase tracking-wider transition-all ${
                activeMode === 'quote'
                  ? 'bg-accent text-primary shadow-sm'
                  : 'text-gray-700 hover:text-primary'
              }`}
            >
              ⚡ {isEs ? 'Verificar Elegibilidad 2027' : '2027 Eligibility & Rate Check'}
            </button>
          </div>
        </div>
      </section>

      {/* Direct Message Form OR 3-Step Quote Calculator */}
      <section className="bg-white py-4 md:py-6">
        <div className="container mx-auto px-4 md:px-6 max-w-3xl">
          {activeMode === 'message' ? (
            <div className="bg-primary text-white rounded-3xl p-6 md:p-10 shadow-2xl border border-white/10">
              {directStatus === 'success' ? (
                <div className="bg-white text-dark-gray rounded-2xl p-8 text-center space-y-5">
                  <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto">
                    <svg className="w-10 h-10 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-black text-primary">
                    {isEs ? '¡Solicitud Registrada para Andrés H. Bozo!' : 'Request Saved for Andres H. Bozo!'}
                  </h3>
                  <p className="text-sm text-gray-600 max-w-md mx-auto">
                    {isEs
                      ? `Gracias ${directForm.name}. Su consulta de ${selectedServiceLabel} (${directForm.county} County · ${selectedModeLabel}) quedó registrada y Andrés le responderá a la brevedad.`
                      : `Thank you ${directForm.name}. Your ${selectedServiceLabel} inquiry (${directForm.county} County · ${selectedModeLabel}) has been recorded and Andres will respond shortly.`}
                  </p>
                  {savedLeadId && (
                    <p className="text-xs font-bold text-emerald-700">Ref: {savedLeadId}</p>
                  )}
                  <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                    <a
                      href="tel:+13522258389"
                      className="bg-primary text-white px-6 py-3 rounded-xl font-black text-xs uppercase tracking-widest hover:bg-secondary transition-colors"
                    >
                      📞 {isEs ? 'Llamar a Andrés Ahora' : 'Call Andres Now'}
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setDirectForm({
                          name: '',
                          phone: '',
                          email: '',
                          zipCode: '',
                          county: '',
                          consultationMode: 'phone',
                          message: '',
                          fax_number: '',
                        });
                        setSavedLeadId(null);
                        setCountyNotice(null);
                        setDirectStatus('idle');
                      }}
                      className="bg-gray-100 text-gray-700 px-6 py-3 rounded-xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 transition-colors"
                    >
                      {isEs ? 'Enviar Otro Mensaje' : 'Send Another Message'}
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  <div className="text-center mb-6">
                    <span className="inline-block bg-accent/20 text-accent text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full border border-accent/30 mb-2">
                      {selectedServiceLabel}
                    </span>
                    <h3 className="text-xl md:text-2xl font-black text-white">
                      {isEs ? 'Escriba su Mensaje Directo para Andrés' : 'Write Your Direct Message to Andres'}
                    </h3>
                    <p className="text-sm lg:text-base text-gray-200 mt-1">
                      {isEs
                        ? 'Su solicitud queda registrada de forma segura y llega directamente a andreshbozo@ahbinsurancesolutions.com.'
                        : 'Your request is securely saved and routed directly to andreshbozo@ahbinsurancesolutions.com — zero call centers.'}
                    </p>
                  </div>

                  <form onSubmit={handleDirectSubmit} className="bg-white text-dark-gray rounded-2xl p-6 md:p-8 lg:p-10 space-y-5">
                    <div className="hidden" aria-hidden="true">
                      <input
                        type="text"
                        name="fax_number"
                        tabIndex={-1}
                        autoComplete="off"
                        value={directForm.fax_number}
                        onChange={handleDirectChange}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="direct-name" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {content.contactForm.steps[3].inputs.name} *
                        </label>
                        <input
                          id="direct-name"
                          name="name"
                          type="text"
                          autoComplete="name"
                          value={directForm.name}
                          onChange={handleDirectChange}
                          placeholder={isEs ? 'Ej. María González' : 'e.g. Maria Gonzalez'}
                          className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 text-base lg:text-lg font-bold ${
                            directErrors.name ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-accent bg-gray-50'
                          }`}
                        />
                        {directErrors.name && <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{directErrors.name}</p>}
                      </div>

                      <div>
                        <label htmlFor="direct-phone" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {content.contactForm.steps[3].inputs.phone} *
                        </label>
                        <input
                          id="direct-phone"
                          name="phone"
                          type="tel"
                          autoComplete="tel"
                          value={directForm.phone}
                          onChange={handleDirectChange}
                          placeholder="(352) 225-8389"
                          className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 text-base lg:text-lg font-bold ${
                            directErrors.phone ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-accent bg-gray-50'
                          }`}
                        />
                        {directErrors.phone && <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{directErrors.phone}</p>}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="direct-email" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {content.contactForm.steps[3].inputs.email} *
                        </label>
                        <input
                          id="direct-email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          value={directForm.email}
                          onChange={handleDirectChange}
                          placeholder="ejemplo@email.com"
                          className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 text-base lg:text-lg font-bold ${
                            directErrors.email ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-accent bg-gray-50'
                          }`}
                        />
                        {directErrors.email && <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{directErrors.email}</p>}
                      </div>

                      <div>
                        <label htmlFor="direct-zip" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {isEs ? 'Código Postal en Florida (Opcional)' : 'Florida ZIP Code (Optional)'}
                        </label>
                        <input
                          id="direct-zip"
                          name="zipCode"
                          type="text"
                          inputMode="numeric"
                          maxLength={5}
                          autoComplete="postal-code"
                          value={directForm.zipCode}
                          onChange={handleDirectChange}
                          placeholder={isEs ? 'Ej. 32607, 34471' : 'e.g. 32607, 34471'}
                          className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 bg-gray-50 outline-none text-base lg:text-lg font-bold"
                        />
                      </div>
                    </div>

                    {/* County + Consultation Modality */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label htmlFor="direct-county" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {isEs ? 'Condado en Florida' : 'Florida County'} *
                        </label>
                        <select
                          id="direct-county"
                          name="county"
                          value={directForm.county}
                          onChange={handleDirectChange}
                          className={`w-full px-3.5 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 text-base lg:text-lg font-bold ${
                            directErrors.county ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-accent bg-gray-50'
                          }`}
                        >
                          <option value="">
                            {isEs ? '-- Seleccione su condado --' : '-- Select your county --'}
                          </option>
                          <optgroup label={isEs ? 'Citas Presenciales Programadas y Remoto' : 'Scheduled In-Person & Remote'}>
                            <option value="Alachua">Alachua County (Gainesville)</option>
                            <option value="Marion">Marion County (Ocala)</option>
                            <option value="Lake">Lake County (Leesburg / Clermont)</option>
                            <option value="Putnam">Putnam County (Palatka)</option>
                          </optgroup>
                          <optgroup label={isEs ? 'Otros Condados de Florida (Remoto)' : 'All Other Florida Counties (Remote)'}>
                            {FLORIDA_COUNTIES.filter((c) => !isLocalInPersonCounty(c)).map((c) => (
                              <option key={c} value={c}>
                                {c} County
                              </option>
                            ))}
                          </optgroup>
                        </select>
                        {directErrors.county && (
                          <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{directErrors.county}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="direct-mode" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                          {isEs ? 'Modalidad de Consulta' : 'Preferred Consultation Mode'} *
                        </label>
                        <select
                          id="direct-mode"
                          name="consultationMode"
                          value={directForm.consultationMode}
                          onChange={handleDirectChange}
                          className="w-full px-3.5 py-3.5 rounded-xl border-2 border-gray-200 focus:border-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 bg-gray-50 outline-none text-base lg:text-lg font-bold"
                        >
                          {CONSULTATION_MODE_OPTIONS.map((m) => (
                            <option
                              key={m.id}
                              value={m.id}
                              disabled={m.id === 'in_person_scheduled' && !canScheduleInPerson}
                            >
                              {isEs ? m.labelEs : m.labelEn}
                              {m.id === 'in_person_scheduled'
                                ? isEs
                                  ? ' (Alachua/Marion/Lake/Putnam)'
                                  : ' (Alachua/Marion/Lake/Putnam)'
                                : ''}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>

                    {countyNotice && (
                      <p className="text-xs lg:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-3 font-semibold">
                        {countyNotice}
                      </p>
                    )}

                    <div>
                      <label htmlFor="direct-message" className="block text-sm lg:text-base font-black text-primary uppercase tracking-wide mb-1.5">
                        {isEs ? 'Su Mensaje para Andrés H. Bozo *' : 'Your Message for Andres H. Bozo *'}
                      </label>
                      <textarea
                        id="direct-message"
                        name="message"
                        rows={4}
                        maxLength={2000}
                        value={directForm.message}
                        onChange={handleDirectChange}
                        placeholder={
                          isEs
                            ? 'Escriba su pregunta sobre Medicare, Gastos Finales, IUL o Anualidades, su edad aproximada y el mejor horario para contactarle...'
                            : 'Write your question about Medicare, Final Expense, IUL, or Annuities, your approximate age, and the best time for Andres to reach out...'
                        }
                        className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 text-base font-medium text-gray-900 resize-y ${
                          directErrors.message ? 'border-red-500 bg-red-50' : 'border-gray-200 focus:border-accent bg-gray-50'
                        }`}
                      />
                      {directErrors.message && (
                        <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{directErrors.message}</p>
                      )}
                    </div>

                    {directStatus === 'error' && (
                      <div
                        role="alert"
                        className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold text-center"
                      >
                        {content.contactForm.errorMessage}
                      </div>
                    )}

                    <p className="text-xs lg:text-sm text-gray-700 leading-relaxed bg-gray-50 p-3.5 rounded-xl border border-gray-200">
                      {content.contactForm.steps[3].legalText}
                    </p>

                    <button
                      type="submit"
                      disabled={directStatus === 'loading'}
                      className="w-full bg-accent text-primary text-base md:text-lg lg:text-xl font-black py-4 rounded-xl shadow-lg hover:bg-[#FFB81C] transition-all uppercase tracking-widest active:scale-95 disabled:opacity-50"
                    >
                      {directStatus === 'loading'
                        ? isEs
                          ? 'Enviando Solicitud...'
                          : 'Sending Request...'
                        : isEs
                        ? 'Solicitar Asesoría con Andrés ➔'
                        : 'Send & Request Consultation ➔'}
                    </button>
                  </form>
                </>
              )}
            </div>
          ) : (
            <ContactForm
              content={content.contactForm}
              language={language}
              selectedService={selectedServiceLabel}
              prefillMessage={directForm.message || null}
              sectionId="contact-wizard-section"
            />
          )}
        </div>
      </section>

      {/* Gainesville Office & Consultation Standards */}
      <section className="bg-light-gray border-t border-gray-200 py-10 mt-6">
        <div className="container mx-auto px-4 md:px-6 max-w-4xl space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-700">
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
              <h3 className="font-black text-primary uppercase tracking-wider text-xs lg:text-sm mb-2">
                {isEs
                  ? 'Dirección Postal / Administrativa — Gainesville, FL'
                  : 'Mailing & Administrative Address — Gainesville, FL'}
              </h3>
              <p className="text-xs lg:text-sm leading-relaxed">
                5500 SW Archer Road, Ste H103
                <br />
                Gainesville, FL 32607
                <br />
                {isEs
                  ? 'Sin atención presencial al público. Citas locales programadas en Alachua, Marion, Lake y Putnam, y asesoría remota en todo Florida.'
                  : 'No public walk-in reception. By-appointment local visits in Alachua, Marion, Lake & Putnam counties & statewide video/phone consultations.'}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
              <h3 className="font-black text-primary uppercase tracking-wider text-xs lg:text-sm mb-2">
                {isEs ? 'Licencia y Transparencia' : 'Licensing & Transparency'}
              </h3>
              <p className="text-xs lg:text-sm leading-relaxed">
                {isEs
                  ? 'Andrés H. Bozo es un corredor independiente licenciado por el Departamento de Servicios Financieros de Florida (NPN 21228432). Sin honorarios de corretaje.'
                  : 'Andres H. Bozo is an independent broker licensed by the Florida Department of Financial Services (NPN 21228432). Zero broker consultation fees.'}
              </p>
            </div>
            <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-xs">
              <h3 className="font-black text-primary uppercase tracking-wider text-xs lg:text-sm mb-2">
                {isEs ? 'Horario de Respuesta Directa' : 'Direct Response Hours'}
              </h3>
              <p className="text-xs lg:text-sm leading-relaxed">
                {isEs
                  ? 'Lunes a Sábado de 8:00 AM a 8:00 PM EST. Llame al (352) 225-8389 o escriba directamente a andreshbozo@ahbinsurancesolutions.com.'
                  : 'Monday through Saturday, 8:00 AM – 8:00 PM EST. Call (352) 225-8389 or email andreshbozo@ahbinsurancesolutions.com directly.'}
              </p>
            </div>
          </div>

          <div className="bg-white p-6 md:p-8 rounded-2xl border border-gray-200 shadow-xs space-y-4 text-sm text-gray-700 leading-relaxed">
            <h2 className="text-xl font-black font-heading text-primary">
              {isEs
                ? '¿Cómo Funciona su Consulta Gratuita y Qué Tener a la Mano?'
                : 'How Your Free Florida Consultation Works & What to Prepare'}
            </h2>
            <p>
              {isEs
                ? 'Ya sea que compare planes de Medicare 2026–2027, evalúe pólizas de Gastos Finales ($5,000 a $35,000) o revise ilustraciones de Vida Universal Indexada (IUL) y anualidades fijas, cada análisis se prepara de forma individual según su condado en Florida (Alachua, Marion, Lake, Putnam, Miami-Dade, Broward, Palm Beach, Orange, Hillsborough, Duval y los 67 condados).'
                : 'Whether you are comparing 2026–2027 Medicare plans, evaluating Final Expense whole life policies ($5,000–$35,000), or reviewing Indexed Universal Life (IUL) and fixed annuity illustrations, every consultation is tailored to your Florida county, budget, and health profile.'}
            </p>
            <ul className="list-disc pl-5 space-y-2 text-xs md:text-sm">
              <li>
                <strong>{isEs ? 'Medicare y Parte D:' : 'Medicare & Part D Comparisons:'}</strong>{' '}
                {isEs
                  ? 'Tenga a la mano su código postal, lista de medicamentos actuales y médicos u hospitales preferidos (por ejemplo UF Health, AdventHealth, HCA Florida, Baptist Health o Moffitt) para verificar formularios bajo el tope de Parte D ($2,100 en 2026; $2,400 en 2027) y opciones Medigap Plan G o N.'
                  : 'Keep your ZIP code, prescription list, and preferred physicians or hospital systems handy so we can check formulary tiers under the $2,100 (2026) and $2,400 (2027) Part D caps alongside Medigap Plan G and Plan N rates.'}
              </li>
              <li>
                <strong>{isEs ? 'Gastos Finales e IUL:' : 'Final Expense & IUL Reviews:'}</strong>{' '}
                {isEs
                  ? 'Indique su edad aproximada y monto de protección deseado; explicamos claramente requisitos de suscripción, cargos de póliza aplicables y opciones de emisión simplificada o garantizada antes de enviar cualquier solicitud.'
                  : 'Share your approximate age and coverage target so we can explain carrier underwriting, simplified-issue availability, and all applicable policy charges before any application is started.'}
              </li>
              <li>
                <strong>{isEs ? 'Privacidad y Cero Costos:' : 'Strict Privacy & Zero Service Fees:'}</strong>{' '}
                {isEs
                  ? 'Nunca vendemos ni compartimos sus datos con terceros. Aviso CMS: No ofrecemos todos los planes disponibles en su área; visite Medicare.gov o llame al 1-800-MEDICARE para consultar todas las opciones.'
                  : 'We never sell or share your personal details with third-party lead lists. CMS Notice: We do not offer every plan available in your area; please contact Medicare.gov or 1-800-MEDICARE to obtain information on all of your options.'}
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
