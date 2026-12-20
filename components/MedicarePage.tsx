import React, { useState } from 'react';
import type { Language } from '../types';
import { SEOHead } from './SEOHead';
import { RelatedServices } from './RelatedServices';
import { Image } from './Image';
import { CoverageEstimator } from './CoverageEstimator';
import { navigateToQuotePage } from '../utils/navigation';

interface MedicarePageProps {
    language: Language;
    onOpenQuote: () => void;
}

const MedicarePage: React.FC<MedicarePageProps> = ({ language, onOpenQuote }) => {
    const isEs = language === 'es' || (typeof window !== 'undefined' && window.location.pathname.startsWith('/es'));
    const baseUrl = 'https://www.ahbinsurancesolutions.com';

    const title = isEs 
        ? 'Medicare Florida Plan G y N (2026–2027) | AHB Insurance' 
        : 'Florida Medicare Plan G & N (2026–2027) | AHB Insurance';

    const description = isEs 
        ? 'Guía Medicare Florida 2026–2027: compare Medigap Plan G y N, Advantage y Parte D (tope $2,100/$2,400) sin costo con Andrés Bozo (NPN 21228432).' 
        : '2026–2027 Florida Medicare guide: compare Medigap Plan G & N, Advantage & Part D ($2,100/$2,400 cap) across licensed carriers. Free help: (352) 225-8389.';

    const [openFaq, setOpenFaq] = useState<number | null>(null);

    const faqs = isEs ? [
        {
            q: "¿Cuál es la diferencia entre Medicare Suplementario (Medigap) y Medicare Advantage en Florida?",
            a: "Las pólizas Medigap ayudan a pagar ciertos costos de desembolso cubiertos por Medicare, según el plan estandarizado que seleccione (como el Plan G o el Plan N). Medigap generalmente le permite atenderse con cualquier proveedor a nivel nacional que acepte la asignación de Medicare, sujeto a las reglas de Medicare y Medigap. Por el contrario, los planes Medicare Advantage (Parte C), ofrecidos por aseguradoras privadas, cuentan con estructuras de redes específicas (como HMO o PPO), términos de costos compartidos y reglas de autorización previa que varían según el plan y el condado."
        },
        {
            q: "¿Cuándo es el mejor momento para inscribirse en un plan Medigap en Florida?",
            a: "El período ideal es su Período de Inscripción Abierta de Medigap (MOEP), el cual dura 6 meses continuos e inicia automáticamente el primer día del mes en que tiene 65 años o más y está inscrito en la Parte B de Medicare. Durante este lapso tiene 'Derecho de Emisión Garantizada', lo que significa que las aseguradoras están obligadas por ley a aceptarlo sin evaluaciones de salud, exámenes médicos ni recargos por condiciones preexistentes."
        },
        {
            q: "¿Puedo cambiarme de Medicare Advantage a un plan Medigap en Florida?",
            a: "Sí, pero en la mayoría de los casos deberá pasar por un proceso de suscripción médica (underwriting), respondiendo cuestionarios de salud, a menos que califique para un Período de Inscripción Especial o derechos de prueba ('trial rights') dentro de sus primeros 12 meses en Medicare Advantage."
        },
        {
            q: "¿Qué son los Cargos en Exceso de la Parte B y cómo me afectan en Florida?",
            a: "Si un médico o especialista no acepta la asignación de Medicare, la ley le permite cobrar hasta un 15% adicional sobre la tarifa aprobada por Medicare. El Medigap Plan G cubre el 100% de estos cargos en exceso, mientras que el Plan N no los cubre; antes de elegir el Plan N, puede verificar si sus médicos aceptan la asignación de Medicare en el directorio Care Compare de Medicare.gov."
        },
        {
            q: "¿Cuánto cuestan las primas de Medigap en Florida en 2026?",
            a: "“Rangos de primas únicamente ilustrativos. Las primas reales varían por código postal, edad, aseguradora, método de tarificación y elegibilidad. Solicite una comparación personalizada.” (Actualizado: 20 Nov 2026). Como ejemplo de muestra referencial para una persona de 65 años no fumadora en códigos postales seleccionados de Florida Central antes de descuentos de hogar, un Plan G suele oscilar entre $140 y $185 mensuales y un Plan N entre $100 y $145 mensuales. No obstante, las primas reales dependen de su código postal (ZIP), edad, compañía aseguradora (carrier), método de tarificación (Attained-Age vs. Issue-Age), descuentos de convivencia en el hogar, evaluación médica (underwriting) y área geográfica."
        }
    ] : [
        {
            q: "What is the difference between Medicare Supplement (Medigap) and Medicare Advantage in Florida?",
            a: "Medigap policies help pay certain Medicare-covered out-of-pocket costs, depending on the standardized plan you select. Medigap generally allows you to see any provider nationwide who accepts Medicare assignment, subject to Medicare and Medigap rules. Conversely, Medicare Advantage plans (Part C), offered by private insurers, feature specific network structures (such as HMO or PPO), cost-sharing terms, and pre-authorization rules that vary by plan and county."
        },
        {
            q: "What is the importance of the Medigap Open Enrollment Period in Florida?",
            a: "Your 6-month Medigap Open Enrollment Period (MOEP) is an important opportunity to buy a Medigap policy. It starts automatically on the first day of the month in which you are age 65 or older and enrolled in Medicare Part B. During this window, you have Guaranteed Issue Rights, meaning insurance carriers cannot deny coverage, apply pre-existing condition waiting periods, or charge higher premiums due to your health history."
        },
        {
            q: "Can I switch from a Medicare Advantage plan back to Medigap in Florida?",
            a: "Yes, but outside of specific Trial Rights (such as trying Advantage for the first time for under 12 months), you will generally need to pass medical underwriting questions. As an independent broker, we review your health history to identify carriers most likely to approve your Medigap application."
        },
        {
            q: "What are Part B Excess Charges and does Plan G cover them?",
            a: "Part B excess charges occur when a doctor does not accept Medicare's baseline assignment rate and charges up to an additional 15%. Medigap Plan G covers 100% of Part B excess charges, whereas Plan N does not cover them. Before selecting Plan N, you can check whether your physicians accept Medicare assignment on Medicare.gov Care Compare."
        },
        {
            q: "How much does a Medigap Plan G cost in Florida for 2026?",
            a: "“Illustrative premium ranges only. Actual premiums vary by ZIP code, age, carrier, rating method and eligibility. Request a personalized comparison.” (Updated: Nov 20, 2026). As a sample illustrative example for a 65-year-old non-smoker in select Central Florida ZIP codes prior to household discounts, monthly premiums typically range between $140 and $185 for Plan G, and $100 to $145 for Plan N. However, actual premiums depend on your specific ZIP code, age, carrier, rating method (such as Attained-Age vs. Issue-Age), household discounts, underwriting, and geographic area."
        }
    ];

    const serviceSchema = {
        "@context": "https://schema.org",
        "@type": "Service",
        "name": isEs ? "Planes y Suplementos de Medicare en Florida" : "Medicare Plans & Supplements in Florida",
        "serviceType": "Medicare Insurance Brokerage",
        "category": "HealthInsurance",
        "description": description,
        "provider": {
            "@type": "Organization",
            "@id": "https://www.ahbinsurancesolutions.com/#organization"
        },
        "broker": {
            "@type": "Person",
            "@id": "https://www.ahbinsurancesolutions.com/#person"
        },
        "areaServed": {
            "@type": "State",
            "name": "Florida"
        },
        "audience": {
            "@type": "Audience",
            "audienceType": isEs ? "Adultos mayores de 65 años o beneficiarios de Medicare en Florida" : "Seniors 65+ and Medicare beneficiaries in Florida"
        },
        "offers": {
            "@type": "Offer",
            "price": "0",
            "priceCurrency": "USD",
            "description": isEs ? "Comparación y asesoría de Medicare sin costo para el cliente" : "Free Medicare plan comparison and independent broker guidance",
            "availability": "https://schema.org/InStock"
        },
        "hasOfferCatalog": {
            "@type": "OfferCatalog",
            "name": "Medicare Solutions Catalog",
            "itemListElement": [
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": isEs ? "Medicare Suplementario (Medigap Plan G y N)" : "Medicare Supplement Insurance (Medigap Plan G & N)"
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": isEs ? "Medicare Advantage (Parte C)" : "Medicare Advantage Plans (Part C)"
                    }
                },
                {
                    "@type": "Offer",
                    "itemOffered": {
                        "@type": "Service",
                        "name": isEs ? "Planes de Medicamentos Recetados (Parte D)" : "Part D Prescription Drug Coverage"
                    }
                }
            ]
        }
    };

    const faqSchema = {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        "mainEntity": faqs.map(faq => ({
            "@type": "Question",
            "name": faq.q,
            "acceptedAnswer": {
                "@type": "Answer",
                "text": faq.a
            }
        }))
    };

    const breadcrumbSchema = {
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        "itemListElement": [
            {
                "@type": "ListItem",
                "position": 1,
                "name": isEs ? "Inicio" : "Home",
                "item": `${baseUrl}${isEs ? '/es' : '/'}`
            },
            {
                "@type": "ListItem",
                "position": 2,
                "name": isEs ? "Medicare en Florida" : "Medicare in Florida",
                "item": `${baseUrl}${isEs ? '/es/seguro-medicare-florida' : '/medicare-florida'}`
            }
        ]
    };

    const imageSm = "/hero-seniors-medicare-sm.webp";
    const imageMd = "/hero-seniors-medicare.webp";
    const imageLg = "/hero-seniors-medicare-lg.webp";

    return (
        <div className="bg-white min-h-screen text-dark-gray font-sans">
            <SEOHead 
                title={title}
                description={description}
                language={language}
                ogImage="https://www.ahbinsurancesolutions.com/og/medicare-og.jpg"
                ogImageAlt={isEs ? "Planes de Medicare Suplementario Medigap Plan G y Plan N en Florida - Andrés Bozo" : "Florida Medicare Supplement Plans Medigap Plan G and Plan N - Andres Bozo"}
                datePublished="2024-01-15"
                dateModified="2026-12-19"
                schema={[serviceSchema, faqSchema, breadcrumbSchema]}
            />

            {/* Breadcrumb */}
            <div className="bg-light-gray border-b border-gray-200 py-3">
                <div className="container mx-auto px-4 md:px-6 text-xs text-gray-600 font-medium flex items-center justify-between flex-wrap gap-2">
                    <div className="flex items-center gap-2">
                        <a href={isEs ? '/es' : '/'} className="hover:text-primary transition-colors">
                            {isEs ? 'Inicio' : 'Home'}
                        </a>
                        <span>/</span>
                        <span className="text-primary font-bold">{isEs ? 'Medicare en Florida' : 'Medicare in Florida'}</span>
                    </div>
                    <span className="text-xs text-gray-600 font-semibold">
                        {isEs
                            ? 'Por Andrés H. Bozo (NPN 21228432) · Publicado originalmente: 15 Ene 2024 · Actualizado: 19 Dic 2026 (cifras CMS 2027 y OEP Ene–Mar 2027)'
                            : 'By Andres H. Bozo (NPN 21228432) · Originally published: Jan 15, 2024 · Updated: Dec 19, 2026 (2027 CMS figures & Jan–Mar OEP)'}
                    </span>
                </div>
            </div>

            {/* Page Hero */}
            <section className="bg-primary text-white py-12 md:py-20 relative overflow-hidden">
                <div className="container mx-auto px-4 md:px-6 relative z-10">
                    <div className="flex flex-col md:flex-row items-center gap-8 md:gap-12">
                        <div className="w-full md:w-7/12">
                            <h1 className="text-3xl md:text-5xl font-black font-heading mb-6 leading-tight">
                                {isEs 
                                    ? 'Planes de Medicare Suplementario (Medigap) en Florida 2026–2027' 
                                    : 'Medicare Supplement (Medigap) Plans in Florida 2026–2027'}
                            </h1>
                            <p className="text-base md:text-xl text-gray-200 mb-8 leading-relaxed font-medium">
                                {isEs
                                    ? 'Si está explorando opciones de Medicare en Florida, probablemente sepa que Medicare Original (Partes A y B) deja vacíos de cobertura significativos, incluyendo un coseguro del 20% sin límite. Como corredor independiente licenciado en Florida, le ayudo a comparar planes Medigap Plan G, Plan N y Plan F de aseguradoras autorizadas (entre ellas Mutual of Omaha, Aetna, Cigna, Humana y UnitedHealthcare, según disponibilidad por condado). Nuestras asesorías no tienen cargo adicional para usted: la aseguradora emisora compensa al corredor tras la emisión y las primas reguladas son idénticas.'
                                    : 'If you are navigating Medicare in Florida, you likely know that Original Medicare (Part A & Part B) leaves significant gaps in coverage, including an uncapped 20% coinsurance liability for medical services. As an independent, Florida-licensed insurance broker, I help seniors compare Medigap Plan G, Plan N, and Plan F across licensed carriers (including Mutual of Omaha, Aetna, Cigna, Humana, and UnitedHealthcare, subject to county availability). Broker consultations carry no fee or markup to you—licensed brokers are compensated directly by the issuing carrier upon enrollment, and regulated Medicare premiums remain identical.'}
                            </p>
                            <div className="flex flex-col sm:flex-row gap-4">
                                <button
                                    onClick={onOpenQuote}
                                    className="bg-accent text-primary hover:bg-[#FFB81C] font-black uppercase tracking-widest text-sm px-8 py-4 rounded-xl shadow-lg transition-all text-center cursor-pointer"
                                >
                                    {isEs ? 'Obtener Mi Comparación de Medicare ➔' : 'Get My Medicare Comparison ➔'}
                                </button>
                                <a
                                    href="tel:+13522258389"
                                    className="bg-white/10 hover:bg-white/20 text-white font-bold text-sm px-6 py-4 rounded-xl border border-white/20 transition-all text-center flex items-center justify-center gap-2"
                                >
                                    <svg className="w-5 h-5 text-accent" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/>
                                    </svg>
                                    {isEs ? 'Hablar con Andrés (+1 352-225-8389)' : 'Talk With Andres (+1 352-225-8389)'}
                                </a>
                            </div>
                        </div>
                        <div className="w-full md:w-5/12">
                            <div className="relative rounded-2xl overflow-hidden shadow-2xl border-2 border-white/20 aspect-[4/3] bg-gray-800">
                                <Image
                                    src={imageMd}
                                    srcSet={`${imageSm} 480w, ${imageMd} 800w, ${imageLg} 1200w`}
                                    sizes="(max-width: 767px) 95vw, 450px"
                                    alt={isEs ? "Asesoría de Medicare en Florida - Andrés Bozo" : "Florida Medicare Guidance - Andres Bozo"}
                                    className="w-full h-full object-cover"
                                    containerClassName="w-full h-full"
                                    width="800"
                                    height="600"
                                    loading="eager"
                                    fetchPriority="high"
                                    decoding="sync"
                                    sources={[{
                                        type: "image/webp",
                                        srcSet: `${imageSm} 480w, ${imageMd} 800w, ${imageLg} 1200w`,
                                        sizes: "(max-width: 767px) 95vw, 450px"
                                    }]}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Educational Notice Banner */}
            <div className="bg-sky-50 border-b border-sky-200 py-3 px-4 text-center text-xs md:text-sm text-sky-950 font-medium">
                {isEs ? '💡 Información educativa, no constituye garantía de cobertura o beneficios.' : '💡 Educational information, not a guarantee of coverage or benefits.'}
            </div>

            {/* In-Depth Educational Section */}
            <section className="py-12 md:py-16 container mx-auto px-4 md:px-6">
                <div className="max-w-4xl mx-auto space-y-12">
                    
                    {/* Introduction & The Core Medicare Problem */}
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black font-heading text-primary mb-4">
                            {isEs ? 'La Realidad de Medicare Original (Partes A y B) en Florida' : 'The Reality of Original Medicare (Parts A & B) in Florida'}
                        </h2>
                        <p className="text-gray-700 text-base leading-relaxed mb-4">
                            {isEs 
                                ? 'Muchos residentes de Florida asumen que inscribirse en Medicare Original al cumplir 65 años cubrirá la totalidad de sus gastos médicos. Sin embargo, Medicare Original deja vacíos financieros significativos que pueden poner en riesgo los ahorros acumulados durante toda una vida de trabajo:'
                                : 'Many Florida seniors assume enrolling in Original Medicare at age 65 provides 100% medical coverage. However, Original Medicare leaves major financial gaps that can expose your retirement savings to unexpected medical liabilities:'}
                        </p>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
                            <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
                                <h3 className="font-bold text-amber-900 mb-1 text-sm">{isEs ? 'Sin Límite Anual de Gastos (No MOOP)' : 'No Annual Maximum Out-of-Pocket'}</h3>
                                <p className="text-xs text-amber-800 leading-relaxed">
                                    {isEs 
                                        ? 'No existe un límite máximo de desembolso de bolsillo. Usted es responsable del 20% de todos los servicios ambulatorios, cirugías, tratamientos de cáncer y diálisis, sin tope alguno en dólares.' 
                                        : 'Original Medicare has no cap on your 20% coinsurance liability for outpatient care, surgeries, chemotherapy, specialty treatments, and imaging.'}
                                </p>
                            </div>
                            <div className="bg-amber-50 border-l-4 border-amber-500 p-5 rounded-r-xl">
                                <h3 className="font-bold text-amber-900 mb-1 text-sm">{isEs ? 'Deducibles de Hospital Elevados' : 'High Hospital Deductibles'}</h3>
                                <p className="text-xs text-amber-800 leading-relaxed">
                                    {isEs ? (
                                        <>
                                            El deducible oficial de hospitalización de la Parte A es de $1,736 en 2026 y $1,776 en 2027 por cada período de beneficio de 60 días (puede repetirse varias veces en un mismo año calendario). Fuente:{' '}
                                            <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-amber-950 hover:text-primary">Hoja Informativa CMS 2027 (Partes A y B)</a>
                                            {' / '}
                                            <a href="https://www.medicare.gov/basics/costs/medicare-costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-amber-950 hover:text-primary">Medicare.gov</a>.
                                        </>
                                    ) : (
                                        <>
                                            The official CMS Part A inpatient hospital deductible is $1,736 in 2026 and $1,776 in 2027 per 60-day benefit period, which can apply multiple times in a calendar year. Source:{' '}
                                            <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-amber-950 hover:text-primary">CMS 2027 Parts A &amp; B Fact Sheet</a>
                                            {' / '}
                                            <a href="https://www.medicare.gov/basics/costs/medicare-costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-amber-950 hover:text-primary">Medicare.gov</a>.
                                        </>
                                    )}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Step by Step Enrollment Roadmap */}
                    <div className="bg-blue-50/70 p-6 md:p-8 rounded-2xl border border-blue-100 shadow-sm">
                        <h2 className="text-2xl md:text-3xl font-black font-heading text-primary mb-4">
                            {isEs ? 'Paso a Paso para Inscribirse en Medicare en Florida al Cumplir 65 Años' : 'Step-by-Step Medicare Enrollment Roadmap in Florida'}
                        </h2>
                        <p className="text-gray-700 text-sm md:text-base leading-relaxed mb-6">
                            {isEs 
                                ? 'Navegar la transición hacia Medicare requiere sincronización precisa. Un descuido en los plazos legales de la Administración del Seguro Social (SSA) puede generar penalidades de por vida o la pérdida de sus derechos de emisión garantizada en seguros suplementarios.'
                                : 'Navigating Medicare requires precise timing. Missing federal Social Security Administration (SSA) deadlines can result in lifelong premium penalties or the loss of guaranteed-issue rights for Medigap supplements.'}
                        </p>
                        <div className="space-y-4">
                            <div className="flex items-start gap-4 bg-white p-4 rounded-xl border border-blue-200">
                                <span className="bg-primary text-white font-black text-xs w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5">1</span>
                                <div>
                                    <h3 className="font-bold text-primary text-sm mb-1">{isEs ? 'Paso 1: Identificar su Período Inicial de Inscripción (IEP)' : 'Step 1: Identify Your Initial Enrollment Period (IEP)'}</h3>
                                    <p className="text-xs text-gray-600 leading-relaxed">
                                        {isEs 
                                            ? 'Su IEP dura 7 meses: inicia 3 meses antes de cumplir 65 años, incluye el mes de su cumpleaños y finaliza 3 meses después. Es la ventana para solicitar las Partes A y B en SSA.gov.'
                                            : 'Your IEP spans 7 months: starts 3 months before your 65th birthday month, includes your birthday month, and ends 3 months after. Use SSA.gov to apply.'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 bg-white p-4 rounded-xl border border-blue-200">
                                <span className="bg-primary text-white font-black text-xs w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5">2</span>
                                <div>
                                    <h3 className="font-bold text-primary text-sm mb-1">{isEs ? 'Paso 2: Período de Inscripción Abierta de Medigap (MOEP)' : 'Step 2: Medigap Open Enrollment Period (MOEP)'}</h3>
                                    <p className="text-xs text-gray-600 leading-relaxed">
                                        {isEs 
                                            ? 'Su ventana de 6 meses inicia automáticamente el primer día del mes en que tiene 65 años o más y está inscrito en la Parte B de Medicare. Durante este período, las aseguradoras no pueden evaluar su historial médico ni negar cobertura por condiciones preexistentes.'
                                            : 'Your 6-month Medigap window starts automatically on the first day of the month in which you are age 65 or older and enrolled in Medicare Part B. During this window, carriers cannot review medical history or deny coverage for pre-existing conditions.'}
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-start gap-4 bg-white p-4 rounded-xl border border-blue-200">
                                <span className="bg-primary text-white font-black text-xs w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5">3</span>
                                <div>
                                    <h3 className="font-bold text-primary text-sm mb-1">{isEs ? 'Paso 3: Seleccionar un Plan de Medicamentos Recetados (Parte D)' : 'Step 3: Select a Part D Prescription Drug Plan'}</h3>
                                    <p className="text-xs text-gray-600 leading-relaxed">
                                        {isEs 
                                            ? 'Aun si no consume medicamentos hoy, debe contratar un plan Parte D básico. De lo contrario, se acumulará una penalidad permanente del 1% mensual por cada mes sin cobertura acreditable.'
                                            : 'Even if you take zero prescriptions today, enrolling in a standalone Part D plan prevents a permanent 1% per month Part D late enrollment penalty (LEP).'}
                                    </p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Coverage Analysis Section */}
                    <div className="bg-white p-8 rounded-2xl border border-gray-200 shadow-sm space-y-6">
                        <h2 className="text-2xl md:text-3xl font-black font-heading text-primary">
                            {isEs ? 'Análisis Detallado de Planes Medigap en Florida' : 'Detailed Analysis of Medigap Plans in Florida'}
                        </h2>
                        
                        <div className="space-y-4 text-gray-700 leading-relaxed text-sm md:text-base">
                            <h3 className="font-bold text-lg text-primary">{isEs ? 'Medigap Plan G: La Opción Estandarizada Más Amplia' : 'Medicare Supplement Plan G: Broadest Standardized Option'}</h3>
                            <p>
                                {isEs ? (
                                    <>
                                        Para nuevos beneficiarios elegibles a partir del 1 de enero de 2020, el Plan G ofrece la cobertura estandarizada de Medigap más amplia entre los planes disponibles (ver{' '}
                                        <a href="https://www.medicare.gov/health-drug-plans/medigap/basics/compare-plan-benefits" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">tabla comparativa oficial de Medigap en Medicare.gov</a>
                                        ). Cubre todos los costos de desembolso de bolsillo de Medicare Original, excepto el deducible anual de la Parte B.
                                    </>
                                ) : (
                                    <>
                                        For Medicare beneficiaries newly eligible on or after January 1, 2020, Plan G provides the broadest standardized Medigap benefit structure among available plans (see{' '}
                                        <a href="https://www.medicare.gov/health-drug-plans/medigap/basics/compare-plan-benefits" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov standardized Medigap chart</a>
                                        ). It covers all Original Medicare out-of-pocket costs, excluding only the annual Part B deductible.
                                    </>
                                )}
                            </p>
                            
                            <h3 className="font-bold text-lg text-primary">{isEs ? 'Medigap Plan N: El Equilibrio entre Costo y Cobertura' : 'Medicare Supplement Plan N: Balancing Cost and Coverage'}</h3>
                            <p>
                                {isEs ? (
                                    <>
                                        El Plan N ofrece primas mensuales significativamente más bajas que el Plan G a cambio de copagos estructurados en visitas médicas y servicios de urgencias. No cubre cargos en exceso de la Parte B; puede confirmar si sus médicos aceptan la asignación de Medicare en{' '}
                                        <a href="https://www.medicare.gov/care-compare/" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov Care Compare</a>.
                                    </>
                                ) : (
                                    <>
                                        Plan N offers significantly lower monthly premiums than Plan G in exchange for structured copays for doctor visits and emergency services. It does not cover Part B excess charges; you can confirm whether your physicians accept Medicare assignment on{' '}
                                        <a href="https://www.medicare.gov/care-compare/" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov Care Compare</a>.
                                    </>
                                )}
                            </p>

                            <h3 className="font-bold text-lg text-primary">{isEs ? 'Medigap Plan F: Disponibilidad Limitada' : 'Medicare Supplement Plan F: Limited Availability'}</h3>
                            <p>
                                {isEs 
                                    ? 'El Plan F ya no está disponible para personas que se inscribieron en Medicare por primera vez el 1 de enero de 2020 o después. Si usted ya era elegible antes de esa fecha, aún puede contratarlo, aunque usualmente el Plan G ofrece una mejor relación costo-beneficio debido a que las primas del Plan F tienden a aumentar más rápidamente.'
                                    : 'Plan F is no longer available to individuals who first enrolled in Medicare on or after January 1, 2020. If you were eligible before that date, you may still purchase it, although Plan G typically offers a better cost-benefit ratio as Plan F premiums tend to increase more rapidly.'}
                            </p>
                        </div>
                    </div>

                    {/* Pricing Comparison Table (Refined) */}

                        {/* Medicare Advantage & Part D Standalone Section */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            {/* Medicare Advantage (Part C) Dedicated Card */}
                            <div className="bg-light-gray p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                                <div>
                                     <span className="bg-gray-800 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-3">Medicare Advantage (Parte C)</span>
                                    <h3 className="text-lg font-bold text-primary mb-2">
                                        {isEs ? 'Medicare Advantage: Alternativa de Red Privada' : 'Medicare Advantage: Private Managed Care Alternative'}
                                    </h3>
                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                        {isEs 
                                            ? 'Son planes administrados por aseguradoras privadas aprobadas por CMS que agrupan las Partes A, B y frecuentemente la Parte D (MAPD). Suelen ofrecer primas mensuales bajas o de $0 y beneficios adicionales (dental, visión, gimnasio), operando bajo estructuras de red, topes anuales de bolsillo (MOOP), copagos por servicio y reglas de autorización previa que varían según el diseño del plan, la aseguradora y el condado.'
                                            : 'Private managed-care plans approved by CMS bundling Parts A, B, and often Part D (MAPD). They often feature $0 or low monthly premiums and extra benefits (dental, vision, gym), operating under specific provider networks, annual out-of-pocket maximums (MOOP), service copays, and prior authorization rules that vary by plan design, carrier, and county.'}
                                    </p>
                                </div>
                                <span className="text-xs font-bold text-gray-500 block pt-3 border-t border-gray-200">
                                    {isEs ? '⚠️ Requiere mantener activa la Parte B y abonar su prima estándar.' : '⚠️ Requires maintaining active Part B enrollment and paying its standard premium.'}
                                </span>
                            </div>

                            {/* Part D & Guaranteed Issue Rights Card */}
                            <div className="bg-light-gray p-6 rounded-2xl border border-gray-200 shadow-sm flex flex-col justify-between">
                                <div>
                                    <span className="bg-gray-800 text-white text-xs font-black px-3 py-1 rounded-full uppercase tracking-wider inline-block mb-3">Parte D y Emisión Garantizada</span>
                                    <h3 className="text-lg font-bold text-primary mb-2">
                                        {isEs ? 'Medicamentos (Parte D) y Derechos de Emisión' : 'Part D Rx & Guaranteed Issue Protections'}
                                    </h3>
                                    <p className="text-xs text-gray-600 leading-relaxed mb-4">
                                                {isEs ? (
                                            <>
                                                La Parte D cubre farmacia ambulatoria (tope federal anual de $2,100 en 2026 y $2,400 en 2027 publicado en{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/part-d/basics/costs" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov (Costos Parte D)</a>
                                                ; y el límite máximo legal en red para Advantage fijado por CMS es de $9,250 en 2026 y $9,850 en 2027 según{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/health-plans" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov (Planes de Salud)</a>
                                                , aunque cada plan puede fijar un límite menor). Además, los &quot;Derechos de Emisión Garantizada&quot; le otorgan el derecho legal de contratar Medigap sin cuestionarios médicos durante{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/medigap/ready-to-buy" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">su ventana de 6 meses desde el primer día del mes en que tiene 65 años o más y está inscrito en la Parte B de Medicare</a>.
                                            </>
                                        ) : (
                                            <>
                                                Part D covers outpatient prescriptions ($2,100 federal annual cap in 2026 and $2,400 in 2027 published on{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/part-d/basics/costs" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov (Part D Costs)</a>
                                                ; mandatory CMS MA in-network MOOP ceiling is $9,250 in 2026 and $9,850 in 2027 per{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/health-plans" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">Medicare.gov (Health Plans)</a>
                                                , though individual plans may set lower limits). Meanwhile, Guaranteed Issue Rights grant the legal right to purchase Medigap without medical underwriting during{' '}
                                                <a href="https://www.medicare.gov/health-drug-plans/medigap/ready-to-buy" target="_blank" rel="noopener noreferrer" className="underline font-semibold text-primary">your 6-month MOEP starting the first day of the month in which you are age 65 or older and enrolled in Medicare Part B</a>.
                                            </>
                                        )}
                                    </p>
                                </div>
                                <span className="text-xs font-bold text-emerald-700 block pt-3 border-t border-gray-200">
                                    {isEs ? '🛡️ Protección legal contra denegaciones por condiciones de salud.' : '🛡️ Legal protection against health-based denials.'}
                                </span>
                            </div>
                        </div>

                        <div className="overflow-x-auto my-6 bg-white rounded-2xl border border-gray-200 shadow-sm">
                            <table className="w-full text-left border-collapse text-xs md:text-sm">
                                <thead>
                                    <tr className="bg-primary text-white font-bold">
                                        <th className="p-4">{isEs ? 'Beneficio / Cobertura' : 'Benefit / Feature'}</th>
                                        <th className="p-4">{isEs ? 'Medigap Plan G' : 'Medigap Plan G'}</th>
                                        <th className="p-4">{isEs ? 'Medigap Plan N' : 'Medigap Plan N'}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    <tr className="hover:bg-gray-50">
                                        <td className="p-4 font-bold text-primary">{isEs ? 'Deducible de Hospital Parte A ($1,736 en 2026; $1,776 en 2027)' : 'Part A Hospital Deductible ($1,736 in 2026; $1,776 in 2027)'}</td>
                                        <td className="p-4 text-emerald-700 font-bold">{isEs ? 'Cubierto 100%' : '100% Covered'}</td>
                                        <td className="p-4 text-emerald-700 font-bold">{isEs ? 'Cubierto 100%' : '100% Covered'}</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="p-4 font-bold text-primary">{isEs ? 'Coseguro del 20% Parte B' : 'Part B 20% Coinsurance'}</td>
                                        <td className="p-4 text-emerald-700 font-bold">{isEs ? 'Cubierto 100%' : '100% Covered'}</td>
                                        <td className="p-4 text-amber-700 font-medium">{isEs ? 'Copago hasta $20 por consulta / $50 en ER' : 'Up to $20 copay / $50 ER copay'}</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="p-4 font-bold text-primary">{isEs ? 'Deducible Anual Parte B ($283 en 2026; $292 en 2027 · prima estándar 2027: $209.40/mes)' : 'Part B Annual Deductible ($283 in 2026; $292 in 2027 · $209.40/mo 2027 std. premium)'}</td>
                                        <td className="p-4 text-rose-700 font-medium">{isEs ? 'No cubierto (Por Ley)' : 'Not Covered (By Law)'}</td>
                                        <td className="p-4 text-rose-700 font-medium">{isEs ? 'No cubierto (Por Ley)' : 'Not Covered (By Law)'}</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="p-4 font-bold text-primary">{isEs ? 'Cargos en Exceso de la Parte B' : 'Part B Excess Charges'}</td>
                                        <td className="p-4 text-emerald-700 font-bold">{isEs ? 'Cubierto 100%' : '100% Covered'}</td>
                                        <td className="p-4 text-rose-700 font-medium">{isEs ? 'No cubierto (Hasta 15% extra)' : 'Not Covered (Up to 15% extra)'}</td>
                                    </tr>
                                    <tr className="hover:bg-gray-50">
                                        <td className="p-4 font-bold text-primary">
                                            {isEs ? 'Rango de Primas Mensuales Ilustrativo*' : 'Illustrative Monthly Premium Range*'}
                                            <span className="block text-xs font-normal text-gray-500 mt-0.5">
                                                {isEs ? '(Ejemplo de muestra referencial)' : '(Sample illustrative reference)'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-gray-700 font-medium">
                                            <span className="font-semibold text-gray-900">$140 – $185 / mes*</span>
                                            <span className="block text-xs text-gray-500 mt-0.5 font-normal">
                                                {isEs ? 'Ejemplo ilustrativo (Edad 65, no fumador)' : 'Illustrative example (Age 65, non-smoker)'}
                                            </span>
                                        </td>
                                        <td className="p-4 text-emerald-800 font-bold">
                                            <span className="font-semibold text-emerald-900">$100 – $145 / mes*</span>
                                            <span className="block text-xs text-emerald-700 mt-0.5 font-normal">
                                                {isEs ? 'Estimación ilustrativa de diferencia: ~$30–$50/mes menos que el ejemplo de Plan G' : 'Illustrative estimate: ~$30–$50/mo lower than Plan G sample'}
                                            </span>
                                        </td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>

                        {/* Official CMS & Medicare Source Box */}
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 my-4 text-xs text-slate-700 leading-relaxed">
                            <p className="font-bold text-primary mb-1">
                                {isEs ? 'Fuentes Oficiales de Cifras 2026–2027 (CMS y Medicare):' : 'Official Sources for 2026–2027 Medicare Figures:'}
                            </p>
                            <p>
                                {isEs ? (
                                    <>
                                        Deducible Parte A ($1,736 en 2026; $1,776 en 2027), deducible anual Parte B ($283 en 2026; $292 en 2027) y prima estándar Parte B ($202.90/mes en 2026; $209.40/mes en 2027) verificados en la{' '}
                                        <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Hoja Informativa CMS 2027 (Partes A y B)</a>
                                        ; tope anual de Parte D ($2,100 en 2026; $2,400 en 2027) en{' '}
                                        <a href="https://www.medicare.gov/health-drug-plans/part-d/basics/costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov (Costos Parte D)</a>
                                        ; y límite máximo en red Advantage ($9,250 en 2026; $9,850 en 2027) en{' '}
                                        <a href="https://www.medicare.gov/basics/costs/medicare-costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov (Costos de Medicare)</a>.
                                    </>
                                ) : (
                                    <>
                                        Part A deductible ($1,736 in 2026; $1,776 in 2027), Part B annual deductible ($283 in 2026; $292 in 2027), and Part B standard premium ($202.90/mo in 2026; $209.40/mo in 2027) verified via the{' '}
                                        <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">CMS 2027 Parts A &amp; B Fact Sheet</a>
                                        ; Part D prescription cap ($2,100 in 2026; $2,400 in 2027) via{' '}
                                        <a href="https://www.medicare.gov/health-drug-plans/part-d/basics/costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov (Part D Costs)</a>
                                        ; and mandatory Advantage in-network MOOP ceiling ($9,250 in 2026; $9,850 in 2027) via{' '}
                                        <a href="https://www.medicare.gov/basics/costs/medicare-costs" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov (Medicare Costs)</a>.
                                    </>
                                )}
                            </p>
                        </div>

                        {/* Medicare Rate Disclosure & Mandatory Pricing Factors */}
                        <div className="bg-amber-50/80 border border-amber-200/90 rounded-xl p-4 md:p-5 my-5 text-xs text-amber-950 shadow-xs">
                            <div className="flex items-start gap-2.5">
                                <span className="text-amber-700 font-bold text-base leading-none mt-0.5" aria-hidden="true">ℹ</span>
                                <div className="space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h3 className="font-bold text-amber-950 text-xs md:text-sm">
                                            {isEs 
                                                ? '*Aviso Legal y Factores de Tarificación de Medigap en Florida:' 
                                                : '*Pricing Disclaimer & Medigap Rating Factors in Florida:'}
                                        </h3>
                                        <span className="inline-block px-2.5 py-0.5 bg-amber-100/90 text-amber-900 text-xs font-semibold rounded border border-amber-300/60">
                                            {isEs ? 'Actualizado: 20 Nov 2026' : 'Updated: Nov 20, 2026'}
                                        </span>
                                    </div>
                                    <p className="leading-relaxed text-gray-800 font-medium">
                                        {isEs 
                                            ? '“Rangos de primas únicamente ilustrativos. Las primas reales varían por código postal, edad, aseguradora, método de tarificación y elegibilidad. Solicite una comparación personalizada.”' 
                                            : '“Illustrative premium ranges only. Actual premiums vary by ZIP code, age, carrier, rating method and eligibility. Request a personalized comparison.”'}
                                    </p>
                                    <p className="leading-relaxed text-gray-700">
                                        {isEs ? (
                                            <>
                                                Las primas de Medicare Suplementario (Medigap) <strong>no constituyen una tarifa general ni uniforme</strong> para el estado de Florida. El costo real de una póliza puede variar según:
                                                <span className="font-semibold text-gray-900"> código postal (ZIP), edad, método de tarificación actuarial (Attained-Age vs. Issue-Age), compañía aseguradora (carrier), descuentos por convivencia en el hogar (household discounts), evaluación médica (underwriting) y área geográfica</span>.
                                            </>
                                        ) : (
                                            <>
                                                Medicare Supplement (Medigap) premiums <strong>do not represent a uniform or statewide general rate</strong> across Florida. Actual policy costs vary based on:
                                                <span className="font-semibold text-gray-900"> ZIP code, age, rating method (such as Attained-Age vs. Issue-Age), insurance carrier, household discounts, health underwriting, and geographic area</span>.
                                            </>
                                        )}
                                    </p>
                                    <p className="text-gray-600 italic">
                                        {isEs 
                                            ? 'Fuente y Fecha: Las cifras anteriores ($140–$185/mes para Plan G y $100–$145/mes para Plan N) son únicamente ejemplos ilustrativos referenciales basados en registros públicos de muestra de aseguradoras para condados seleccionados de Florida Central (revisión al 20 de noviembre de 2026) para una persona de 65 años no fumadora, antes de aplicar posibles descuentos de hogar.' 
                                            : 'Source & Date: The sample figures shown above ($140–$185/mo for Plan G and $100–$145/mo for Plan N) are strictly illustrative examples based on public sample carrier filings across selected Central Florida ZIP codes (reviewed November 20, 2026) for a 65-year-old non-smoker applicant prior to household discounts.'}
                                    </p>
                                    <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-amber-200/70 mt-2">
                                        <p className="font-bold text-primary text-xs md:text-sm">
                                            {isEs 
                                                ? '“Rangos de primas únicamente ilustrativos. Las primas reales varían por código postal, edad, aseguradora, método de tarificación y elegibilidad. Solicite una comparación personalizada.”' 
                                                : '“Illustrative premium ranges only. Actual premiums vary by ZIP code, age, carrier, rating method and eligibility. Request a personalized comparison.”'}
                                        </p>
                                        <a 
                                            href={isEs ? '/es/contacto' : '/contact'}
                                            onClick={(e) => {
                                                e.preventDefault();
                                                onOpenQuote();
                                            }}
                                            className="inline-flex items-center justify-center whitespace-nowrap font-bold text-xs lg:text-sm bg-primary hover:bg-primary/90 text-white px-4 py-2.5 rounded-lg transition-colors shadow-xs"
                                        >
                                            {isEs ? 'Solicitar Comparación Personalizada' : 'Request Personalized Comparison'}
                                        </a>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Special Protections & Trial Rights */}
                    <div className="bg-emerald-50/80 p-6 md:p-8 rounded-2xl border border-emerald-200">
                        <h2 className="text-2xl md:text-3xl font-black font-heading text-emerald-950 mb-3">
                            {isEs ? 'Derechos de Prueba (Trial Rights) y Cambio de Plan en Florida' : 'Medicare Advantage Trial Rights & Medigap Switch Protections'}
                        </h2>
                        <p className="text-emerald-900 text-xs md:text-sm leading-relaxed mb-4">
                            {isEs 
                                ? 'Muchos residentes de Florida prueban un plan Medicare Advantage y luego descubren retrasos en autorizaciones previas o denegaciones de especialistas. La ley federal otorga "Derechos de Prueba" especiales:'
                                : 'Many Florida seniors try Medicare Advantage only to experience prior authorization delays or network exclusions. Federal law provides specific "Trial Rights" to protect you:'}
                        </p>
                        <ul className="space-y-2 text-xs md:text-sm text-emerald-900 list-disc pl-5">
                            <li>
                                <strong>{isEs ? 'Prueba por primera vez (Primeros 12 meses):' : 'First-time Trial Right (First 12 months):'}</strong> {isEs ? 'Si se inscribe en Medicare Advantage al cumplir 65 años y decide cambiarse dentro de los primeros 12 meses, tiene derecho garantizado de volver a Medigap sin preguntas médicas.' : 'If you join Medicare Advantage when first eligible at 65, you can drop it within 12 months and switch to Medigap with guaranteed issue.'}
                            </li>
                            <li>
                                <strong>{isEs ? 'Pérdida de cobertura de red o mudanza:' : 'Network Changes or Relocation:'}</strong> {isEs ? 'Si su plan Advantage abandona su condado en Florida o usted se muda fuera del área de servicio, califica para un Período Especial para comprar Medigap.' : 'If your Advantage plan leaves your Florida county or you relocate out of state, you trigger a Special Enrollment Period for Medigap.'}
                            </li>
                        </ul>
                    </div>

                    {/* Side-by-Side Comparison: Medigap Plan G vs Plan N vs Medicare Advantage */}
                    <div className="bg-white border border-gray-200 rounded-2xl p-6 md:p-8 shadow-sm">
                        <h2 className="text-2xl font-black font-heading text-primary mb-2">
                            {isEs ? 'Comparación Exhaustiva: Medigap Plan G vs Plan N vs Advantage' : 'Detailed Comparison: Medigap Plan G vs Plan N vs Medicare Advantage'}
                        </h2>
                        <p className="text-xs text-gray-600 mb-6">
                            {isEs ? 'Analice las diferencias operativas y financieras antes de tomar su decisión de inscripción en Florida.' : 'Examine the key coverage and cost differences before finalizing your Florida Medicare choice.'}
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs md:text-sm text-gray-700">
                                <thead className="bg-primary text-white text-xs uppercase font-bold">
                                    <tr>
                                        <th className="p-3.5 rounded-tl-xl">{isEs ? 'Característica' : 'Feature'}</th>
                                        <th className="p-3.5 bg-primary text-accent font-black">Medigap Plan G</th>
                                        <th className="p-3.5">Medigap Plan N</th>
                                        <th className="p-3.5 rounded-tr-xl bg-gray-800">Advantage (Parte C)</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 font-medium">
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Red de Médicos' : 'Doctor Network'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold text-xs">{isEs ? 'Cualquier proveedor nacional que acepte Medicare' : 'Any provider nationwide accepting Medicare'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold text-xs">{isEs ? 'Cualquier proveedor nacional que acepte Medicare' : 'Any provider nationwide accepting Medicare'}</td>
                                        <td className="p-3.5 text-amber-700 font-bold">{isEs ? 'Red del Plan (HMO/PPO)' : 'Plan Network (HMO/PPO)'}</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Referidos para Especialistas' : 'Specialist Referrals'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? 'Nunca requeridos' : 'Never required'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? 'Nunca requeridos' : 'Never required'}</td>
                                        <td className="p-3.5 text-gray-600">{isEs ? 'Frecuente en HMOs' : 'Often required in HMOs'}</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Deducible de Hospital Parte A' : 'Part A Hospital Deductible'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? '$0 (100% Cubierto)' : '$0 (100% Covered)'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? '$0 (100% Cubierto)' : '$0 (100% Covered)'}</td>
                                        <td className="p-3.5 text-gray-600">{isEs ? 'Copagos diarios según cada plan' : 'Plan-specific daily copays'}</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Copago por Visita Médica' : 'Doctor Office Copays'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? '$0 (Tras deducible B)' : '$0 (After Part B deductible)'}</td>
                                        <td className="p-3.5 text-amber-700 font-bold">{isEs ? 'Hasta $20 por consulta' : 'Up to $20 per visit'}</td>
                                        <td className="p-3.5 text-gray-600">{isEs ? 'Copagos variables por visita según el plan' : 'Plan-specific copays per visit'}</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Cargos en Exceso Parte B' : 'Part B Excess Charges'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? '100% Cubierto' : '100% Covered'}</td>
                                        <td className="p-3.5 text-gray-500">{isEs ? 'No Cubierto' : 'Not Covered'}</td>
                                        <td className="p-3.5 text-gray-500">{isEs ? 'N/A (Sujeto a red)' : 'N/A (Subject to plan network)'}</td>
                                    </tr>
                                    <tr>
                                        <td className="p-3.5 font-bold">{isEs ? 'Predecibilidad Financiera' : 'Financial Predictability'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? 'Máxima (Sin sorpresas)' : 'High (Minimal surprise bills)'}</td>
                                        <td className="p-3.5 text-emerald-700 font-bold">{isEs ? 'Muy Alta' : 'High (Small copays)'}</td>
                                        <td className="p-3.5 text-amber-700 font-bold">{isEs ? 'Variable según uso y plan' : 'Variable by plan & usage'}</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Timeline & Important Enrollment Dates in Florida */}
                    <div className="bg-light-gray p-6 md:p-8 rounded-2xl border border-gray-200 space-y-6">
                        <h2 className="text-2xl font-black font-heading text-primary">
                            {isEs ? 'Fechas Clave de Inscripción de Medicare en Florida' : 'Key Florida Medicare Enrollment Windows'}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
                            <div className="bg-white p-5 rounded-xl border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block mb-1">IEP</span>
                                <h3 className="font-bold text-primary mb-2 text-sm">{isEs ? 'Período Inicial (7 Meses)' : 'Initial Enrollment (7 Months)'}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                    {isEs 
                                        ? 'Comienza 3 meses antes de cumplir 65 años, incluye el mes de su cumpleaños y termina 3 meses después. Es el momento perfecto para solicitar Partes A y B.' 
                                        : 'Begins 3 months before your 65th birthday month, includes your birthday month, and extends 3 months after.'}
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-xl border border-slate-200">
                                <span className="text-xs font-bold text-secondary block mb-1">MOEP</span>
                                <h3 className="font-bold text-primary mb-2 text-sm">{isEs ? 'Ventana Abierta de Medigap' : 'Medigap Open Enrollment'}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                    {isEs 
                                        ? '6 meses continuos desde el primer día del mes en que tiene 65 años o más y está inscrito en la Parte B de Medicare. Inmunidad total contra cuestionarios médicos de salud y emisión garantizada.' 
                                        : '6-month window starting on the first day of the month in which you are age 65 or older and enrolled in Medicare Part B. Guaranteed acceptance with zero medical underwriting.'}
                                </p>
                            </div>

                            <div className="bg-amber-50/70 p-5 rounded-xl border border-amber-300">
                                <span className="text-xs font-black text-amber-900 block mb-1">
                                    {isEs ? 'OEP 2027 · Próximo' : '2027 OEP · Upcoming'}
                                </span>
                                <h3 className="font-bold text-primary mb-2 text-sm">
                                    {isEs ? 'Advantage OEP (1 Ene – 31 Mar 2027)' : 'Advantage OEP (Jan 1 – Mar 31, 2027)'}
                                </h3>
                                <p className="text-xs text-gray-700 leading-relaxed">
                                    {isEs 
                                        ? 'Exclusivo para afiliados actuales de Medicare Advantage: permite hacer un único cambio a otro plan Advantage o volver a Medicare Original con Parte D.' 
                                        : 'Exclusively for current Medicare Advantage enrollees: allows one switch to another Advantage plan or back to Original Medicare with Part D.'}
                                </p>
                            </div>

                            <div className="bg-white p-5 rounded-xl border border-slate-200">
                                <span className="text-xs font-bold text-slate-500 block mb-1">AEP</span>
                                <h3 className="font-bold text-primary mb-2 text-sm">{isEs ? 'Inscripción Anual (15 Oct – 7 Dic)' : 'Annual Enrollment (Oct 15 – Dec 7)'}</h3>
                                <p className="text-xs text-gray-600 leading-relaxed">
                                    {isEs 
                                        ? 'Período anual de otoño (el ciclo para 2027 cerró el 7 de diciembre de 2026) para modificar planes Parte D o Advantage del año siguiente.' 
                                        : 'Annual fall window (2027 cycle closed Dec 7, 2026) to join, drop, or switch Medicare Advantage and Part D plans for the upcoming year.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="-mx-4 md:-mx-6">
                        <CoverageEstimator
                            language={language}
                            initialMode="medigap"
                            onRequestComparison={(product, summary) => {
                                navigateToQuotePage(language, {
                                    product,
                                    mode: 'message',
                                    summary,
                                    scrollToForm: true,
                                });
                            }}
                        />
                    </div>

                    {/* Interactive FAQ Section with Schema */}
                    <div>
                        <h2 className="text-2xl md:text-3xl font-black font-heading text-primary mb-6">
                            {isEs ? 'Preguntas Frecuentes sobre Medicare en Florida' : 'Frequently Asked Questions About Florida Medicare'}
                        </h2>
                        <div className="space-y-4">
                            {faqs.map((faq, index) => {
                                const isOpen = openFaq === index;
                                return (
                                    <div 
                                        key={index} 
                                        className="border border-gray-200 rounded-2xl overflow-hidden transition-all bg-white shadow-sm"
                                    >
                                        <button
                                            onClick={() => setOpenFaq(isOpen ? null : index)}
                                            className="w-full text-left p-5 md:p-6 font-bold text-primary hover:text-secondary flex justify-between items-center gap-4 cursor-pointer focus:outline-none"
                                        >
                                            <span className="text-base md:text-lg">{faq.q}</span>
                                            <span className="text-2xl font-black text-[#8A6000] shrink-0">
                                                {isOpen ? '−' : '+'}
                                            </span>
                                        </button>
                                        {isOpen && (
                                            <div className="p-5 md:p-6 pt-0 text-gray-600 text-sm leading-relaxed border-t border-gray-100 bg-light-gray/50">
                                                {faq.a}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Broker Callout */}
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="space-y-2 text-center md:text-left">
                            <h3 className="text-xl font-black font-heading text-primary">
                                {isEs ? '¿Necesita ayuda para analizar sus medicamentos y médicos en Florida?' : 'Need personalized carrier comparison for your Florida zipcode?'}
                            </h3>
                            <p className="text-sm text-gray-700">
                                {isEs 
                                    ? 'Como corredor independiente licenciado en Florida (NPN 21228432), comparo planes disponibles entre aseguradoras como Mutual of Omaha, Aetna, Cigna, Humana y UnitedHealthcare sin costo para usted (la aseguradora emisora paga la compensación del broker tras la inscripción, sin recargos ni variación en su prima).' 
                                    : 'As a licensed independent broker in Florida (NPN 21228432), I compare plans across carriers including Mutual of Omaha, Aetna, Cigna, Humana, and UnitedHealthcare with zero consulting fees (brokers are compensated by the issuing insurer upon enrollment at no extra charge to you, and regulated Medicare premiums remain identical).'}
                            </p>
                        </div>
                        <button
                            onClick={onOpenQuote}
                            className="bg-primary text-white hover:bg-secondary text-xs font-black uppercase tracking-widest px-6 py-3.5 rounded-xl transition-all whitespace-nowrap shadow cursor-pointer"
                        >
                            {isEs ? 'Obtener Mi Comparación de Medicare' : 'Get My Medicare Comparison'}
                        </button>
                    </div>

                    {/* Official CMS Medicare Marketing Compliance Disclaimer */}
                    <div className="bg-slate-100 border border-slate-300 rounded-xl p-5 text-xs text-slate-600 leading-relaxed space-y-2">
                        <p className="font-bold text-slate-800 uppercase tracking-wider">
                            {isEs ? 'Aviso Legal de Cumplimiento CMS Medicare' : 'Official CMS Medicare Compliance Disclaimer'}
                        </p>
                        <p>
                            {isEs ? (
                                <>
                                    No ofrecemos todos los planes disponibles en su área. Actualmente representamos a múltiples organizaciones (incluyendo Mutual of Omaha, Aetna, Cigna, Humana y UnitedHealthcare, según disponibilidad por condado) que ofrecen productos en su zona. Comuníquese con{' '}
                                    <a href="https://www.medicare.gov/" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov</a>, al 1-800-MEDICARE o con su Programa Estatal de Asistencia sobre Seguros de Salud (SHIP) local para obtener información sobre todas sus opciones. Fuente oficial de cifras 2027:{' '}
                                    <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Hoja Informativa CMS 2027 (Partes A y B)</a>. AHB Insurance Solutions y el corredor Andrés H. Bozo (NPN 21228432) son independientes y no están afiliados ni respaldados por el gobierno de los EE. UU. o el programa federal de Medicare.
                                </>
                            ) : (
                                <>
                                    We do not offer every plan available in your area. Currently we represent multiple organizations (including Mutual of Omaha, Aetna, Cigna, Humana, and UnitedHealthcare, subject to county availability) which offer products in your area. Please contact{' '}
                                    <a href="https://www.medicare.gov/" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">Medicare.gov</a>, 1-800-MEDICARE, or your local State Health Insurance Program (SHIP) to get information on all of your options. Official 2027 cost figures source:{' '}
                                    <a href="https://www.cms.gov/newsroom/fact-sheets/2027-medicare-parts-b-premiums-deductibles" target="_blank" rel="noopener noreferrer" className="underline font-bold text-primary">CMS 2027 Parts A &amp; B Fact Sheet</a>. AHB Insurance Solutions and broker Andres H. Bozo (NPN 21228432) are independent and not connected with or endorsed by the U.S. government or the federal Medicare program.
                                </>
                            )}
                        </p>
                    </div>
            </section>

            {/* Internal Cross-Linking to Other Services */}
            <RelatedServices currentService="medicare" language={language} />
        </div>
    );
};
export default MedicarePage;

