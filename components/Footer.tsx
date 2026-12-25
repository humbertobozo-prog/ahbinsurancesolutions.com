import React from 'react';
import type { TranslationContent } from '../types';
import { Logo } from './Logo';
import { Author } from './Author';

interface FooterProps {
    content: TranslationContent['footer'];
    common: TranslationContent['common'];
    language?: 'en' | 'es';
    onOpenLegalModal?: (tab: 'terms' | 'privacy') => void;
}

const WHATSAPP_URL = "https://wa.me/13522258389";
const FACEBOOK_URL = "https://www.facebook.com/ahbinsurancesolutions";
const INSTAGRAM_URL = "https://www.instagram.com/ahbinsurancesolutions";
const LINKEDIN_URL = "https://www.linkedin.com/in/andres-bozo-npn-21228432";

const Footer: React.FC<FooterProps> = ({ content, common, language = 'en', onOpenLegalModal }) => {
    const isEs = language === 'es';
    return (
        <footer className="bg-primary text-white pt-16 pb-8 min-h-[400px]" aria-label="Main Footer">
            <div className="container mx-auto px-6">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 mb-8">
                    <div className="lg:col-span-4">
                        <Logo variant="light" className="mb-6" aria-hidden="true" />
                        
                        <Author 
                            variant="compact" 
                            theme="dark" 
                            language={language} 
                            className="mb-6" 
                        />

                        <p className="text-gray-200 mb-4 leading-relaxed">{content.description}</p>
                        
                        <button type="button" className="group relative border-t border-white/20 pt-2 inline-block text-left focus-visible:ring-2 focus-visible:ring-accent rounded p-1 outline-none" aria-label={`${content.licenseInfo}. ${common.npnTooltip}`}>
                            <span className="block text-white text-sm font-bold cursor-help transition-colors hover:text-accent group-focus:text-accent">
                                {content.licenseInfo}
                            </span>
                            <span className="absolute bottom-full left-0 mb-2 hidden group-hover:block group-focus:block w-60 p-2.5 bg-dark-gray text-white text-xs rounded shadow-xl z-50 animate-fade-in-up font-medium normal-case tracking-normal">
                                {common.npnTooltip}
                                <span className="absolute top-full left-4 border-8 border-transparent border-t-dark-gray" aria-hidden="true"></span>
                            </span>
                        </button>
                        
                        {/* Enhanced SSL Badge */}
                        <div className="mt-6 flex items-center bg-white/5 p-4 rounded-xl border border-white/10 w-fit">
                            <div className="bg-green-500/20 p-2 rounded-lg mr-3">
                                <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                </svg>
                            </div>
                            <div className="flex flex-col">
                                <span className="text-xs font-black uppercase tracking-widest text-gray-300">Security Check</span>
                                <span className="text-sm font-bold text-white">{content.secureConnection}</span>
                            </div>
                        </div>
                    </div>
                    <div className="lg:col-span-3">
                        <h2 className="font-bold font-heading text-lg mb-4 text-white uppercase tracking-wider">{content.linksTitle}</h2>
                        <ul className="space-y-1.5 text-sm font-bold uppercase tracking-wide">
                            <li><a href="/medicare-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/medicare-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Medicare Plan G & N</a></li>
                            <li><a href="/final-expense" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/final-expense'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Final Expense / Burial</a></li>
                            <li><a href="/iul-retirement" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/iul-retirement'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">IUL Life Insurance</a></li>
                            <li><a href="/annuities-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/annuities-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Annuities Florida</a></li>
                            <li><a href="/dental-vision-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/dental-vision-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Senior Dental & Vision</a></li>
                            <li><a href="/blog" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/blog'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Blog & Knowledge Hub</a></li>
                            <li><a href="/city-guides" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/city-guides'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Florida City Guides</a></li>
                            <li><a href="/locations/gainesville-fl" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/locations/gainesville-fl'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-amber-400 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors font-black inline-block">📍 Gainesville &amp; Alachua, FL</a></li>
                            <li><a href="/faq" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/faq'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">FAQ / Preguntas</a></li>
                            <li><a href="/about-andres-bozo" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/about-andres-bozo'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">{content.links.about}</a></li>
                            <li><a href="/contact" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/contact'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">{content.links.contact}</a></li>
                            <li>
                                <a 
                                    href="/privacy" 
                                    onClick={(e) => {
                                        if (onOpenLegalModal) {
                                            e.preventDefault();
                                            onOpenLegalModal('privacy');
                                        }
                                    }} 
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {content.links.privacy}
                                </a>
                            </li>
                            <li>
                                <a 
                                    href="/terms" 
                                    onClick={(e) => {
                                        if (onOpenLegalModal) {
                                            e.preventDefault();
                                            onOpenLegalModal('terms');
                                        }
                                    }} 
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {content.links.terms}
                                </a>
                            </li>
                            <li>
                                <a 
                                    href={isEs ? '/es/politica-editorial' : '/editorial-policy'} 
                                    onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', isEs ? '/es/politica-editorial' : '/editorial-policy'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {isEs ? 'Política Editorial' : 'Editorial Policy'}
                                </a>
                            </li>
                            <li>
                                <a 
                                    href={isEs ? '/es/accesibilidad' : '/accessibility'} 
                                    onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', isEs ? '/es/accesibilidad' : '/accessibility'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {isEs ? 'Accesibilidad' : 'Accessibility'}
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div className="lg:col-span-2">
                        <h2 className="font-bold font-heading text-lg mb-4 text-accent uppercase tracking-wider">En Español</h2>
                        <ul className="space-y-1.5 text-sm font-bold uppercase tracking-wide">
                            <li><a href="/es" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Seguros Florida</a></li>
                            <li><a href="/es/seguro-medicare-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/seguro-medicare-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Medicare Medigap</a></li>
                            <li><a href="/es/gastos-finales" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/gastos-finales'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Gastos Finales</a></li>
                            <li><a href="/es/iul-jubilacion" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/iul-jubilacion'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">IUL y Retiro</a></li>
                            <li><a href="/es/anualidades-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/anualidades-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Anualidades FL</a></li>
                            <li><a href="/es/dental-vision-florida" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/dental-vision-florida'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Dental & Visión</a></li>
                            <li><a href="/es/localidades/gainesville-fl" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/localidades/gainesville-fl'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-amber-400 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors font-black inline-block">📍 Gainesville y Alachua, FL</a></li>
                            <li><a href="/es/preguntas-frecuentes" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/preguntas-frecuentes'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Preguntas Frecuentes</a></li>
                            <li><a href="/es/sobre-andres-bozo" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/sobre-andres-bozo'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">Sobre Andrés Bozo</a></li>
                            <li><a href="/es/contacto" onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/contacto'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }} className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block">{content.links.contact}</a></li>
                            <li>
                                <a 
                                    href="/es/privacidad" 
                                    onClick={(e) => {
                                        if (onOpenLegalModal) {
                                            e.preventDefault();
                                            onOpenLegalModal('privacy');
                                        }
                                    }} 
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {content.links.privacy}
                                </a>
                            </li>
                            <li>
                                <a 
                                    href="/es/terminos" 
                                    onClick={(e) => {
                                        if (onOpenLegalModal) {
                                            e.preventDefault();
                                            onOpenLegalModal('terms');
                                        }
                                    }} 
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    {content.links.terms}
                                </a>
                            </li>
                            <li>
                                <a 
                                    href="/es/politica-editorial" 
                                    onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/politica-editorial'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    Política Editorial
                                </a>
                            </li>
                            <li>
                                <a 
                                    href="/es/accesibilidad" 
                                    onClick={(e) => { e.preventDefault(); window.history.pushState({}, '', '/es/accesibilidad'); window.dispatchEvent(new Event('popstate')); window.scrollTo({top: 0, behavior: 'smooth'}); }}
                                    className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none px-1 py-1 rounded transition-colors inline-block"
                                >
                                    Accesibilidad
                                </a>
                            </li>
                        </ul>
                    </div>
                    <div className="lg:col-span-3">
                        <h2 className="font-heading font-bold text-lg mb-4 text-white uppercase tracking-wider">{content.contactTitle}</h2>
                        <ul className="space-y-3 text-gray-200">
                            <li>
                                <div className="flex items-start p-1">
                                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-1 flex-shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                    </svg>
                                    <address className="not-italic leading-relaxed text-sm">
                                        <span className="block text-xs font-bold text-accent uppercase tracking-wider mb-0.5">
                                            {isEs ? 'Dirección Postal / Administrativa:' : 'Mailing & Administrative Address:'}
                                        </span>
                                        5500 SW Archer Road, Ste H103<br />
                                        Gainesville, FL 32607, USA
                                        <span className="block text-xs text-gray-300 mt-1">
                                            {isEs
                                                ? 'Sin atención presencial al público · Citas locales programadas y asesoría remota en toda Florida'
                                                : 'No in-person public reception · By-appointment local & statewide remote service'}
                                        </span>
                                    </address>
                                </div>
                            </li>
                            <li>
                                <a 
                                    href={`tel:${content.phone.replace(/-/g, '')}`} 
                                    aria-label={`Llamar a Andrés Bozo agente de seguros al ${content.phone}`}
                                    className="hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-1 rounded transition-colors flex items-center"
                                >
                                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 flex-shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                    </svg>
                                    <span className="font-medium text-sm lg:text-base">{content.phone}</span>
                                </a>
                            </li>
                            <li className="pt-0.5">
                                <a 
                                    href={`mailto:${content.email}`} 
                                    aria-label={`Enviar correo electrónico a Andrés Bozo a ${content.email}`}
                                    className="hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-1 rounded transition-colors flex items-start group"
                                >
                                    <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2 mt-0.5 flex-shrink-0 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                    </svg>
                                    <span className="font-medium text-sm break-all leading-snug group-hover:underline">
                                        {content.email}
                                    </span>
                                </a>
                            </li>
                        </ul>

                        {/* Social Media Links relocated directly under Email */}
                        <div className="pt-4 mt-3 border-t border-white/15">
                            <h3 className="font-bold font-heading text-sm mb-3 text-accent uppercase tracking-wider">
                                {content.followUsTitle}
                            </h3>
                            <ul className="space-y-2.5">
                                <li>
                                    <a 
                                        href={WHATSAPP_URL} 
                                        target="_blank" 
                                        rel="noopener noreferrer" 
                                        aria-label={`${content.whatsapp} - Andrés Bozo, AHB Insurance Solutions`}
                                        className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-0.5 rounded transition-colors flex items-center text-sm font-bold"
                                    >
                                        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 flex-shrink-0 text-emerald-400" viewBox="0 0 24 24" fill="currentColor">
                                            <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.886-.001 2.267.651 4.383 1.905 6.344l-1.225 4.485 4.635-1.218z" />
                                        </svg>
                                        <span>{content.whatsapp}</span>
                                    </a>
                                </li>
                                <li>
                                    <a 
                                        href={FACEBOOK_URL} 
                                        target="_blank" 
                                        rel="me noopener noreferrer" 
                                        aria-label="Visitar la página oficial de AHB Insurance Solutions en Facebook"
                                        className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-0.5 rounded transition-colors flex items-center text-sm font-bold"
                                    >
                                        <svg aria-hidden="true" className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z"></path>
                                        </svg>
                                        <span>{content.facebook}</span>
                                    </a>
                                </li>
                                <li>
                                    <a 
                                        href={INSTAGRAM_URL} 
                                        target="_blank" 
                                        rel="me noopener noreferrer" 
                                        aria-label="Seguir a AHB Insurance Solutions en Instagram"
                                        className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-0.5 rounded transition-colors flex items-center text-sm font-bold"
                                    >
                                        <svg aria-hidden="true" className="w-4 h-4 mr-2 flex-shrink-0 text-pink-400" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.07 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.689-.073-4.948-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.162 6.162 6.162 6.162-2.759 6.162-6.162-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4s1.791-4 4-4 4 1.79 4 4-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44 1.441-.645 1.441-1.44c0-.795-.645-1.44-1.441-1.44z"></path>
                                        </svg>
                                        <span>{content.instagram}</span>
                                    </a>
                                </li>
                                <li>
                                    <a 
                                        href={LINKEDIN_URL} 
                                        target="_blank" 
                                        rel="me noopener noreferrer" 
                                        aria-label="Conectar con Andres Bozo en LinkedIn"
                                        className="text-gray-200 hover:text-accent focus-visible:ring-2 focus-visible:ring-accent outline-none p-0.5 rounded transition-colors flex items-center text-sm font-bold"
                                    >
                                        <svg aria-hidden="true" className="w-4 h-4 mr-2 flex-shrink-0 text-blue-300" fill="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M19 0h-14c-2.761 0-5 2.239-5 5v14c0 2.761 2.239 5 5 5h14c2.762 0 5-2.239 5-5v-14c0-2.761-2.238-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.764s.784-1.764 1.75-1.764 1.75.79 1.75 1.764-.783 1.764-1.75 1.764zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.765c1.396-2.586 7-2.777 7 2.476v6.759z"/>
                                        </svg>
                                        <span>LinkedIn</span>
                                    </a>
                                </li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="border-t border-white/10 pt-6 text-center text-gray-300 text-sm space-y-3">
                    <p className="text-gray-200 font-semibold tracking-wide">
                        {isEs 
                            ? 'AHB Insurance Solutions LLC · Corredor Licenciado en Florida · Licencia Florida DFS / NPN: 21228432' 
                            : 'AHB Insurance Solutions LLC · Licensed Florida Broker · Florida DFS License / NPN: 21228432'}
                    </p>
                    <p>{content.copyright}</p>
                    {content.cmsDisclaimer && (
                        <p className="max-w-4xl mx-auto text-xs lg:text-sm leading-relaxed text-gray-200 bg-white/5 p-3.5 rounded-lg border border-white/10">
                            {content.cmsDisclaimer}
                        </p>
                    )}
                </div>
            </div>
        </footer>
    );
};
export default Footer;