
import React from 'react';
import type { Language, TranslationContent } from '../types';
import { Image } from './Image';

interface WhyChooseUsProps {
    content: TranslationContent['whyChooseUs'];
    language?: Language;
}

export const WhyChooseUs: React.FC<WhyChooseUsProps> = ({ content, language = 'en' }) => {
    const isEs = language === 'es';
    return (
        <section id="why-us" className="py-16 md:py-20 bg-white contain-section-defer" aria-labelledby="why-us-heading">
            <div className="container mx-auto px-6 flex flex-col md:flex-row items-center gap-12">
                <div className="md:w-1/2">
                    <Image 
                        src="/images/final-expense-family-sm.webp"
                        srcSet="/images/final-expense-family-sm.webp 640w, /images/final-expense-family.webp 1200w"
                        sizes="(max-width: 767px) 95vw, 592px"
                        alt={isEs ? "Adultos mayores y familias en Florida asesorados en Medicare, gastos finales e IUL por AHB Insurance Solutions" : "Smiling Florida seniors and families guided on Medicare, final expense, and IUL coverage by AHB Insurance Solutions"} 
                        className="w-full h-auto object-cover" 
                        containerClassName="rounded-lg shadow-2xl overflow-hidden w-full"
                        loading="lazy"
                        fetchPriority="low"
                        width="800"
                        height="533"
                    />
                </div>
                <div className="md:w-1/2">
                    <h2 id="why-us-heading" className="text-3xl md:text-4xl font-bold font-heading text-primary mb-6">{content.title}</h2>
                    <ul className="space-y-6">
                        {content.items.map((item, index) => (
                            <li key={index} className="flex items-start">
                                <div className="flex-shrink-0">
                                    <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={item.icon}></path>
                                    </svg>
                                </div>
                                <div className="ml-4">
                                    <h3 className="text-xl font-bold text-secondary">{item.title}</h3>
                                    <p className="mt-1 text-dark-gray">{item.description}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>
        </section>
    );
};

export default WhyChooseUs;
