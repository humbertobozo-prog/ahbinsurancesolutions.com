import React from 'react';
import { Phone, FileText } from 'lucide-react';
import { trackStickyQuoteClick } from '../utils/analytics';
import { navigateToQuotePage, scrollToElementById } from '../utils/navigation';

interface TapToCallButtonProps {
    label: string;
    phone: string;
    language?: 'en' | 'es';
    onOpenQuote?: () => void;
}

export const TapToCallButton: React.FC<TapToCallButtonProps> = ({
    label,
    phone,
    language = 'en',
    onOpenQuote,
}) => {
    const isEs = language === 'es';
    const cleanPhone = phone.replace(/[^\d+]/g, '');

    const handleQuoteClick = () => {
        trackStickyQuoteClick(language);
        if (document.getElementById('contact')) {
            scrollToElementById('contact', { behavior: 'smooth' });
            return;
        }
        if (document.getElementById('contact-form-panel')) {
            scrollToElementById('contact-form-panel', { behavior: 'smooth' });
            return;
        }
        if (onOpenQuote) {
            onOpenQuote();
            return;
        }
        navigateToQuotePage(language, { mode: 'quote', scrollToForm: true });
    };

    return (
        <nav
            aria-label={isEs ? 'Acciones rápidas de contacto' : 'Quick contact actions'}
            data-ga-location="mobile_sticky_bar"
            className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-slate-200 px-3 py-2 shadow-[0_-4px_20px_rgba(0,40,85,0.08)]"
            style={{ paddingBottom: 'max(0.5rem, env(safe-area-inset-bottom))' }}
        >
            <div className="grid grid-cols-2 gap-2.5 max-w-md mx-auto">
                <a
                    href={`tel:${cleanPhone}`}
                    aria-label={label}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-primary text-white font-bold text-sm active:scale-[0.98] transition-transform whitespace-nowrap"
                >
                    <Phone className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isEs ? 'Llamar Ahora' : 'Call Broker'}</span>
                </a>
                <button
                    type="button"
                    onClick={handleQuoteClick}
                    className="flex items-center justify-center gap-2 min-h-[44px] px-3 py-2 rounded-xl bg-accent text-primary font-black text-sm active:scale-[0.98] transition-transform whitespace-nowrap cursor-pointer"
                >
                    <FileText className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{isEs ? 'Cotizar Gratis' : 'Free Quote'}</span>
                </button>
            </div>
        </nav>
    );
};
