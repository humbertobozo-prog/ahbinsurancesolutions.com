import React from 'react';
import type { Language } from '../types';
import { SEOHead } from './SEOHead';

interface AccessibilityPageProps {
    language: Language;
}

export const AccessibilityPage: React.FC<AccessibilityPageProps> = ({ language }) => {
    const isEs = language === 'es';
    const baseUrl = 'https://www.ahbinsurancesolutions.com';

    const title = isEs
        ? 'Declaración de Accesibilidad | AHB Insurance'
        : 'Accessibility Statement | AHB Insurance';
    const description = isEs
        ? 'Compromiso de accesibilidad digital (WCAG 2.1 AA) de AHB Insurance Solutions y ayuda directa por teléfono o correo.'
        : 'AHB Insurance Solutions accessibility commitment (WCAG 2.1 AA) and direct phone or email assistance for Florida residents.';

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
                name: isEs ? 'Declaración de Accesibilidad' : 'Accessibility Statement',
                item: `${baseUrl}${isEs ? '/es/accesibilidad' : '/accessibility'}`,
            },
        ],
    };

    return (
        <div className="bg-white text-slate-800 py-14 md:py-20">
            <SEOHead
                title={title}
                description={description}
                language={language}
                ogImage={`${baseUrl}/og-image.png`}
                ogImageAlt={title}
                datePublished="2026-12-24"
                dateModified="2026-12-24"
                schema={breadcrumbSchema}
            />
            <article className="container mx-auto px-4 sm:px-6 max-w-4xl">
                <h1 className="text-3xl md:text-4xl font-black font-heading text-primary mb-4">
                    {isEs ? 'Declaración de Accesibilidad' : 'Accessibility Statement'}
                </h1>
                <p className="text-sm text-slate-600 mb-8 pb-4 border-b border-slate-200">
                    {isEs
                        ? 'Última actualización: 24 de diciembre de 2026 · AHB Insurance Solutions LLC (NPN 21228432)'
                        : 'Last updated: December 24, 2026 · AHB Insurance Solutions LLC (NPN 21228432)'}
                </p>

                <div className="space-y-6 text-base leading-relaxed text-slate-700">
                    <p>
                        {isEs
                            ? 'En AHB Insurance Solutions trabajamos para que nuestro sitio web sea claro, legible y fácil de usar para todas las personas, incluidos adultos mayores y usuarios con discapacidades visuales, auditivas, motoras o cognitivas.'
                            : 'At AHB Insurance Solutions, we strive to keep our website clear, readable, and usable for everyone, including older adults and visitors with visual, hearing, motor, or cognitive disabilities.'}
                    </p>

                    <h2 className="text-2xl font-bold font-heading text-primary pt-2">
                        {isEs ? 'Estándar de referencia' : 'Conformance target'}
                    </h2>
                    <p>
                        {isEs
                            ? 'Utilizamos como guía las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.1 Nivel AA. La accesibilidad es un proceso continuo: realizamos mejoras técnicas y revisiones periódicas conforme evoluciona el sitio.'
                            : 'We use the Web Content Accessibility Guidelines (WCAG) 2.1 Level AA as our design and engineering target. Accessibility is an ongoing effort, and we review and improve features regularly as the site evolves.'}
                    </p>

                    <h2 className="text-2xl font-bold font-heading text-primary pt-2">
                        {isEs ? 'Medidas implementadas' : 'Accessibility features on this site'}
                    </h2>
                    <ul className="list-disc pl-6 space-y-2">
                        <li>
                            {isEs
                                ? 'Tipografía ampliada en tablet y escritorio, buen contraste de color y compatibilidad con el zoom del navegador en dispositivos móviles.'
                                : 'Enlarged body typography on tablet and desktop screens, strong color contrast, and unrestricted pinch-to-zoom on mobile devices.'}
                        </li>
                        <li>
                            {isEs
                                ? 'Navegación por teclado con indicadores de foco visibles y enlace directo para saltar al contenido principal en inglés y español.'
                                : 'Keyboard navigation with visible high-contrast focus indicators and a bilingual skip-to-main-content link across pages.'}
                        </li>
                        <li>
                            {isEs
                                ? 'Etiquetas semánticas, atributos ARIA en formularios, mensajes de error anunciados para lectores de pantalla y metadatos de idioma (en-US / es-US).'
                                : 'Semantic HTML landmarks, labeled form controls, screen-reader announcements for errors and status updates, and accurate document language attributes (en-US / es-US).'}
                        </li>
                        <li>
                            {isEs
                                ? 'Respeto automático a la preferencia del sistema para reducir movimiento y animaciones (prefers-reduced-motion).'
                                : 'Automatic respect for operating system reduced-motion preferences (prefers-reduced-motion).'}
                        </li>
                        <li>
                            {isEs
                                ? 'Guardado automático temporal de borradores en el estimador y el formulario de cotización para no perder el avance por accidente.'
                                : 'Automatic temporary draft saving in our coverage estimator and quote form so visitors do not lose progress if they navigate away.'}
                        </li>
                    </ul>

                    <h2 className="text-2xl font-bold font-heading text-primary pt-2">
                        {isEs ? 'Limitaciones conocidas y terceros' : 'Limitations & third-party tools'}
                    </h2>
                    <p>
                        {isEs
                            ? 'Algunas funciones de terceros (como inicio de sesión de Google en el panel interno, enlaces externos a WhatsApp o sitios de aseguradoras) dependen de sus propios estándares de accesibilidad. Si encuentra alguna barrera en cualquier sección de nuestro sitio, por favor contáctenos para brindarle asistencia directa.'
                            : 'Certain third-party services (such as Google sign-in on our internal console, external WhatsApp links, or carrier websites) maintain their own accessibility standards. If you run into any barrier on our website, please reach out so we can assist you directly.'}
                    </p>

                    <div className="mt-8 p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                        <h2 className="text-xl font-bold font-heading text-primary">
                            {isEs ? '¿Necesita ayuda o desea reportar un problema?' : 'Need assistance or want to report an issue?'}
                        </h2>
                        <p className="text-slate-700">
                            {isEs
                                ? 'Con gusto podemos ayudarle a revisar opciones de Medicare, Gastos Finales o seguro de vida por teléfono, correo o videollamada, y atender cualquier comentario sobre accesibilidad.'
                                : 'We are happy to help you review Medicare, Final Expense, or life insurance options by phone, email, or video call, and we welcome feedback to improve site accessibility.'}
                        </p>
                        <ul className="space-y-1.5 text-slate-800 font-semibold">
                            <li>
                                {isEs ? 'Teléfono directo: ' : 'Direct Phone: '}
                                <a
                                    href="tel:+13522258389"
                                    className="text-primary underline underline-offset-2 hover:text-secondary"
                                >
                                    +1 (352) 225-8389
                                </a>
                            </li>
                            <li>
                                {isEs ? 'Correo electrónico: ' : 'Email: '}
                                <a
                                    href="mailto:andreshbozo@ahbinsurancesolutions.com"
                                    className="text-primary underline underline-offset-2 hover:text-secondary break-all"
                                >
                                    andreshbozo@ahbinsurancesolutions.com
                                </a>
                            </li>
                            <li className="font-normal text-slate-600 text-sm pt-1">
                                {isEs
                                    ? 'Horario: Lunes a sábado, 8:00 a.m. – 8:00 p.m. EST · Dirección postal/administrativa: 5500 SW Archer Road, Ste H103, Gainesville, FL 32607 (sin atención presencial sin cita).'
                                    : 'Hours: Monday–Saturday, 8:00 a.m. – 8:00 p.m. EST · Mailing/administrative address: 5500 SW Archer Road, Ste H103, Gainesville, FL 32607 (no walk-in office).'}
                            </li>
                        </ul>
                    </div>
                </div>
            </article>
        </div>
    );
};

export default AccessibilityPage;
