import React from 'react';
import type { Language } from '../types';

interface RelatedServicesProps {
    currentService: 'medicare' | 'final-expense' | 'iul' | 'annuities' | 'dental-vision' | 'all';
    language: Language;
}

export const RelatedServices: React.FC<RelatedServicesProps> = ({ currentService, language }) => {
    const isEs = language === 'es';

    const handleNavigate = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
        e.preventDefault();
        window.history.pushState({}, '', href);
        window.dispatchEvent(new Event('popstate'));
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const services = [
        {
            id: 'medicare',
            title: isEs ? 'Planes Suplementarios de Medicare (Medigap)' : 'Medicare Supplement (Medigap) Plans',
            description: isEs 
                ? 'Proteja sus ahorros contra copagos y deducibles médicos ilimitados con los Planes G y N en Florida.' 
                : 'Shield your savings from uncapped medical co-pays with Florida Plan G & Plan N coverage.',
            link: isEs ? '/es/seguro-medicare-florida' : '/medicare-florida',
            cta: isEs ? 'Ver Planes de Medicare ➔' : 'Explore Medicare Plans ➔',
            icon: (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
            )
        },
        {
            id: 'final-expense',
            title: isEs ? 'Seguro de Gastos Finales y Funeral' : 'Final Expense & Burial Life Insurance',
            description: isEs 
                ? 'Pólizas permanentes de $5,000 a $35,000 para cubrir costos funerarios, incluyendo opciones simplificadas y de emisión garantizada.' 
                : 'Secure $5,000 to $35,000 in final expense whole life benefits for funeral costs, including simplified & guaranteed-issue options.',
            link: isEs ? '/es/gastos-finales' : '/final-expense',
            cta: isEs ? 'Ver Cobertura de Gastos Finales ➔' : 'Explore Burial Insurance ➔',
            icon: (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
            )
        },
        {
            id: 'iul',
            title: isEs ? 'Vida Universal Indexada (IUL) y Estrategias de Retiro' : 'Indexed Universal Life (IUL) & Retirement Strategies',
            description: isEs 
                ? 'Crecimiento de valor en efectivo con ventajas fiscales y piso contractual del 0% en acreditación indexada (cargos de póliza aplican).' 
                : 'Tax-advantaged cash value growth tied to index benchmarks with a contractual 0% crediting floor (policy charges still apply).',
            link: isEs ? '/es/iul-jubilacion' : '/iul-retirement',
            cta: isEs ? 'Ver Estrategias IUL ➔' : 'Explore IUL Retirement Strategies ➔',
            icon: (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
                </svg>
            )
        },
        {
            id: 'annuities',
            title: isEs ? 'Anualidades Fijas (MYGA y FIA) en Florida' : 'Florida Fixed Annuities (MYGA & FIA)',
            description: isEs
                ? 'Proteja sus ahorros de retiro con tasas fijas multianuales, diferimiento fiscal y opciones de ingresos vitalicios.'
                : 'Protect retirement savings with multi-year fixed rates, tax-deferred compounding, and lifetime income riders.',
            link: isEs ? '/es/anualidades-florida' : '/annuities-florida',
            cta: isEs ? 'Ver Anualidades en Florida ➔' : 'Explore Florida Annuities ➔',
            icon: (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
            )
        },
        {
            id: 'dental-vision',
            title: isEs ? 'Seguro Dental, Visión y Audición (Seniors)' : 'Senior Dental, Vision & Hearing Insurance',
            description: isEs
                ? 'Cubra limpiezas, coronas, prótesis dentales, lentes y audífonos que Medicare Original no incluye en Florida.'
                : 'Cover dental cleanings, crowns, dentures, eyeglasses, and hearing care excluded by Original Medicare in Florida.',
            link: isEs ? '/es/dental-vision-florida' : '/dental-vision-florida',
            cta: isEs ? 'Ver Planes Dental y Visión ➔' : 'Explore Dental & Vision ➔',
            icon: (
                <svg className="w-6 h-6 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
            )
        }
    ];

    const filteredServices = currentService === 'all' ? services : services.filter(s => s.id !== currentService);

    return (
        <section className="py-12 bg-light-gray border-t border-gray-200">
            <div className="container mx-auto px-4 md:px-6 max-w-5xl">
                <div className="text-center mb-8">
                    <span className="text-xs font-black uppercase tracking-widest text-primary/70 bg-accent/20 px-3 py-1 rounded-full inline-block mb-2">
                        {isEs ? 'Soluciones Complementarias de Seguro' : 'Complementary Protection Solutions'}
                    </span>
                    <h2 className="text-2xl md:text-3xl font-black font-heading text-primary">
                        {isEs ? 'Otras Coberturas para Familias en Florida' : 'Other Insurance Services for Florida Residents'}
                    </h2>
                    <p className="text-sm text-gray-600 mt-2">
                        {isEs 
                            ? 'Combine sus soluciones de seguro para una protección integral en su jubilación.' 
                            : 'Explore complete retirement and family protection options tailored for you.'}
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {filteredServices.map((service) => (
                        <a
                            key={service.id}
                            href={service.link}
                            onClick={(e) => handleNavigate(e, service.link)}
                            className="bg-white border border-gray-200 hover:border-primary/40 rounded-2xl p-6 shadow-sm hover:shadow-md transition-all group flex flex-col justify-between"
                        >
                            <div>
                                <div className="flex items-center gap-3 mb-3">
                                    <div className="p-2.5 bg-primary/10 rounded-xl group-hover:bg-primary group-hover:text-white transition-colors">
                                        {service.icon}
                                    </div>
                                    <h3 className="text-lg font-bold font-heading text-primary group-hover:text-secondary transition-colors">
                                        {service.title}
                                    </h3>
                                </div>
                                <p className="text-xs md:text-sm text-gray-600 leading-relaxed mb-4">
                                    {service.description}
                                </p>
                            </div>
                            <span className="text-xs font-black uppercase tracking-wider text-primary group-hover:text-secondary flex items-center gap-1 mt-2">
                                {service.cta}
                            </span>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
};
