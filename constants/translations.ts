import type { TranslationContent, Language } from '../types';

export const translations: Record<Language, TranslationContent> = {
  en: {
    meta: {
      title: "Florida Medicare, Burial & IUL Insurance | AHB Solutions",
      description: "Compare Florida Medicare Supplement, Burial ($5K-$35K) & IUL plans with licensed broker Andres Bozo (NPN 21228432). Free, no-obligation quote. Bilingual help!"
    },
    common: {
      npnTooltip: "National Producer Number - A unique NAIC identifier for licensed insurance professionals."
    },
    header: {
      nav: {
        solutions: "SOLUTIONS",
        expertise: "EXPERTISE",
        benefits: "BENEFITS",
        results: "RESULTS",
        getQuote: "Request Free Quote",
        services: "SOLUTIONS",
        about: "EXPERTISE",
        whyUs: "BENEFITS",
        testimonials: "RESULTS",
        contact: "Request Free Quote",
      },
      language: "Español",
    },
    hero: {
      heading: "Medicare, Final Expense & Indexed Universal Life (IUL) Insurance in Florida",
      subheading: "At AHB Insurance Solutions, we represent you, not the insurance companies. As independent licensed brokers, we compare available options from multiple insurance carriers to find the perfect plan for your unique needs. With Medigap, you can generally see any healthcare provider nationwide who accepts Medicare, subject to Medicare and Medigap rules. Our Final Expense options include permanent whole life policies from $5,000 to $35,000, including policies that may offer level premiums subject to contract terms. We also offer fixed and fixed indexed annuity strategies designed to provide contract-based interest-crediting and income options without directly investing premiums in the stock market.",
      cta: "Request Free 2027 Quote & Eligibility ➔",
      trustText: "🔒 Licensed Professional | NPN: 21228432 | Florida Licensed Broker"
    },
    cta: {
      medicare: "Request a Medicare Plan Comparison",
      finalExpense: "Get Final Expense Quote",
      iul: "Request IUL Analysis",
      annuities: "Review Retirement Income Options",
      general: "Schedule Free Consultation"
    },
    keyTakeaways: {
      title: "Key Takeaways",
      items: [
        { label: "Medicare Experts", value: "Custom A/B/C/D guidance." },
        { label: "Burial Protection", value: "Simplified issue and guaranteed options." },
        { label: "IUL Growth", value: "Tax-advantaged retirement strategies." },
        { label: "Licensed Carriers", value: "We compare available options for your goals." }
      ]
    },
    services: {
      title: "Our Specialized Solutions",
      items: [
        {
          icon: "M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Medicare Supplement Plans",
          description: "Confused by Medicare Parts A, B, C, and D? We break down your options clearly. You get maximum health benefits with lower out-of-pocket bills.",
          highlight: "Compare statewide Medigap quotes in minutes.",
        },
        {
          icon: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z",
          title: "Senior Burial Coverage",
          description: "Protect your loved ones from high funeral bills. Compare affordable final expense policies across Tampa, Miami, Orlando, and nearby counties.",
          highlight: "Guaranteed acceptance options — even with past health issues.",
        },
        {
          icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
          title: "Indexed Universal Life (IUL)",
          description: "Indexed Universal Life insurance offers more than a death benefit. It's a powerful tool to grow tax-advantaged cash value for a worry-free retirement.",
          highlight: "Build a legacy that grows over time."
        },
        {
          icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Term & Whole Life",
          description: "From simple term life to permanent whole life protection. We help you choose the policy that fits your budget and goals.",
        },
        {
          icon: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Annuities",
          description: "Never outlive your money. We design guaranteed income streams to ensure you enjoy your golden years without financial stress.",
        },
        {
          icon: "M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Dental, Vision & Hearing",
          description: "Essential care for a full life. Our supplemental plans cover what original Medicare doesn't, keeping your senses sharp and smile bright.",
          highlight: "Complete coverage for your quality of life."
        },
      ],
    },
    whyChooseUs: {
      title: "The AHB Advantage",
      items: [
        {
          icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "10+ Years Expertise",
          description: "A decade of helping seniors navigate the complex insurance landscape.",
        },
        {
          icon: "M12 6.252a5.752 5.752 0 010 11.504A5.752 5.752 0 0112 6.252z",
          title: "Client-First Ethics",
          description: "As your broker, my only loyalty is to you and your best interests.",
        },
        {
          icon: "M3.75 21h16.5M4.5 3h15M5.25 3v18M18.75 3v18M9 6.75h6.375M9 12h6.375M9 17.25h6.375M12 21V3",
          title: "Licensed FL Carriers",
          description: "We compare available options based on your needs, eligibility, budget and coverage goals.",
        },
        {
          icon: "M3 5h12M9 3v2m0 10v2m5.618-4.591A8.966 8.966 0 0118 21l-3.09-3.09m-1.5-1.5l-3.09 3.09A8.966 8.966 0 013 11.008l3.09-3.09m-1.5-1.5l3.09 3.09",
          title: "Bilingual Service",
          description: "Spanish or English? We speak your language to ensure total clarity.",
        },
      ],
    },
    aboutUs: {
      badge: "TRUSTED ADVISOR",
      identityBadge: "Licensed Agent | NPN: 21228432",
      title: "Our Mission: Protecting Your Legacy",
      paragraph1: "Founded on the principles of honesty and transparency, AHB Insurance Solutions was established by <strong>Andres H Bozo</strong>, a <strong>Licensed Broker (NPN: 21228432)</strong>. After seeing many seniors struggle with confusing paperwork and rising costs, Andres committed to creating a brokerage that simplifies the process while maximizing protection.",
      paragraph2: "We specialize in the products that matter most to you as you plan for the future. Whether it's finding the right Medicare Advantage plan, securing a Final Expense policy to protect your children from funeral costs, or using an IUL for tax-advantaged retirement wealth strategies, we have the expertise to guide you.",
      paragraph3: "At AHB, you are never just a policy number. You are a neighbor, a friend, and a partner. We work with multiple Florida-licensed carriers (such as Mutual of Omaha, Aetna, Cigna, Humana, UnitedHealthcare, Foresters, and Corebridge) to find the plan that is right for your budget and health.",
      imageAlt: "Andres H. Bozo, licensed Florida insurance broker NPN 21228432, providing expert guidance for Medicare, Final Expense, and IUL.",
      statsYears: "Years of Experience",
      statsCompanies: "Broker Advisory Fee",
      statsService: "Bilingual Support"
    },
    authoritativeLinks: {
      title: "Authoritative Resources & Compliance",
      description: "For your protection and to help you make informed decisions, we provide direct access to official government resources and licensing verification.",
      items: [
        { label: "Medicare.gov", source: "Official U.S. Government Site", url: "https://www.medicare.gov" },
        { label: "Social Security Administration", source: "SSA.gov Official Site", url: "https://www.ssa.gov" },
        { label: "Florida Dept. of Financial Services", source: "Search NPN 21228432 License", url: "https://licenseesearch.fldfs.com/" }
      ]
    },
    testimonials: {
      title: "Our Client Service Standards",
      label: "Service Commitment",
      items: [
        {
          quote: "Every consultation begins with a clear, side-by-side review of plan benefits, out-of-pocket limits, and carrier underwriting rules—with zero broker fees to you.",
          author: "Unbiased Comparisons",
          location: "Standard 01 · Transparency",
        },
        {
          quote: "Before recommending any Medicare Advantage or Part D plan, we verify your doctors, preferred pharmacies, and current prescriptions against official plan formularies.",
          author: "Doctor & Rx Verification",
          location: "Standard 02 · Precision",
        },
        {
          quote: "We explain every policy provision—including deductibles, waiting periods, policy charges, and surrender schedules—in plain English or Spanish before you apply.",
          author: "Bilingual Contract Clarity",
          location: "Standard 03 · Education",
        },
        {
          quote: "After enrollment, we remain your local point of contact for carrier questions, Annual Enrollment Period (AEP) checks, and ongoing policy adjustments.",
          author: "Year-Round Local Advocacy",
          location: "Standard 04 · Continuity",
        },
      ],
    },
    trustBadges: {
        title: "Advanced Security & Reliability",
        items: [
            {
                icon: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.956 11.956 0 013.586 21a11.956 11.956 0 0110.434-18.286z",
                title: "Cloud-Optimized Infrastructure",
                description: "Protected by enterprise-grade CDN for high availability and global performance."
            },
            {
                icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                title: "256-bit SSL Protection",
                description: "Your information is transmitted with industry-standard bank-level encryption."
            },
            {
                icon: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
                title: "Licensed Professional",
                description: "Verified NPN 21228432. Certified to provide personalized and independent quotes."
            }
        ]
    },
    contactForm: {
      mainTitle: "Check Your 2027 Eligibility. Answer 3 quick questions to see your rates.",
      licenseInfo: "Licensed Florida Broker | Florida DFS License / NPN: 21228432",
      secureConnection: "Secured by Advanced CDN",
      steps: {
        1: {
          question: "Which protection is most important to you?",
          options: {
            funeral: "Medicare Supplements",
            medicare: "Final Expense / Burial",
            retirement: "IUL / Retirement Savings",
            dental: "Dental, Vision & Hearing"
          }
        },
        2: {
          question: "What is your current age?",
          options: {
            range1: "50 to 64",
            range2: "65 to 75",
            range3: "76 or older"
          }
        },
        3: {
          title: "Good news! You likely qualify for specialized savings.",
          question: "Where should we send your personalized quote?",
          inputs: {
            name: "Full Name",
            phone: "Phone Number",
            email: "Email Address"
          },
          legalText: 'By clicking "GET MY FREE QUOTE", I consent to be contacted via phone, SMS, or email by AHB Insurance Solutions. This may include automated technology. Standard rates apply. No purchase necessary.',
          submit: "GET MY FREE QUOTE ➔"
        }
      },
      errors: {
        nameRequired: "Please enter your full name.",
        nameLength: "Name is too short.",
        emailRequired: "Email is required.",
        emailInvalid: "Invalid email format.",
        phoneInvalid: "Invalid USA phone number."
      },
      successMessage: "Success! An expert advisor is preparing your quotes and will reach out shortly.",
      errorMessage: "Transmission error. Please try again or call us directly.",
      backButton: "Back",
      stepLabel: "Step"
    },
    editorialPolicy: {
      title: "Editorial Policy",
      commitmentTitle: "Our Commitment to Accuracy",
      commitmentText: "All content is reviewed by licensed insurance professionals to ensure it adheres to current regulations, including CMS guidelines. We strive to provide up-to-date information that helps our clients make informed decisions about their financial and health security.",
      independenceTitle: "Independence",
      independenceText: "We are an independent insurance agency. Our recommendations are based on client needs, eligibility, and objective comparisons of available carriers, not on corporate pressure or sales quotas.",
      intro: "At AHB Insurance Solutions, we are committed to providing transparent, accurate, and expert-driven information regarding Medicare, Final Expense, and life insurance."
    },
    footer: {
        companyName: "AHB Insurance Solutions LLC",
        description: "Your independent partner for a secure and dignified retirement.",
        licenseInfo: "Licensed Florida Broker | Florida DFS License / NPN: 21228432",
        linksTitle: "Quick Links",
        links: {
            services: "Services",
            about: "Our Story",
            whyUs: "Why AHB",
            testimonials: "Reviews",
            contact: "Talk With Andres",
            privacy: "Privacy Policy",
            terms: "Terms of Service"
        },
        contactTitle: "Get in Touch",
        followUsTitle: "Connect",
        address: "5500 SW Archer Road, Ste H103\nGainesville, FL 32607, USA",
        phone: "+1-352-225-8389",
        email: "andreshbozo@ahbinsurancesolutions.com",
        whatsapp: "Chat on WhatsApp",
        facebook: "Facebook",
        instagram: "Instagram",
        secureConnection: "Advanced CDN & SSL Encryption",
        copyright: "© 2026 AHB Insurance Solutions LLC. All Rights Reserved. Licensed Independent Broker NPN: 21228432.",
        cmsDisclaimer: "Medicare Disclaimer: We do not offer every plan available in your area. Currently we represent multiple organizations which offer products in your area. Please contact Medicare.gov, 1-800-MEDICARE, or your local State Health Insurance Program (SHIP) to get information on all of your options."
    },
    whatsappButton: {
        ariaLabel: "Talk With Andres on WhatsApp"
    },
    tapToCallButton: {
        label: "Talk With Andres: +1 (352) 225-8389",
        phone: "+1-352-225-8389"
    }
  },
  es: {
    meta: {
        title: "Seguro Medicare, Entierro e IUL Florida | AHB Broker",
        description: "Compare planes de Medicare, Gastos Finales ($5K-$35K) e IUL en Florida con el broker licenciado Andrés Bozo (NPN 21228432). ¡Cotice gratis sin compromiso!"
    },
    common: {
      npnTooltip: "Número de Productor Nacional - Un identificador único de la NAIC para profesionales de seguros licenciados."
    },
    header: {
      nav: {
        solutions: "SOLUCIONES",
        expertise: "EXPERIENCIA",
        benefits: "BENEFICIOS",
        results: "RESULTADOS",
        getQuote: "Solicitar Cotización",
        services: "SOLUCIONES",
        about: "EXPERIENCIA",
        whyUs: "BENEFICIOS",
        testimonials: "RESULTADOS",
        contact: "Solicitar Cotización",
      },
      language: "English",
    },
    hero: {
      heading: "Medicare, Gastos Finales y Seguro de Vida Universal Indexada (IUL) en Florida",
      subheading: "En AHB Insurance Solutions representamos sus intereses, no a las aseguradoras. Como corredores independientes licenciados en Florida, comparamos opciones disponibles entre múltiples compañías aseguradoras líderes para encontrar el plan idóneo para sus necesidades. Con Medigap, generalmente puede consultar a cualquier proveedor de salud a nivel nacional que acepte Medicare, conforme a las normas de Medicare y Medigap. Nuestras opciones de Gastos Finales incluyen pólizas permanentes de vida entera de $5,000 a $35,000, incluyendo pólizas que pueden ofrecer primas niveladas sujetas a los términos del contrato. También ofrecemos estrategias de anualidades fijas e indexadas diseñadas para brindar acreditación de intereses y opciones de ingresos basadas en contrato sin invertir directamente sus primas en el mercado de valores.",
      cta: "Solicitar Cotización Gratis 2027 ➔",
      trustText: "🔒 Broker Bilingüe Licenciado | NPN: 21228432 | Asesoría Sin Costo"
    },
    cta: {
      medicare: "Solicitar una comparación de planes de Medicare",
      finalExpense: "Solicitar cotización de Gastos Finales",
      iul: "Solicitar análisis de IUL",
      annuities: "Analizar opciones de ingreso para retiro",
      general: "Agendar asesoría gratuita"
    },
    keyTakeaways: {
      title: "Resumen de Valor",
      items: [
        { label: "Expertos Medicare", value: "Guía personalizada Partes A/B/C/D." },
        { label: "Gastos Finales", value: "Opciones de emisión simplificada y garantizada." },
        { label: "Estrategias IUL", value: "Estrategias de retiro con ventajas fiscales." },
        { label: "Aseguradoras Licenciadas", value: "Comparamos opciones autorizadas en Florida." }
      ]
    },
    services: {
      title: "Nuestras Soluciones Especializadas",
      items: [
        {
          icon: "M12 9v6m3-3H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Planes Suplementarios de Medicare en Florida",
          description: "¿Confundido por las partes A, B, C y D? Simplificamos sus opciones para ayudarle a maximizar sus beneficios y minimizar gastos médicos imprevistos.",
          highlight: "Cotizaciones de Medigap en Florida para comparar hoy.",
        },
        {
          icon: "M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z",
          title: "Seguro de Gastos Finales y Entierro en Florida",
          description: "Proteja a su familia de la carga financiera de un funeral. Compare opciones competitivas de seguros de entierros para personas mayores en Miami, Tampa y Orlando.",
          highlight: "Programas con aceptación garantizada — incluso si le han denegado cobertura antes.",
        },
        {
          icon: "M3 13.125C3 12.504 3.504 12 4.125 12h2.25c.621 0 1.125.504 1.125 1.125v6.75C7.5 20.496 6.996 21 6.375 21h-2.25A1.125 1.125 0 013 19.875v-6.75zM9.75 8.625c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125v11.25c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V8.625zM16.5 4.125c0-.621.504-1.125 1.125-1.125h2.25C20.496 3 21 3.504 21 4.125v15.75c0 .621-.504 1.125-1.125 1.125h-2.25a1.125 1.125 0 01-1.125-1.125V4.125z",
          title: "Seguro de Vida Universal Indexado (IUL)",
          description: "El seguro de Vida Universal Indexada es una herramienta poderosa para acumular valor en efectivo con ventajas fiscales para su retiro.",
          highlight: "Construya un legado que crece con el tiempo."
        },
        {
          icon: "M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Vida Término y Permanente",
          description: "Desde protección temporal hasta seguros de vida permanentes. Le ayudamos a elegir la póliza que se ajuste a sus metas.",
        },
        {
          icon: "M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Anualidades",
          description: "Nunca se quede sin dinero. Diseñamos ingresos garantizados para que disfrute su jubilación sin preocupaciones financieras.",
        },
        {
          icon: "M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "Dental, Visión y Audición",
          description: "Cuidado esencial para una vida plena. Nuestros planes cubren lo que Medicare original no cubre.",
          highlight: "Cobertura completa para su calidad de vida."
        },
      ],
    },
    whyChooseUs: {
      title: "La Ventaja AHB",
      items: [
        {
          icon: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
          title: "10+ Años de Experiencia",
          description: "Una década ayudando a la comunidad a navegar el complejo mundo de los seguros.",
        },
        {
          icon: "M12 6.252a5.752 5.752 0 010 11.504A5.752 5.752 0 0112 6.252z",
          title: "Ética de Servicio",
          description: "Como su broker, mi única lealtad es hacia usted y sus mejores intereses.",
        },
        {
          icon: "M3.75 21h16.5M4.5 3h15M5.25 3v18M18.75 3v18M9 6.75h6.375M9 12h6.375M9 17.25h6.375M12 21V3",
          title: "Aseguradoras Licenciadas",
          description: "Comparamos las opciones disponibles según sus necesidades, elegibilidad, presupuesto y objetivos de cobertura.",
        },
        {
          icon: "M3 5h12M9 3v2m0 10v2m5.618-4.591A8.966 8.966 0 0118 21l-3.09-3.09m-1.5-1.5l-3.09 3.09A8.966 8.966 0 013 11.008l3.09-3.09m-1.5-1.5l3.09 3.09",
          title: "Asesoría Bilingüe",
          description: "¿Español o Inglés? Hablamos su idioma para garantizar total claridad.",
        },
      ],
    },
    aboutUs: {
      badge: "ASESOR DE CONFIANZA",
      identityBadge: "Agente Licenciado | NPN: 21228432",
      title: "Nuestra Misión: Proteger su Legado",
      paragraph1: "Fundada bajo principios de honestidad y transparencia, AHB Insurance Solutions fue establecida por <strong>Andres H Bozo</strong>, <strong>Broker Licenciado (NPN: 21228432)</strong>. Al ver a muchas personas mayores luchar con trámites confusos y costos crecientes, Andres se comprometió a simplificar el proceso.",
      paragraph2: "Nos especializamos en los productos que más le importan. Ya sea encontrar el plan de Medicare adecuado, asegurar una póliza de Gastos Finales para proteger a sus hijos, o estructurar un IUL con ventajas fiscales para su estrategia de retiro.",
      paragraph3: "En AHB, usted no es solo un número. Es un vecino y un amigo. Trabajamos con múltiples aseguradoras autorizadas en Florida (como Mutual of Omaha, Aetna, Cigna, Humana, UnitedHealthcare, Foresters y Corebridge) para encontrar el plan adecuado para su presupuesto y salud.",
      imageAlt: "Andres H. Bozo, broker de seguros licenciado en Florida NPN 21228432, asesor especialista en Medicare y Gastos Finales.",
      statsYears: "Años de Experiencia",
      statsCompanies: "Costo de Asesoría",
      statsService: "Atención Bilingüe"
    },
    authoritativeLinks: {
      title: "Recursos Oficiales y Cumplimiento",
      description: "Para su protección y para ayudarle a tomar decisiones informadas, proporcionamos acceso directo a recursos gubernamentales oficiales y verificación de licencias.",
      items: [
        { label: "Medicare.gov", source: "Sitio Oficial del Gobierno de EE.UU.", url: "https://www.medicare.gov" },
        { label: "Admin. del Seguro Social", source: "Sitio Oficial SSA.gov", url: "https://www.ssa.gov" },
        { label: "Depto. de Seguros de Florida", source: "Buscar Licencia NPN 21228432", url: "https://licenseesearch.fldfs.com/" }
      ]
    },
    testimonials: {
      title: "Nuestros Estándares de Servicio",
      label: "Compromiso con el Cliente",
      items: [
        {
          quote: "Cada consulta comienza con una comparativa clara y honesta de beneficios, límites de gasto y reglas de suscripción de cada aseguradora, sin cargos por corretaje.",
          author: "Comparativas Imparciales",
          location: "Estándar 01 · Transparencia",
        },
        {
          quote: "Antes de recomendar un plan Medicare Advantage o Parte D, verificamos sus médicos, farmacias preferidas y lista exacta de recetas en los formularios oficiales.",
          author: "Verificación Médica y Rx",
          location: "Estándar 02 · Precisión",
        },
        {
          quote: "Explicamos cada cláusula de su póliza—deducibles, períodos de espera, costos internos o tablas de rescate—en español o inglés claro antes de enviar su solicitud.",
          author: "Claridad Contractual",
          location: "Estándar 03 · Educación",
        },
        {
          quote: "Después de su inscripción, seguimos siendo su contacto directo en Florida para dudas con la aseguradora, revisiones anuales (AEP) y cambios de cobertura.",
          author: "Acompañamiento Continuo",
          location: "Estándar 04 · Servicio",
        },
      ],
    },
    trustBadges: {
        title: "Seguridad Avanzada y Fiabilidad",
        items: [
            {
                icon: "M9 12.75L11.25 15 15 9.75m-3-7.036A11.956 11.956 0 013.586 21a11.956 11.956 0 0110.434-18.286z",
                title: "Infraestructura Optimizada",
                description: "Protegido por CDN de nivel empresarial para alta disponibilidad y rendimiento global."
            },
            {
                icon: "M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z",
                title: "Protección SSL 256-bit",
                description: "Su información se transmite con encriptación bancaria estándar de la industria."
            },
            {
                icon: "M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.196-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.783-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z",
                title: "Profesional Licenciado",
                description: "Verificado NPN 21228432. Certificado para brindar asesoría honesta e imparcial."
            }
        ]
    },
    contactForm: {
      mainTitle: "Verifique su Elegibilidad 2027. Responda 3 preguntas para ver sus tarifas.",
      licenseInfo: "Corredor Licenciado en Florida | Licencia Florida DFS / NPN: 21228432",
      secureConnection: "Asegurado por Red de Entrega de Contenido (CDN)",
      steps: {
        1: {
          question: "¿Qué protección es más importante para usted?",
          options: {
            funeral: "Suplementos de Medicare",
            medicare: "Gastos Finales / Entierro",
            retirement: "IUL / Ahorro para Retiro",
            dental: "Dental, Visión y Audición"
          }
        },
        2: {
          question: "¿Cuál es su edad actual?",
          options: {
            range1: "50 a 64 años",
            range2: "65 a 75 años",
            range3: "76 años o más"
          }
        },
        3: {
          title: "¡Buenas noticias! Probablemente califica para ahorros especiales.",
          question: "¿A dónde enviamos su cotización personalizada?",
          inputs: {
            name: "Nombre Completo",
            phone: "Teléfono Celular",
            email: "Correo Electrónico"
          },
          legalText: 'Al hacer clic en "SOLICITAR COTIZACIÓN GRATIS", doy mi consentimiento para ser contactado por AHB Insurance Solutions vía teléfono, SMS o email.',
          submit: "SOLICITAR COTIZACIÓN GRATIS ➔"
        }
      },
      errors: {
        nameRequired: "Por favor, ingrese su nombre.",
        nameLength: "El nombre es muy corto.",
        emailRequired: "Correo es obligatorio.",
        emailInvalid: "Formato de correo inválido.",
        phoneInvalid: "Número de teléfono inválido."
      },
      successMessage: "¡Éxito! Un asesor experto está preparando sus cotizaciones y se contactará pronto.",
      errorMessage: "Error de envío. Por favor intente de nuevo o llámenos directamente.",
      backButton: "Atrás",
      stepLabel: "Paso"
    },
    editorialPolicy: {
      title: "Política Editorial",
      commitmentTitle: "Nuestro Compromiso con la Exactitud",
      commitmentText: "Todo el contenido es revisado por profesionales de seguros licenciados para asegurar que cumpla con las regulaciones vigentes, incluyendo las guías de CMS. Nos esforzamos por proporcionar información actualizada que ayude a nuestros clientes a tomar decisiones informadas sobre su seguridad financiera y de salud.",
      independenceTitle: "Independencia",
      independenceText: "Somos una agencia de seguros independiente. Nuestras recomendaciones se basan en las necesidades del cliente, elegibilidad y comparaciones objetivas de las aseguradoras disponibles, no en presiones corporativas o cuotas de venta.",
      intro: "En AHB Insurance Solutions, estamos comprometidos a brindar información transparente, precisa y orientada por expertos sobre Medicare, Gastos Finales y seguros de vida."
    },
    footer: {
        companyName: "AHB Insurance Solutions LLC",
        description: "Su socio independiente para una jubilación segura y digna.",
        licenseInfo: "Corredor Licenciado en Florida | Licencia Florida DFS / NPN: 21228432",
        linksTitle: "Enlaces Rápidos",
        links: {
            services: "Servicios",
            about: "Historia",
            whyUs: "Por Qué AHB",
            testimonials: "Reseñas",
            contact: "Hablar con Andrés",
            privacy: "Privacidad",
            terms: "Términos"
        },
        contactTitle: "Contacto",
        followUsTitle: "Síguenos",
        address: "5500 SW Archer Road, Ste H103\nGainesville, FL 32607, USA",
        phone: "+1-352-225-8389",
        email: "andreshbozo@ahbinsurancesolutions.com",
        whatsapp: "WhatsApp",
        facebook: "Facebook",
        instagram: "Instagram",
        secureConnection: "Encriptación SSL y CDN Avanzada",
        copyright: "© 2026 AHB Insurance Solutions LLC. Todos los derechos reservados. Corredor independiente licenciado NPN: 21228432.",
        cmsDisclaimer: "Aviso Legal de Medicare: No ofrecemos todos los planes disponibles en su área. Actualmente representamos a múltiples organizaciones que ofrecen productos en su zona. Comuníquese con Medicare.gov, al 1-800-MEDICARE o con el Programa Estatal de Asistencia sobre Seguros de Salud (SHIP) local para obtener información sobre todas sus opciones."
    },
    whatsappButton: {
        ariaLabel: "Hablar con Andrés por WhatsApp"
    },
    tapToCallButton: {
        label: "Hablar con Andrés: +1 (352) 225-8389",
        phone: "+1-352-225-8389"
    }
  },
};