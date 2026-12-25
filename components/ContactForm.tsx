import React, { useState, useCallback, useEffect, useRef } from 'react';
import type { TranslationContent, Language } from '../types';
import {
  validateFloridaZip,
  validateBirthYear,
  ZipValidationResult,
  FLORIDA_COUNTIES,
  PRODUCT_OPTIONS,
  CONSULTATION_MODE_OPTIONS,
  ProductInterest,
  ConsultationMode,
  isLocalInPersonCounty,
  normalizeProductInterest,
} from '../utils/floridaZipValidator';
import { trackLeadSubmission } from '../utils/analytics';
import { clearDraft, readDraft, writeDraft } from '../utils/draftStorage';
import { buildLeadWhatsAppUrl } from '../utils/whatsapp';

const CONTACT_DRAFT_KEY = 'ahb_draft_contact_form_v1';

interface ContactFormDraft {
  currentStep: 1 | 3;
  formData: Omit<FormData, 'fax_number'>;
}

interface ContactFormProps {
  content: TranslationContent['contactForm'];
  language?: Language;
  selectedService?: string | null;
  prefillMessage?: string | null;
  prefillKey?: number;
  sectionId?: string;
  onOpenLegalModal?: (tab: 'terms' | 'privacy') => void;
}

type Step = 1 | 2 | 3;

interface FormData {
  zipCode: string;
  county: string;
  birthYear: string;
  product: ProductInterest;
  consultationMode: ConsultationMode;
  name: string;
  email: string;
  phone: string;
  message: string;
  fax_number: string; // Honeypot para spam
}

type FormErrors = {
  zipCode?: string;
  county?: string;
  birthYear?: string;
  name?: string;
  email?: string;
  phone?: string;
};

// --- CONFIGURACIÓN DE ENVÍO AHB INSURANCE ---
const SERVICE_ID = 'service_42y9pla';
const TEMPLATE_ID = 'template_yv3sr56';
const PUBLIC_KEY = 'QIDX04EOLTHErRZ7l';
const DESTINATION_EMAIL = 'andreshbozo@ahbinsurancesolutions.com';

const POPULAR_FL_CITIES = [
  { name: 'Gainesville', zip: '32607' },
  { name: 'Ocala', zip: '34471' },
  { name: 'Clermont', zip: '34711' },
  { name: 'Palatka', zip: '32177' },
  { name: 'Miami', zip: '33101' },
  { name: 'Orlando', zip: '32801' },
  { name: 'Tampa', zip: '33601' },
];

export const ContactForm: React.FC<ContactFormProps> = ({
  content,
  language,
  selectedService,
  prefillMessage,
  prefillKey,
  sectionId = 'contact',
  onOpenLegalModal,
}) => {
  const sectionRef = useRef<HTMLElement>(null);
  const isSpanish =
    language === 'es' ||
    content.backButton === 'Atrás' ||
    content.stepLabel === 'Paso' ||
    content.mainTitle.includes('Elegibilidad');

  const [currentStep, setCurrentStep] = useState<Step>(1);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [savedLeadId, setSavedLeadId] = useState<string | null>(null);
  const [countyNotice, setCountyNotice] = useState<string | null>(null);

  const [formData, setFormData] = useState<FormData>(() => ({
    zipCode: '',
    county: '',
    birthYear: '',
    product: normalizeProductInterest(selectedService),
    consultationMode: 'phone',
    name: '',
    email: '',
    phone: '',
    message: '',
    fax_number: '',
  }));

  const [errors, setErrors] = useState<FormErrors>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [isShaking, setIsShaking] = useState(false);

  const [draftRestored, setDraftRestored] = useState(false);
  const [hasSavedDraft, setHasSavedDraft] = useState(false);
  const didHydrateRef = useRef(false);

  const [zipValidation, setZipValidation] = useState<ZipValidationResult>(() =>
    validateFloridaZip('', isSpanish)
  );
  const [yearValidation, setYearValidation] = useState(() => validateBirthYear('', isSpanish));

  useEffect(() => {
    const saved = readDraft<Partial<ContactFormDraft>>(CONTACT_DRAFT_KEY);
    if (saved && saved.formData && typeof saved.formData === 'object') {
      const f = saved.formData;
      const hasContent = Boolean(
        (f.zipCode && f.zipCode.trim()) ||
          (f.county && f.county.trim()) ||
          (f.birthYear && f.birthYear.trim()) ||
          (f.name && f.name.trim()) ||
          (f.email && f.email.trim()) ||
          (f.phone && f.phone.trim()) ||
          (f.message && f.message.trim())
      );

      if (hasContent) {
        setFormData((prev) => ({
          ...prev,
          zipCode: typeof f.zipCode === 'string' ? f.zipCode.replace(/\D/g, '').slice(0, 5) : prev.zipCode,
          county: typeof f.county === 'string' ? f.county : prev.county,
          birthYear: typeof f.birthYear === 'string' ? f.birthYear.replace(/\D/g, '').slice(0, 4) : prev.birthYear,
          product: selectedService
            ? normalizeProductInterest(selectedService)
            : f.product
            ? normalizeProductInterest(f.product)
            : prev.product,
          consultationMode:
            f.consultationMode === 'phone' ||
            f.consultationMode === 'video' ||
            f.consultationMode === 'in_person_scheduled'
              ? f.consultationMode
              : prev.consultationMode,
          name: typeof f.name === 'string' ? f.name : prev.name,
          email: typeof f.email === 'string' ? f.email : prev.email,
          phone: typeof f.phone === 'string' ? f.phone : prev.phone,
          message: prefillMessage
            ? prefillMessage
            : typeof f.message === 'string'
            ? f.message
            : prev.message,
          fax_number: '',
        }));
        if (saved.currentStep === 3) {
          setCurrentStep(3);
        }
        setDraftRestored(true);
        setHasSavedDraft(true);
      }
    }
    didHydrateRef.current = true;
    // Only hydrate once on initial mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedService || prefillMessage) {
      setFormData((prev) => ({
        ...prev,
        product: selectedService ? normalizeProductInterest(selectedService) : prev.product,
        message: prefillMessage ? prefillMessage : prev.message,
      }));
      if (prefillKey) {
        setStatus('idle');
      }
    }
  }, [selectedService, prefillMessage, prefillKey]);

  useEffect(() => {
    if (!didHydrateRef.current || status === 'success') return;
    const hasContent = Boolean(
      formData.zipCode.trim() ||
        formData.county.trim() ||
        formData.birthYear.trim() ||
        formData.name.trim() ||
        formData.email.trim() ||
        formData.phone.trim() ||
        formData.message.trim()
    );
    if (!hasContent) return;

    const timer = window.setTimeout(() => {
      const safeData: Omit<FormData, 'fax_number'> = {
        zipCode: formData.zipCode,
        county: formData.county,
        birthYear: formData.birthYear,
        product: formData.product,
        consultationMode: formData.consultationMode,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        message: formData.message,
      };
      const safeStep: 1 | 3 = currentStep === 3 ? 3 : 1;
      const ok = writeDraft<ContactFormDraft>(CONTACT_DRAFT_KEY, {
        currentStep: safeStep,
        formData: safeData,
      });
      if (ok) setHasSavedDraft(true);
    }, 250);

    return () => window.clearTimeout(timer);
  }, [formData, currentStep, status]);

  useEffect(() => {
    setZipValidation(validateFloridaZip(formData.zipCode, isSpanish));
    setYearValidation(validateBirthYear(formData.birthYear, isSpanish));
  }, [isSpanish, formData.zipCode, formData.birthYear]);

  const validateField = useCallback(
    (name: string, value: string) => {
      let error = '';
      if (name === 'zipCode') {
        const result = validateFloridaZip(value, isSpanish);
        if (!value.trim()) {
          error = isSpanish ? 'El código postal es obligatorio' : 'ZIP code is required';
        } else if (!result.isValid) {
          error = result.feedbackMessage;
        }
      } else if (name === 'county') {
        if (!value.trim()) {
          error = isSpanish ? 'Seleccione su condado en Florida' : 'Please select your Florida county';
        }
      } else if (name === 'birthYear') {
        const result = validateBirthYear(value, isSpanish);
        if (!value.trim()) {
          error = isSpanish ? 'El año de nacimiento es obligatorio' : 'Birth year is required';
        } else if (!result.isValid) {
          error = result.feedbackMessage;
        }
      } else if (name === 'name') {
        if (!value.trim()) error = content.errors.nameRequired;
        else if (value.trim().length < 3) error = content.errors.nameLength;
      } else if (name === 'email') {
        if (!value.trim()) error = content.errors.emailRequired;
        else {
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) error = content.errors.emailInvalid;
        }
      } else if (name === 'phone') {
        const cleanPhone = value.replace(/\D/g, '');
        if (!value.trim()) error = content.errors.phoneInvalid;
        else if (cleanPhone.length < 10) error = content.errors.phoneInvalid;
      }
      return error;
    },
    [content.errors, isSpanish]
  );

  const applyCountyChange = (nextCounty: string) => {
    setCountyNotice(null);
    setFormData((prev) => {
      let nextMode = prev.consultationMode;
      if (nextMode === 'in_person_scheduled' && nextCounty && !isLocalInPersonCounty(nextCounty)) {
        nextMode = 'phone';
        setCountyNotice(
          isSpanish
            ? `En el condado de ${nextCounty} la atención es remota (teléfono o videollamada). Las citas presenciales cubren Alachua, Marion, Lake y Putnam.`
            : `In ${nextCounty} County consultations are remote by phone or video. Scheduled in-person visits cover Alachua, Marion, Lake, and Putnam counties.`
        );
      }
      return {
        ...prev,
        county: nextCounty,
        consultationMode: nextMode,
      };
    });
    if (touched.county) {
      setErrors((prev) => ({
        ...prev,
        county: nextCounty ? undefined : isSpanish ? 'Seleccione su condado en Florida' : 'Please select your Florida county',
      }));
    }
  };

  const handleZipChange = (val: string) => {
    const cleanVal = val.replace(/\D/g, '').slice(0, 5);
    const result = validateFloridaZip(cleanVal, isSpanish);
    setZipValidation(result);

    setFormData((prev) => {
      const nextCounty = result.suggestedCounty || prev.county;
      let nextMode = prev.consultationMode;
      if (nextMode === 'in_person_scheduled' && nextCounty && !isLocalInPersonCounty(nextCounty)) {
        nextMode = 'phone';
      }
      return {
        ...prev,
        zipCode: cleanVal,
        county: nextCounty,
        consultationMode: nextMode,
      };
    });

    if (touched.zipCode) {
      setErrors((prev) => ({
        ...prev,
        zipCode: result.isValid ? undefined : result.feedbackMessage,
      }));
    }
  };

  const handleBirthYearChange = (val: string) => {
    const cleanVal = val.replace(/\D/g, '').slice(0, 4);
    setFormData((prev) => ({ ...prev, birthYear: cleanVal }));
    const result = validateBirthYear(cleanVal, isSpanish);
    setYearValidation(result);
    if (touched.birthYear) {
      setErrors((prev) => ({
        ...prev,
        birthYear: result.isValid ? undefined : result.feedbackMessage,
      }));
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'zipCode') {
      handleZipChange(value);
      return;
    }
    if (name === 'birthYear') {
      handleBirthYearChange(value);
      return;
    }
    if (name === 'county') {
      applyCountyChange(value);
      return;
    }
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name]) {
      const fieldError = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: fieldError || undefined }));
    }
  };

  const handleInputBlur = (
    e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setTouched((prev) => ({ ...prev, [name]: true }));
    const fieldError = validateField(name, value);
    setErrors((prev) => ({ ...prev, [name]: fieldError || undefined }));
  };

  const selectQuickCity = (zip: string) => {
    setTouched((prev) => ({ ...prev, zipCode: true }));
    handleZipChange(zip);
  };

  const validateStep = (step: Step) => {
    const newErrors: FormErrors = {};
    let isValid = true;
    if (step === 1) {
      setTouched((prev) => ({ ...prev, zipCode: true, county: true, birthYear: true }));
      const zipResult = validateFloridaZip(formData.zipCode, isSpanish);
      const yearResult = validateBirthYear(formData.birthYear, isSpanish);

      if (!zipResult.isValid) {
        newErrors.zipCode = zipResult.feedbackMessage;
        isValid = false;
      }
      if (!formData.county.trim()) {
        newErrors.county = isSpanish
          ? 'Seleccione su condado en Florida'
          : 'Please select your Florida county';
        isValid = false;
      }
      if (!yearResult.isValid) {
        newErrors.birthYear = yearResult.feedbackMessage;
        isValid = false;
      }
    }
    setErrors(newErrors);
    return isValid;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      if (currentStep === 1) {
        setCurrentStep(2);
        setTimeout(() => setCurrentStep(3), 1400);
      } else {
        setCurrentStep((prev) => (prev + 1) as Step);
      }
    } else {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
    }
  };

  const resetForm = () => {
    setFormData({
      zipCode: '',
      county: '',
      birthYear: '',
      product: normalizeProductInterest(selectedService),
      consultationMode: 'phone',
      name: '',
      email: '',
      phone: '',
      message: '',
      fax_number: '',
    });
    setSavedLeadId(null);
    setCountyNotice(null);
    setCurrentStep(1);
    setStatus('idle');
    setTouched({});
    setErrors({});
    setDraftRestored(false);
    setHasSavedDraft(false);
    clearDraft(CONTACT_DRAFT_KEY);
    setZipValidation(validateFloridaZip('', isSpanish));
    setYearValidation(validateBirthYear('', isSpanish));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep === 1) {
      nextStep();
    } else if (currentStep === 3) {
      handleSubmit(e);
    }
  };

  const selectedProductObj = PRODUCT_OPTIONS.find((p) => p.id === formData.product);
  const selectedProductLabel = selectedProductObj
    ? isSpanish
      ? selectedProductObj.labelEs
      : selectedProductObj.labelEn
    : formData.product;

  const selectedModeObj = CONSULTATION_MODE_OPTIONS.find((m) => m.id === formData.consultationMode);
  const selectedModeLabel = selectedModeObj
    ? isSpanish
      ? selectedModeObj.labelEs
      : selectedModeObj.labelEn
    : formData.consultationMode;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.fax_number !== '') return;

    const newErrors: FormErrors = {};
    let isValid = true;
    (['name', 'email', 'phone', 'county'] as const).forEach((f) => {
      const err = validateField(f, String(formData[f]));
      if (err) {
        newErrors[f] = err;
        isValid = false;
      }
    });

    if (!isValid) {
      setTouched((prev) => ({ ...prev, name: true, email: true, phone: true, county: true }));
      setErrors(newErrors);
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 400);
      return;
    }

    setStatus('loading');

    const safeCounty = formData.county.trim() || zipValidation.suggestedCounty || 'Alachua';
    const eligibilitySummary = [
      `County: ${safeCounty}`,
      `Product: ${selectedProductLabel}`,
      `Mode: ${selectedModeLabel}`,
      yearValidation.eligibilityText || 'Standard Florida Quote',
      formData.message.trim() ? `Message: ${formData.message.trim()}` : '',
    ]
      .filter(Boolean)
      .join(' | ');

    const whatsappUrl = buildLeadWhatsAppUrl({
      phone: formData.phone.trim(),
      name: formData.name.trim(),
      productLabel: selectedProductLabel,
      county: safeCounty,
      language: isSpanish ? 'es' : 'en',
    });
    const whatsappLine = whatsappUrl
      ? `\nWhatsApp: ${whatsappUrl}`
      : '';

    const templateParams = {
      to_email: DESTINATION_EMAIL,
      to_name: 'Andres H. Bozo',
      from_name: formData.name.trim(),
      user_email: formData.email.trim().toLowerCase(),
      user_phone: formData.phone.trim(),
      zip_code: formData.zipCode,
      florida_region: `${safeCounty} County · ${zipValidation.region || 'Florida'}`,
      birth_year: formData.birthYear,
      estimated_age: yearValidation.age ? `~${yearValidation.age} years old` : 'Not specified',
      coverage_eligibility: `${eligibilitySummary}${whatsappUrl ? ` | WhatsApp: ${whatsappUrl}` : ''}`,
      whatsapp_url: whatsappUrl || '',
      message:
        `[${safeCounty} County | ${selectedProductLabel} | ${selectedModeLabel}] ` +
        (formData.message.trim() || 'Quote request') +
        whatsappLine,
      submission_date: new Date().toLocaleString(),
    };

    let emailDeliveryStatus: 'sent' | 'failed' = 'failed';
    try {
      const emailjsModule = await import('@emailjs/browser');
      const emailjs = emailjsModule.default || emailjsModule;
      const emailPromise = emailjs.send(SERVICE_ID, TEMPLATE_ID, templateParams, PUBLIC_KEY);
      const timeoutPromise = new Promise<never>((_, reject) =>
        setTimeout(() => reject(new Error('EmailJS request timed out')), 7500)
      );
      const result = await Promise.race([emailPromise, timeoutPromise]);
      if (result.status === 200) {
        emailDeliveryStatus = 'sent';
      }
    } catch (emailErr) {
      console.warn('EmailJS notification failed; persisting lead to Firestore:', emailErr);
      emailDeliveryStatus = 'failed';
    }

    let persistedLeadId: string | null = null;
    try {
      const { saveLeadToFirestore } = await import('../utils/firebase');
      persistedLeadId = await saveLeadToFirestore({
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        zipCode: formData.zipCode,
        county: safeCounty,
        birthYear: formData.birthYear,
        region: zipValidation.region || `${safeCounty} County, Florida`,
        product: formData.product,
        consultationMode: formData.consultationMode,
        message: formData.message.trim(),
        language: isSpanish ? 'es' : 'en',
        sourceForm: 'eligibility_wizard',
        sourcePath: typeof window !== 'undefined' ? window.location.pathname : '/',
        emailDeliveryStatus,
      });
      setSavedLeadId(persistedLeadId);
    } catch (firestoreErr) {
      console.error('Firestore persistence error:', firestoreErr);
    }

    // Secondary server validation/logging
    fetch('/api/contact', {
      method: 'POST',
      keepalive: true,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        leadId: persistedLeadId || undefined,
        name: formData.name.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        zipCode: formData.zipCode,
        county: safeCounty,
        birthYear: formData.birthYear,
        product: formData.product,
        consultationMode: formData.consultationMode,
        emailDeliveryStatus,
        region: zipValidation.region || 'Florida Resident',
        message: formData.message.trim() || undefined,
      }),
    }).catch((err) => console.warn('Server contact backup ping failed:', err));

    if (persistedLeadId || emailDeliveryStatus === 'sent') {
      clearDraft(CONTACT_DRAFT_KEY);
      setDraftRestored(false);
      setHasSavedDraft(false);
      trackLeadSubmission({
        formType: 'quote_wizard',
        product: formData.product,
        county: safeCounty,
        consultationMode: formData.consultationMode,
        language: isSpanish ? 'es' : 'en',
      });
      setStatus('success');
      if (sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    } else {
      setStatus('error');
      setTimeout(() => setStatus('idle'), 6000);
    }
  };

  if (status === 'success') {
    return (
      <section id={sectionId} ref={sectionRef} className="py-12 md:py-20 bg-primary text-white scroll-mt-16 lg:scroll-mt-[4.75rem]">
        <div className="container mx-auto px-6">
          <div className="max-w-2xl mx-auto bg-white text-dark-gray p-8 md:p-12 rounded-[2.5rem] shadow-2xl text-center animate-fade-in-up">
            <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8 shadow-inner">
              <svg className="w-12 h-12 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h3 className="text-2xl md:text-3xl font-black text-primary mb-3">{content.successMessage}</h3>

            <div className="inline-flex flex-wrap justify-center gap-2 bg-primary/5 border border-primary/15 rounded-xl px-4 py-3 mb-6 text-xs lg:text-sm font-bold text-primary">
              <span>📍 {formData.county} {isSpanish ? 'County' : 'County'} ({formData.zipCode})</span>
              <span>•</span>
              <span>🛡️ {selectedProductLabel}</span>
              <span>•</span>
              <span>🗓️ {selectedModeLabel}</span>
              {savedLeadId && (
                <>
                  <span>•</span>
                  <span className="text-emerald-700">Ref: {savedLeadId.slice(0, 18)}</span>
                </>
              )}
            </div>

            <p className="text-gray-600 font-bold uppercase tracking-widest text-xs lg:text-sm mb-8">{content.licenseInfo}</p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <a
                href="tel:+13522258389"
                className="w-full sm:w-auto bg-primary text-white px-8 py-3.5 rounded-xl font-black uppercase tracking-widest text-xs md:text-sm hover:bg-opacity-90 transition-all shadow-md flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"
                  />
                </svg>
                {isSpanish ? 'Llamar al Broker Ahora' : 'Call Broker Directly'}
              </a>
              <button
                onClick={resetForm}
                className="w-full sm:w-auto bg-gray-100 text-gray-700 px-6 py-3.5 rounded-xl font-bold uppercase tracking-widest text-xs hover:bg-gray-200 transition-all active:scale-95"
              >
                {content.backButton}
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  const canScheduleInPerson = !formData.county || isLocalInPersonCounty(formData.county);

  return (
    <section id={sectionId} ref={sectionRef} className="py-8 md:py-12 bg-primary text-white scroll-mt-16 lg:scroll-mt-[4.75rem]">
      <div className="container mx-auto px-4 md:px-6">
        <div className="text-center mb-6 md:mb-8">
          <h2 className="text-2xl md:text-4xl font-black font-heading mb-3 leading-tight tracking-tight px-2">
            {content.mainTitle}
          </h2>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs md:text-sm lg:text-base font-black uppercase tracking-widest text-primary bg-accent px-4 py-1.5 rounded-full shadow-md">
              NPN: 21228432
            </span>
            <span className="text-xs lg:text-sm font-bold text-gray-200 bg-white/10 px-3 py-1.5 rounded-full border border-white/10">
              {content.licenseInfo}
            </span>
            <span className="text-xs lg:text-sm font-bold text-emerald-300 bg-emerald-950/60 px-3 py-1.5 rounded-full border border-emerald-400/30 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              {isSpanish ? 'Licenciado Exclusivo en Florida' : 'Florida Licensed Broker'}
            </span>
          </div>
        </div>

        <div
          className={`max-w-4xl mx-auto bg-white text-dark-gray rounded-2xl md:rounded-[2rem] shadow-2xl overflow-hidden relative transition-all duration-300 contain-form-card ${
            isShaking ? 'animate-shake' : ''
          }`}
        >
          {status === 'loading' && (
            <div className="absolute inset-0 bg-white/95 backdrop-blur-md z-30 flex flex-col items-center justify-center p-8 text-center">
              <div className="w-16 h-16 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
              <p className="text-lg font-black text-primary mt-6 tracking-widest uppercase">
                {isSpanish ? 'Guardando y Transmitiendo Solicitud...' : 'Saving & Securing Florida Quote...'}
              </p>
            </div>
          )}

          {/* Progress Bar */}
          <div
            className="bg-gray-200 w-full relative h-7 md:h-8"
            role="progressbar"
            aria-valuenow={currentStep}
            aria-valuemin={1}
            aria-valuemax={3}
            aria-label={
              isSpanish
                ? `Paso ${currentStep} de 3 del formulario de cotización`
                : `Step ${currentStep} of 3 in quote request form`
            }
          >
            <div
              className="h-full bg-accent transition-all duration-700"
              style={{ width: `${(currentStep / 3) * 100}%` }}
            ></div>
            <div
              className="absolute inset-0 flex items-center justify-center text-xs md:text-sm font-black text-primary uppercase tracking-[0.12em] whitespace-nowrap px-2"
              aria-hidden="true"
            >
              {currentStep === 1
                ? isSpanish
                  ? 'Paso 1/3: Condado, Producto y Modalidad'
                  : 'Step 1/3: County, Product & Format'
                : currentStep === 2
                ? isSpanish
                  ? 'Paso 2/3: Verificando Tarifas FL'
                  : 'Step 2/3: Verifying FL Rates'
                : isSpanish
                ? 'Paso 3/3: Envío de Cotización'
                : 'Step 3/3: Quote Delivery'}
            </div>
          </div>

          <form
            onSubmit={handleFormSubmit}
            // @ts-expect-error WebMCP declarative attributes
            toolname="floridaInsuranceEligibilityQuote"
            tooldescription="Compare Florida Medicare, Medigap, Final Expense burial, and IUL insurance options with licensed broker Andres H. Bozo"
            className="p-5 md:p-8 lg:p-10 min-h-[480px] flex flex-col justify-between"
          >
            <div className="flex flex-wrap justify-between items-center gap-2 mb-5 bg-gray-50 p-3.5 rounded-xl border border-gray-100">
              <div className="flex items-center gap-3 flex-wrap">
                <span className="text-sm lg:text-base font-black text-primary uppercase tracking-[0.15em] flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-accent animate-pulse inline-block"></span>
                  {isSpanish ? 'Paso' : 'Step'} {currentStep} <span className="text-accent font-bold">/</span> 3
                </span>
                {hasSavedDraft && (
                  <span className="text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                    {isSpanish ? '✓ Guardado automático' : '✓ Saved automatically'}
                  </span>
                )}
              </div>
              {currentStep === 3 && (
                <button
                  type="button"
                  onClick={() => setCurrentStep(1)}
                  className="text-xs lg:text-sm text-secondary font-black uppercase tracking-wider flex items-center hover:text-primary transition-colors bg-white px-3.5 py-1.5 rounded-lg border border-gray-200 shadow-sm"
                >
                  <span className="mr-1">←</span> {content.backButton}
                </button>
              )}
            </div>

            {draftRestored && (
              <div className="mb-4 rounded-xl bg-amber-50 border border-amber-200 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs lg:text-sm text-slate-800">
                <span>
                  {isSpanish
                    ? 'Guardamos su avance anterior para que continúe sin volver a escribirlo.'
                    : 'We saved your previous progress so you can pick up right where you left off.'}
                </span>
                <button
                  type="button"
                  onClick={resetForm}
                  className="self-start sm:self-auto text-xs lg:text-sm font-black text-primary underline underline-offset-2 hover:text-secondary whitespace-nowrap cursor-pointer"
                >
                  {isSpanish ? 'Empezar de nuevo' : 'Start Over'}
                </button>
              </div>
            )}

            {prefillMessage && currentStep < 3 && (
              <div className="mb-5 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs lg:text-sm text-emerald-950 leading-snug">
                <span className="font-black text-emerald-800 mr-1.5">
                  {isSpanish ? 'Estimación adjunta:' : 'Estimate attached:'}
                </span>
                <span>{prefillMessage}</span>
              </div>
            )}

            <div>
              {/* STEP 1: ZIP, COUNTY, PRODUCT, CONSULTATION MODE & BIRTH YEAR */}
              {currentStep === 1 && (
                <div className="space-y-6 max-w-3xl mx-auto animate-fade-in-up">
                  <div className="text-center">
                    <h3 className="text-2xl lg:text-3xl font-black text-primary mb-2">
                      {isSpanish ? 'Verifique su Elegibilidad en Florida' : 'Check Your Florida Eligibility'}
                    </h3>
                    <p className="text-sm lg:text-base text-gray-600">
                      {isSpanish
                        ? 'Indique su ubicación, seguro de interés y modalidad preferida para recibir su comparación gratuita.'
                        : 'Select your Florida county, coverage interest, and preferred consultation format.'}
                    </p>
                  </div>

                  {/* ZIP + COUNTY GRID */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <label
                          htmlFor="zipCode"
                          className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.04em]"
                        >
                          {isSpanish ? 'Código Postal (ZIP)' : 'Florida ZIP Code'} *
                        </label>
                        <span className="text-xs font-bold text-gray-600 whitespace-nowrap">32003–34997</span>
                      </div>
                      <div className="relative">
                        <input
                          id="zipCode"
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={5}
                          name="zipCode"
                          autoComplete="postal-code"
                          value={formData.zipCode}
                          onChange={handleInputChange}
                          onBlur={handleInputBlur}
                          className={`w-full px-4 py-3.5 rounded-xl border-2 transition-all text-base lg:text-lg font-black tracking-wider outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${
                            zipValidation.isValid
                              ? 'border-emerald-500 bg-emerald-50/40 text-emerald-900 focus:ring-2 focus:ring-emerald-400'
                              : zipValidation.status === 'out_of_state' || (touched.zipCode && errors.zipCode)
                              ? 'border-red-500 bg-red-50/50 text-red-950 focus:ring-2 focus:ring-red-300'
                              : zipValidation.status === 'invalid_prefix'
                              ? 'border-amber-500 bg-amber-50/50 text-amber-950 focus:ring-2 focus:ring-amber-300'
                              : 'border-gray-200 focus:border-accent bg-gray-50 text-gray-900'
                          }`}
                          placeholder={isSpanish ? 'Ej. 32607, 34471' : 'e.g. 32607, 34471'}
                        />
                        {zipValidation.isValid && (
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded text-xs font-black">
                            FL OK
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <label
                          htmlFor="county"
                          className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.04em]"
                        >
                          {isSpanish ? 'Condado en Florida' : 'Florida County'} *
                        </label>
                        {formData.county && (
                          <span className="text-xs font-bold text-emerald-700 whitespace-nowrap">
                            {isLocalInPersonCounty(formData.county)
                              ? isSpanish
                                ? 'Cita local disponible'
                                : 'In-person eligible'
                              : isSpanish
                              ? 'Atención remota'
                              : 'Remote service'}
                          </span>
                        )}
                      </div>
                      <select
                        id="county"
                        name="county"
                        value={formData.county}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        className={`w-full px-3.5 py-3.5 rounded-xl border-2 transition-all text-base lg:text-lg font-bold outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${
                          touched.county && errors.county
                            ? 'border-red-500 bg-red-50 text-red-900'
                            : formData.county
                            ? 'border-emerald-500 bg-emerald-50/30 text-gray-900'
                            : 'border-gray-200 focus:border-accent bg-gray-50 text-gray-900'
                        }`}
                      >
                        <option value="">
                          {isSpanish ? '-- Seleccione su condado --' : '-- Select your county --'}
                        </option>
                        <optgroup label={isSpanish ? 'Citas Presenciales Programadas y Remoto' : 'Local In-Person & Remote Service'}>
                          <option value="Alachua">Alachua County (Gainesville / High Springs)</option>
                          <option value="Marion">Marion County (Ocala / Belleview / Dunnellon)</option>
                          <option value="Lake">Lake County (Leesburg / Clermont / Tavares)</option>
                          <option value="Putnam">Putnam County (Palatka / Interlachen)</option>
                        </optgroup>
                        <optgroup label={isSpanish ? 'Todos los Condados de Florida (Remoto)' : 'All Other Florida Counties (Phone / Video)'}>
                          {FLORIDA_COUNTIES.filter((c) => !isLocalInPersonCounty(c)).map((countyName) => (
                            <option key={countyName} value={countyName}>
                              {countyName} County
                            </option>
                          ))}
                        </optgroup>
                      </select>
                      {touched.county && errors.county && (
                        <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold">{errors.county}</p>
                      )}
                    </div>
                  </div>

                  {/* ZIP Feedback */}
                  {formData.zipCode.length > 0 && (
                    <div
                      id="zip-feedback"
                      role="status"
                      aria-live="polite"
                      className={`p-3 rounded-lg text-sm font-bold transition-all flex items-start gap-2 ${
                        zipValidation.feedbackType === 'success'
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                          : zipValidation.feedbackType === 'error'
                          ? 'bg-red-50 border border-red-200 text-red-700'
                          : zipValidation.feedbackType === 'warning'
                          ? 'bg-amber-50 border border-amber-200 text-amber-800'
                          : 'bg-blue-50 border border-blue-200 text-blue-800'
                      }`}
                    >
                      <span aria-hidden="true">
                        {zipValidation.feedbackType === 'success' ? '📍' : zipValidation.feedbackType === 'error' ? '🚫' : 'ℹ️'}
                      </span>
                      <p className="leading-snug">{zipValidation.feedbackMessage}</p>
                    </div>
                  )}

                  {/* Quick Select Chips */}
                  <div className="pt-2 border-t border-gray-100">
                    <p className="text-xs font-bold text-gray-600 uppercase tracking-wider mb-2">
                      {isSpanish ? 'Acceso Rápido por Ciudad:' : 'Quick Florida Select:'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {POPULAR_FL_CITIES.map((city) => (
                        <button
                          key={city.zip}
                          type="button"
                          onClick={() => selectQuickCity(city.zip)}
                          className={`text-xs lg:text-sm px-3 py-1.5 rounded-lg font-bold transition-all border ${
                            formData.zipCode === city.zip
                              ? 'bg-primary text-white border-primary shadow-sm'
                              : 'bg-gray-100 text-gray-700 border-gray-200 hover:bg-accent/20 hover:border-accent/40'
                          }`}
                        >
                          {city.name} ({city.zip})
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* PRODUCT & BIRTH YEAR */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="product"
                        className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.04em] mb-1.5"
                      >
                        {isSpanish ? 'Producto / Cobertura de Interés' : 'Product / Coverage Interest'} *
                      </label>
                      <select
                        id="product"
                        name="product"
                        value={formData.product}
                        onChange={handleInputChange}
                        className="w-full px-3.5 py-3.5 rounded-xl border-2 border-gray-200 focus:border-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 bg-gray-50 text-base lg:text-lg font-bold text-gray-900 outline-none"
                      >
                        {PRODUCT_OPTIONS.map((opt) => (
                          <option key={opt.id} value={opt.id}>
                            {isSpanish ? opt.labelEs : opt.labelEn}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1.5 gap-2">
                        <label
                          htmlFor="birthYear"
                          className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.04em]"
                        >
                          {isSpanish ? 'Año de Nacimiento' : 'Birth Year (4 digits)'} *
                        </label>
                        {yearValidation.isValid && (
                          <span className="text-xs font-black text-emerald-700 bg-emerald-100 px-2.5 py-0.5 rounded whitespace-nowrap">
                            ~{yearValidation.age} {isSpanish ? 'años' : 'yrs'}
                          </span>
                        )}
                      </div>
                      <input
                        id="birthYear"
                        type="text"
                        inputMode="numeric"
                        pattern="[0-9]*"
                        maxLength={4}
                        name="birthYear"
                        autoComplete="bday-year"
                        value={formData.birthYear}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        className={`w-full px-4 py-3.5 rounded-xl border-2 transition-all text-base lg:text-lg font-black tracking-wider outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 ${
                          yearValidation.isValid
                            ? 'border-emerald-500 bg-emerald-50/40 text-emerald-900'
                            : touched.birthYear && errors.birthYear
                            ? 'border-red-500 bg-red-50/50 text-red-950'
                            : 'border-gray-200 focus:border-accent bg-gray-50 text-gray-900'
                        }`}
                        placeholder={isSpanish ? 'Ej. 1958' : 'e.g. 1958'}
                      />
                    </div>
                  </div>

                  {formData.birthYear.length >= 4 && (
                    <div
                      id="birth-year-feedback"
                      role="status"
                      aria-live="polite"
                      className={`p-3 rounded-lg text-sm font-bold flex items-start gap-2 ${
                        yearValidation.feedbackType === 'success'
                          ? 'bg-emerald-50 border border-emerald-200 text-emerald-800'
                          : 'bg-red-50 border border-red-200 text-red-700'
                      }`}
                    >
                      <span aria-hidden="true">{yearValidation.feedbackType === 'success' ? '🎯' : '⚠️'}</span>
                      <p className="leading-snug">{yearValidation.feedbackMessage}</p>
                    </div>
                  )}

                  {/* CONSULTATION MODALITY */}
                  <div>
                    <span className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.04em] mb-2">
                      {isSpanish ? 'Modalidad de Consulta Preferida' : 'Preferred Consultation Format'} *
                    </span>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      {CONSULTATION_MODE_OPTIONS.map((mode) => {
                        const isInPersonDisabled =
                          mode.id === 'in_person_scheduled' && !canScheduleInPerson;
                        const isSelected = formData.consultationMode === mode.id;
                        return (
                          <button
                            key={mode.id}
                            type="button"
                            disabled={isInPersonDisabled}
                            onClick={() => {
                              setCountyNotice(null);
                              setFormData((prev) => ({ ...prev, consultationMode: mode.id }));
                            }}
                            className={`text-left p-3.5 rounded-xl border-2 transition-all ${
                              isInPersonDisabled
                                ? 'border-gray-200 bg-gray-100 text-gray-600 cursor-not-allowed opacity-70'
                                : isSelected
                                ? 'border-primary bg-primary text-white shadow-md'
                                : 'border-gray-200 bg-gray-50 hover:border-accent text-gray-800'
                            }`}
                          >
                            <div className="text-sm lg:text-base font-black">
                              {mode.id === 'phone' ? '📞 ' : mode.id === 'video' ? '💻 ' : '🤝 '}
                              {isSpanish ? mode.labelEs : mode.labelEn}
                            </div>
                            <div
                              className={`text-xs mt-1 font-medium leading-snug ${
                                isInPersonDisabled
                                  ? 'text-gray-600'
                                  : isSelected
                                  ? 'text-amber-300'
                                  : 'text-gray-600'
                              }`}
                            >
                              {isSpanish ? mode.noteEs : mode.noteEn}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                    {countyNotice && (
                      <p className="mt-2 text-xs lg:text-sm text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5 font-semibold">
                        {countyNotice}
                      </p>
                    )}
                  </div>

                  {/* Action button */}
                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={nextStep}
                      disabled={!zipValidation.isValid || !yearValidation.isValid || !formData.county}
                      className="w-full bg-accent text-primary text-base md:text-lg lg:text-xl font-black py-4 rounded-xl shadow-xl hover:bg-[#FFB81C] transition-all uppercase tracking-widest flex items-center justify-center gap-2 active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed border-b-4 border-primary/10"
                    >
                      <span>{isSpanish ? 'Continuar a Mi Cotización' : 'Continue to Free Quote'}</span>
                      <span>➔</span>
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2: VERIFICATION ANIMATION */}
              {currentStep === 2 && (
                <div
                  className="text-center py-12 px-4 max-w-md mx-auto animate-fade-in-up"
                  role="status"
                  aria-live="polite"
                >
                  <div className="relative w-20 h-20 mx-auto mb-6">
                    <div className="w-20 h-20 border-4 border-accent border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-xl" aria-hidden="true">
                      🌴
                    </div>
                  </div>
                  <h3 className="text-xl md:text-2xl font-black text-primary mb-2">
                    {isSpanish ? 'Verificando Opciones en su Condado...' : 'Checking Rates in Your County...'}
                  </h3>
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 mb-4 text-sm lg:text-base font-bold text-emerald-900 space-y-1.5">
                    <p>
                      📍 {formData.county} County, FL (ZIP: {formData.zipCode})
                    </p>
                    <p className="text-emerald-700 text-xs lg:text-sm">🛡️ {selectedProductLabel}</p>
                    <p className="text-emerald-700 text-xs lg:text-sm">🗓️ {selectedModeLabel}</p>
                  </div>
                </div>
              )}

              {/* STEP 3: LEAD CAPTURE FORM */}
              {currentStep === 3 && (
                <div className="max-w-2xl mx-auto space-y-5 animate-fade-in-up">
                  <div className="text-center mb-4">
                    <div className="inline-flex flex-wrap items-center justify-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs lg:text-sm font-black px-3.5 py-1.5 rounded-full mb-2.5 border border-emerald-300">
                      <span>✓</span>
                      <span>
                        {formData.county} County ({formData.zipCode}) · {selectedProductLabel}
                      </span>
                    </div>
                    <h3 className="text-2xl lg:text-3xl font-black text-primary mb-1.5 leading-tight">
                      {content.steps[3].title}
                    </h3>
                    <p className="text-sm lg:text-base text-gray-600">{content.steps[3].question}</p>
                  </div>

                  <div className="hidden" aria-hidden="true">
                    <input
                      type="text"
                      name="fax_number"
                      tabIndex={-1}
                      autoComplete="off"
                      value={formData.fax_number}
                      onChange={handleInputChange}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.06em] mb-1.5 ml-1"
                    >
                      {content.steps[3].inputs.name}
                    </label>
                    <input
                      id="name"
                      type="text"
                      name="name"
                      autoComplete="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      onBlur={handleInputBlur}
                      placeholder={isSpanish ? 'Ej. María González' : 'e.g. Maria Gonzalez'}
                      className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 transition-all text-base lg:text-lg font-bold ${
                        touched.name && errors.name
                          ? 'border-red-500 bg-red-50'
                          : 'border-gray-200 focus:border-accent bg-gray-50/50'
                      }`}
                    />
                    {touched.name && errors.name && (
                      <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold uppercase">{errors.name}</p>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor="phone"
                        className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.06em] mb-1.5 ml-1"
                      >
                        {content.steps[3].inputs.phone}
                      </label>
                      <input
                        id="phone"
                        type="tel"
                        name="phone"
                        autoComplete="tel"
                        placeholder="(352) 225-8389"
                        value={formData.phone}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 transition-all text-base lg:text-lg font-bold ${
                          touched.phone && errors.phone
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 focus:border-accent bg-gray-50/50'
                        }`}
                      />
                      {touched.phone && errors.phone && (
                        <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold uppercase">{errors.phone}</p>
                      )}
                    </div>
                    <div>
                      <label
                        htmlFor="email"
                        className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.06em] mb-1.5 ml-1"
                      >
                        {content.steps[3].inputs.email}
                      </label>
                      <input
                        id="email"
                        type="email"
                        name="email"
                        autoComplete="email"
                        placeholder="ejemplo@email.com"
                        value={formData.email}
                        onChange={handleInputChange}
                        onBlur={handleInputBlur}
                        className={`w-full px-4 py-3.5 rounded-xl border-2 outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 transition-all text-base lg:text-lg font-bold ${
                          touched.email && errors.email
                            ? 'border-red-500 bg-red-50'
                            : 'border-gray-200 focus:border-accent bg-gray-50/50'
                        }`}
                      />
                      {touched.email && errors.email && (
                        <p className="mt-1 text-xs lg:text-sm text-red-600 font-bold uppercase">{errors.email}</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="quote-message"
                      className="block text-sm lg:text-base font-black text-primary uppercase tracking-[0.06em] mb-1.5 ml-1"
                    >
                      {isSpanish ? 'Mensaje o Pregunta para Andrés (Opcional)' : 'Message or Question for Andres (Optional)'}
                    </label>
                    <textarea
                      id="quote-message"
                      name="message"
                      rows={3}
                      maxLength={2000}
                      value={formData.message}
                      onChange={handleInputChange}
                      onBlur={handleInputBlur}
                      placeholder={
                        isSpanish
                          ? 'Cuéntele a Andrés qué plan o cobertura busca, medicamentos actuales o mejor horario para contactarle...'
                          : 'Share any questions for Andres, preferred callback time, or plans you want compared...'
                      }
                      className="w-full px-4 py-3.5 rounded-xl border-2 border-gray-200 focus:border-accent focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1 bg-gray-50/50 outline-none transition-all text-base font-medium text-gray-900 resize-y"
                    />
                  </div>

                  {status === 'error' && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm font-bold text-center"
                    >
                      {content.errorMessage}
                    </div>
                  )}

                  {/* Legal & Consent Notice */}
                  <div className="pt-2 text-xs lg:text-sm text-gray-700 leading-relaxed bg-gray-50 p-4 rounded-xl border border-gray-200">
                    <p>{content.steps[3].legalText}</p>
                    {onOpenLegalModal && (
                      <div className="mt-2 flex gap-3 text-secondary font-bold text-xs lg:text-sm">
                        <button
                          type="button"
                          onClick={() => onOpenLegalModal('privacy')}
                          className="hover:underline"
                        >
                          {isSpanish ? 'Política de Privacidad' : 'Privacy Policy'}
                        </button>
                        <span>•</span>
                        <button
                          type="button"
                          onClick={() => onOpenLegalModal('terms')}
                          className="hover:underline"
                        >
                          {isSpanish ? 'Términos de Servicio' : 'Terms of Service'}
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="pt-2">
                    <button
                      type="submit"
                      disabled={status === 'loading'}
                      className="w-full bg-accent text-primary text-lg md:text-xl font-black py-4 rounded-xl shadow-xl hover:bg-[#FFB81C] transition-all uppercase tracking-widest flex justify-center items-center active:scale-95 disabled:opacity-50 border-b-4 border-primary/10"
                    >
                      {status === 'loading'
                        ? isSpanish
                          ? 'Enviando...'
                          : 'Submitting...'
                        : content.steps[3].submit}
                    </button>
                  </div>

                  <div className="text-center pt-2">
                    <p className="text-xs lg:text-sm text-gray-700 mb-2">
                      {isSpanish ? '¿Prefiere hablar directamente con Andrés H. Bozo?' : 'Prefer to talk directly with Andres H. Bozo?'}
                    </p>
                    <div className="flex flex-wrap items-center justify-center gap-3">
                      <a
                        href={isSpanish ? '/es/sobre-andres-bozo' : '/about-andres-bozo'}
                        onClick={(e) => {
                          e.preventDefault();
                          const target = isSpanish ? '/es/sobre-andres-bozo' : '/about-andres-bozo';
                          window.history.pushState({}, '', target);
                          window.dispatchEvent(new Event('popstate'));
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                        }}
                        className="group inline-flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 hover:border-accent px-3.5 py-2 rounded-xl transition-all shadow-2xs cursor-pointer"
                      >
                        <div className="w-7 h-7 rounded-full overflow-hidden border border-accent shrink-0">
                          <img
                            src="/andresbozoofi-sm.webp"
                            alt={isSpanish ? 'Andrés H. Bozo, broker de seguros licenciado en Florida (NPN 21228432)' : 'Andres H. Bozo, licensed Florida insurance broker (NPN 21228432)'}
                            className="w-full h-full object-cover"
                            width="28"
                            height="28"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <span className="text-xs lg:text-sm font-black text-primary group-hover:text-secondary transition-colors">
                          {isSpanish ? 'Acerca de Andrés Bozo ➔' : 'About Andres Bozo ➔'}
                        </span>
                      </a>

                      <a
                        href="tel:+13522258389"
                        className="inline-flex items-center gap-2 text-xs lg:text-sm font-black text-primary hover:text-secondary transition-colors bg-accent/20 hover:bg-accent/30 px-3.5 py-2 rounded-xl border border-accent/40"
                      >
                        <span>📞 (352) 225-8389</span>
                        <span className="text-xs bg-primary text-accent px-2 py-0.5 rounded font-bold">
                          FL BROKER
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};

export default ContactForm;
