import React from 'react';
import type { TranslationContent } from '../types';
import { Image } from './Image';
import { ArrowRight, Calculator } from 'lucide-react';
import { scrollToElementById } from '../utils/navigation';

interface HeroProps {
    content: TranslationContent['hero'];
    language?: 'en' | 'es';
}

export const Hero: React.FC<HeroProps> = ({ content, language = 'en' }) => {
    const isEs = language === 'es';

    const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, targetId: string) => {
        e.preventDefault();
        scrollToElementById(targetId, { behavior: 'smooth' });
    };

    const navigateSpa = (e: React.MouseEvent<HTMLAnchorElement>, target: string) => {
        e.preventDefault();
        window.history.pushState({}, '', target);
        window.dispatchEvent(new Event('popstate'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const imageSm = '/hero-seniors-medicare-sm.webp';
    const imageMd600 = '/hero-seniors-medicare-md.webp';
    const imageMd = '/hero-seniors-medicare.webp';
    const imageLg = '/hero-seniors-medicare-lg.webp';
    const heroSrcSet = `${imageSm} 480w, ${imageMd600} 600w, ${imageMd} 800w, ${imageLg} 1200w`;

    const heroAlt = isEs
        ? 'Andrés H. Bozo, corredor de seguros Medicare y vida licenciado en Florida NPN 21228432'
        : 'Andres H. Bozo, licensed Florida Medicare, burial, and life insurance broker NPN 21228432';

    const coverageLinks = isEs
        ? [
              {
                  href: '/es/seguro-medicare-florida',
                  title: 'Medicare y Medigap',
                  desc: 'Planes G, N y Advantage con libertad de médicos.',
              },
              {
                  href: '/es/gastos-finales',
                  title: 'Gastos Finales',
                  desc: '$5K a $35K de vida entera con primas niveladas.',
              },
              {
                  href: '/es/iul-jubilacion',
                  title: 'IUL y Retiro',
                  desc: 'Crecimiento diferido en impuestos y protección vitalicia.',
              },
          ]
        : [
              {
                  href: '/medicare-florida',
                  title: 'Florida Medicare',
                  desc: 'Medigap Plan G/N and Advantage options nationwide.',
              },
              {
                  href: '/final-expense',
                  title: 'Burial Insurance',
                  desc: '$5K to $35K whole life with level monthly rates.',
              },
              {
                  href: '/iul-retirement',
                  title: 'IUL & Retirement',
                  desc: 'Tax-deferred cash value and permanent protection.',
              },
          ];

    return (
        <section
            id="home"
            className="bg-gradient-to-b from-slate-50 via-white to-white border-b border-slate-100"
            aria-labelledby="hero-heading"
        >
            <div
                id="main-content"
                className="container mx-auto px-4 sm:px-6 md:px-8 pt-6 pb-8 sm:pt-8 sm:pb-10 lg:pt-10 lg:pb-12"
            >
                <div className="flex flex-col lg:flex-row items-stretch gap-8 lg:gap-12">
                    {/* Primary Copy Column */}
                    <div className="w-full lg:w-7/12 flex flex-col justify-center text-center lg:text-left items-center lg:items-start">
                        <p className="text-sm font-semibold text-slate-600 mb-3 tracking-wide">
                            {isEs
                                ? 'Corredor Independiente en Florida · NPN 21228432 · Asesoría Bilingüe Sin Costo'
                                : 'Independent Florida Broker · NPN 21228432 · Bilingual Guidance at $0 Fee'}
                        </p>

                        <h1
                            id="hero-heading"
                            className="font-black font-heading text-primary mb-4 leading-[1.12] tracking-tight max-w-2xl"
                            style={{ fontSize: 'clamp(2rem, 3.8vw, 3.25rem)', textWrap: 'balance' }}
                        >
                            {content.heading}
                        </h1>

                        <p className="text-base sm:text-lg text-slate-700 mb-6 leading-relaxed max-w-xl">
                            {isEs
                                ? 'Representamos sus intereses, no a las aseguradoras. Comparamos planes de Medicare, Gastos Finales e IUL entre múltiples aseguradoras licenciadas en Florida como Mutual of Omaha, Aetna, Cigna, Humana y UnitedHealthcare.'
                                : 'We represent you, not the insurance companies. Compare Medicare, Burial, and IUL plans across Florida-licensed carriers including Mutual of Omaha, Aetna, Cigna, Humana, and UnitedHealthcare.'}
                        </p>

                        {/* Focused Action Row: 1 Dominant Primary CTA + 1 Quiet Estimator Link */}
                        <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 w-full mb-7">
                            <a
                                href="#contact"
                                onClick={(e) => scrollToSection(e, 'contact')}
                                aria-label={`${content.cta.replace(/➔|->|▯/g, '').trim()} - Medicare, Final Expense & IUL Florida`}
                                className="inline-flex items-center justify-center min-h-[48px] w-full sm:w-auto bg-accent text-primary hover:bg-[#FFB81C] focus-visible:ring-4 focus-visible:ring-accent outline-none px-7 py-3 rounded-xl font-black text-sm sm:text-base tracking-wide shadow-md hover:shadow-lg transition-all duration-200 whitespace-nowrap shrink-0 group"
                            >
                                <span>{content.cta.replace(/➔|->|▯/g, '').trim()}</span>
                                <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                            </a>

                            <a
                                href="#estimator"
                                onClick={(e) => scrollToSection(e, 'estimator')}
                                className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2 text-sm lg:text-base font-bold text-primary hover:text-secondary underline decoration-slate-300 hover:decoration-primary underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                            >
                                <Calculator className="w-4 h-4" aria-hidden="true" />
                                <span>{isEs ? 'Estimar Cobertura y Costo' : 'Estimate Coverage & Cost'}</span>
                            </a>
                        </div>

                        {/* Single Clean Coverage Trio (Replaces duplicate pill bar) */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full border-t border-slate-200 pt-5 text-left">
                            {coverageLinks.map((item) => (
                                <a
                                    key={item.href}
                                    href={item.href}
                                    onClick={(e) => navigateSpa(e, item.href)}
                                    className="group rounded-xl border border-slate-200 bg-white hover:border-primary/40 hover:bg-slate-50 px-4 py-3 transition-colors duration-200"
                                >
                                    <div className="flex items-center justify-between gap-2 text-primary font-bold text-sm lg:text-base">
                                        <span className="truncate">{item.title}</span>
                                        <ArrowRight className="w-4 h-4 text-slate-400 group-hover:text-primary transition-colors shrink-0" aria-hidden="true" />
                                    </div>
                                    <p className="text-xs lg:text-sm text-slate-600 mt-1 leading-snug">
                                        {item.desc}
                                    </p>
                                </a>
                            ))}
                        </div>

                        <p className="mt-4 text-xs lg:text-sm text-slate-500">
                            {isEs
                                ? 'Revisado por Andrés H. Bozo, Broker Licenciado · Actualizado: 19 Dic 2026'
                                : 'Reviewed by Andres H. Bozo, Licensed Broker · Updated: Dec 19, 2026'}
                        </p>
                    </div>

                    {/* Visual Column */}
                    <div className="w-full lg:w-5/12 flex">
                        <div className="hero-img-container relative rounded-2xl overflow-hidden shadow-lg border border-slate-200 bg-slate-100 w-full min-h-[260px] sm:min-h-[320px] lg:h-full">
                            <Image
                                src={imageMd600}
                                srcSet={heroSrcSet}
                                sizes="(max-width: 767px) 95vw, (max-width: 1024px) 80vw, 550px"
                                alt={heroAlt}
                                className="w-full h-full object-cover"
                                containerClassName="w-full h-full"
                                width="800"
                                height="600"
                                loading="eager"
                                decoding="sync"
                                fetchPriority="high"
                                sources={[
                                    {
                                        type: 'image/webp',
                                        srcSet: heroSrcSet,
                                        sizes: '(max-width: 767px) 95vw, (max-width: 1024px) 80vw, 550px',
                                    },
                                ]}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-slate-950/15 to-transparent pointer-events-none" />
                            <div className="absolute bottom-0 inset-x-0 p-4 text-white">
                                <p className="text-xs lg:text-sm font-medium text-white/95">
                                    {isEs
                                        ? '10+ años asesorando en Florida · Múltiples aseguradoras · Sin costo de asesoría'
                                        : '10+ yrs serving Florida · Multi-carrier options · $0 advisory fee'}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};