import React, { useState } from 'react';
import type { Language } from '../types';
import { BLOG_POSTS } from '../constants/blogPosts';
import { SEOHead } from './SEOHead';
import { Image } from './Image';
import { inferProductFromPath, navigateToQuotePage } from '../utils/navigation';

interface BlogHubPageProps {
    language: Language;
    slug?: string;
    onOpenQuote: () => void;
}

const getResponsiveImageProps = (url: string, isHero: boolean = false) => {
    if (url.includes('images.pexels.com')) {
        const baseUrl = url.split('&w=')[0].split('?w=')[0];
        const joinChar = baseUrl.includes('?') ? '&' : '?';
        const img480 = `${baseUrl}${joinChar}auto=compress&cs=tinysrgb&fit=crop&q=80&fm=webp&w=480`;
        const img800 = `${baseUrl}${joinChar}auto=compress&cs=tinysrgb&fit=crop&q=80&fm=webp&w=800`;
        const img1200 = `${baseUrl}${joinChar}auto=compress&cs=tinysrgb&fit=crop&q=80&fm=webp&w=1200`;
        
        return {
            srcSet: `${img480} 480w, ${img800} 800w, ${img1200} 1200w`,
            sizes: isHero ? "(max-width: 768px) 95vw, 800px" : "(max-width: 768px) 95vw, (max-width: 1024px) 45vw, 400px"
        };
    }
    return {};
};

const renderInlineMarkdown = (text: string): React.ReactNode[] => {
    const tokens = text.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
    return tokens.map((token, idx) => {
        if (token.startsWith('**') && token.endsWith('**')) {
            return <strong key={idx} className="font-bold text-gray-900">{token.slice(2, -2)}</strong>;
        }
        const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (linkMatch) {
            const href = linkMatch[2];
            const isExternal = href.startsWith('http');
            return (
                <a
                    key={idx}
                    href={href}
                    target={isExternal ? '_blank' : undefined}
                    rel={isExternal ? 'noopener noreferrer' : undefined}
                    onClick={!isExternal ? (e) => {
                        e.preventDefault();
                        if (href === '/contact' || href === '/es/contacto') {
                            const lang = href.startsWith('/es') ? 'es' : 'en';
                            navigateToQuotePage(lang, {
                                product: inferProductFromPath(window.location.pathname),
                                mode: 'quote',
                                scrollToForm: true,
                            });
                            return;
                        }
                        window.history.pushState({}, '', href);
                        window.dispatchEvent(new Event('popstate'));
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    } : undefined}
                    className="text-primary font-bold underline decoration-accent decoration-2 underline-offset-2 hover:text-secondary transition-colors"
                >
                    {linkMatch[1]}
                </a>
            );
        }
        return <React.Fragment key={idx}>{token}</React.Fragment>;
    });
};

export const BlogHubPage: React.FC<BlogHubPageProps> = ({ language, slug, onOpenQuote }) => {
    const isEs = language === 'es';
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<string>('all');

    const baseUrl = 'https://www.ahbinsurancesolutions.com';
    
    // Find post if slug exists
    const currentPost = slug 
        ? BLOG_POSTS.find(p => p.slug.en === slug || p.slug.es === slug) 
        : undefined;

    if (currentPost) {
        // Single Article View

        const postTitle = isEs ? currentPost.title.es : currentPost.title.en;
        const postExcerpt = isEs ? currentPost.excerpt.es : currentPost.excerpt.en;
        const postContent = isEs ? currentPost.content.es : currentPost.content.en;

        const postOgImage = `${baseUrl}${currentPost.ogImage}`;

        const articleSchema = {
            "@context": "https://schema.org",
            "@type": "BlogPosting",
            "headline": postTitle,
            "description": postExcerpt,
            "image": postOgImage,
            "datePublished": currentPost.date,
            "dateModified": currentPost.date,
            "author": {
                "@type": "Person",
                "@id": `${baseUrl}/#person`,
                "name": currentPost.author.name,
                "jobTitle": currentPost.author.title,
                "identifier": currentPost.author.npn,
                "url": `${baseUrl}/#person`
            },
            "publisher": {
                "@type": "Organization",
                "@id": `${baseUrl}/#organization`
            }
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
                    "name": "Blog",
                    "item": `${baseUrl}${isEs ? '/es/blog' : '/blog'}`
                },
                {
                    "@type": "ListItem",
                    "position": 3,
                    "name": postTitle,
                    "item": `${baseUrl}${isEs ? '/es/blog/' : '/blog/'}${isEs ? currentPost.slug.es : currentPost.slug.en}`
                }
            ]
        };

        return (
            <div className="bg-white min-h-screen text-dark-gray font-sans pb-24 md:pb-16">
                <SEOHead 
                    title={`${postTitle} | AHB`}
                    description={postExcerpt}
                    language={language}
                    type="article"
                    ogImage={postOgImage}
                    ogImageAlt={postTitle}
                    datePublished={currentPost.date}
                    dateModified={currentPost.date}
                    schema={[articleSchema, breadcrumbSchema]}
                />

                {/* Breadcrumb */}
                <div className="bg-light-gray border-b border-gray-200 py-3">
                    <div className="container mx-auto px-4 md:px-6 text-xs text-gray-600 font-medium flex items-center gap-2">
                        <a href={isEs ? '/es' : '/'} className="hover:text-primary transition-colors">
                            {isEs ? 'Inicio' : 'Home'}
                        </a>
                        <span>/</span>
                        <a href={isEs ? '/es/blog' : '/blog'} className="hover:text-primary transition-colors">
                            {isEs ? 'Blog' : 'Blog'}
                        </a>
                        <span>/</span>
                        <span className="text-primary font-bold line-clamp-1 max-w-[200px] sm:max-w-none">{postTitle}</span>
                    </div>
                </div>

                <article className="container mx-auto px-4 md:px-6 py-10 max-w-4xl">
                    <div className="mb-8">
                        <span className="bg-accent text-primary text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full inline-block mb-3">
                            {currentPost.category}
                        </span>
                        <h1 className="text-2xl sm:text-4xl md:text-5xl font-black font-heading text-primary leading-tight mb-4">
                            {postTitle}
                        </h1>
                        <div className="flex flex-wrap items-center gap-6 text-sm text-gray-700 pb-8 border-b border-gray-200">
                            <div className="flex items-center gap-3">
                                <Image 
                                    src={currentPost.author.image} 
                                    alt={isEs ? `${currentPost.author.name}, corredor de seguros Medicare licenciado en Florida NPN ${currentPost.author.npn}` : `${currentPost.author.name}, licensed Florida Medicare insurance broker NPN ${currentPost.author.npn}`} 
                                    className="w-full h-full object-cover" 
                                    containerClassName="w-12 h-12 rounded-full border-2 border-primary overflow-hidden flex-shrink-0"
                                    loading="lazy"
                                    width="48"
                                    height="48"
                                />
                                <div>
                                    <p className="font-bold text-gray-900">
                                        <span className="text-gray-600 font-normal">Written by </span> 
                                        {currentPost.author.name}
                                    </p>
                                    <p className="text-xs text-primary font-bold uppercase tracking-wider">
                                        {currentPost.author.title} | NPN: {currentPost.author.npn}
                                    </p>
                                </div>
                            </div>
                            <div className="h-8 w-px bg-gray-300 hidden sm:block"></div>
                            <div className="text-gray-700">
                                <p className="text-[10px] uppercase font-bold text-gray-600">Published</p>
                                <p className="font-medium">{currentPost.date}</p>
                            </div>
                            <div className="text-gray-700">
                                <p className="text-[10px] uppercase font-bold text-gray-600">Read Time</p>
                                <p className="font-medium">{currentPost.readTime}</p>
                            </div>
                        </div>
                    </div>

                    {(() => {
                        const responsiveProps = getResponsiveImageProps(currentPost.image, true);
                        return (
                            <Image 
                                src={currentPost.image} 
                                srcSet={responsiveProps.srcSet}
                                sizes={responsiveProps.sizes}
                                alt={`${postTitle} — AHB Insurance Solutions Florida`} 
                                width="800"
                                height="450"
                                loading="lazy"
                                containerClassName="w-full h-64 sm:h-96 rounded-2xl shadow-md mb-8 overflow-hidden"
                                className="w-full h-full object-cover"
                            />
                        );
                    })()}

                    <div className="prose prose-lg max-w-none text-gray-800 space-y-6 leading-relaxed font-normal">
                        {postContent.trim().split('\n\n').map((rawBlock, idx) => {
                            const block = rawBlock.trim();
                            if (!block) return null;
                            if (block.startsWith('#### ')) {
                                return <h4 key={idx} className="text-lg font-bold font-heading text-primary mt-5 mb-2">{renderInlineMarkdown(block.slice(5))}</h4>;
                            }
                            if (block.startsWith('### ')) {
                                return <h3 key={idx} className="text-xl font-bold font-heading text-primary mt-6 mb-3">{renderInlineMarkdown(block.slice(4))}</h3>;
                            }
                            if (block.startsWith('## ')) {
                                return <h2 key={idx} className="text-2xl font-black font-heading text-primary mt-8 mb-4">{renderInlineMarkdown(block.slice(3))}</h2>;
                            }
                            if (block.startsWith('> ')) {
                                return (
                                    <blockquote key={idx} className="bg-amber-50 border-l-4 border-accent p-4 rounded-r-xl italic text-primary font-medium my-6">
                                        {renderInlineMarkdown(block.slice(2))}
                                    </blockquote>
                                );
                            }
                            const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
                            if (lines.every(l => /^\d+\.\s+/.test(l))) {
                                return (
                                    <ol key={idx} className="list-decimal pl-6 space-y-2.5 text-gray-800">
                                        {lines.map((line, li) => (
                                            <li key={li}>{renderInlineMarkdown(line.replace(/^\d+\.\s+/, ''))}</li>
                                        ))}
                                    </ol>
                                );
                            }
                            if (lines.every(l => /^[-*]\s+/.test(l))) {
                                return (
                                    <ul key={idx} className="list-disc pl-6 space-y-2 text-gray-800">
                                        {lines.map((line, li) => (
                                            <li key={li}>{renderInlineMarkdown(line.replace(/^[-*]\s+/, ''))}</li>
                                        ))}
                                    </ul>
                                );
                            }
                            if (lines.length >= 2 && lines[0].startsWith('|') && lines[1].startsWith('|')) {
                                const headerCells = lines[0].split('|').slice(1, -1).map(c => c.trim());
                                const bodyRows = lines.slice(2).map(row => row.split('|').slice(1, -1).map(c => c.trim()));
                                return (
                                    <div key={idx} className="overflow-x-auto my-6 rounded-xl border border-gray-200">
                                        <table className="w-full text-left text-sm border-collapse">
                                            <thead className="bg-primary text-white">
                                                <tr>
                                                    {headerCells.map((cell, ci) => (
                                                        <th key={ci} className="px-4 py-3 font-bold">{cell}</th>
                                                    ))}
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-gray-200">
                                                {bodyRows.map((row, ri) => (
                                                    <tr key={ri} className="bg-white odd:bg-light-gray/60">
                                                        {row.map((cell, ci) => (
                                                            <td key={ci} className="px-4 py-3">{renderInlineMarkdown(cell)}</td>
                                                        ))}
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                );
                            }
                            return <p key={idx}>{renderInlineMarkdown(block)}</p>;
                        })}
                    </div>

                    {/* Author Box */}
                    <div className="mt-12 p-6 bg-light-gray rounded-2xl border border-gray-200 flex flex-col sm:flex-row items-center gap-6">
                        <Image 
                            src={currentPost.author.image} 
                            alt={isEs ? `${currentPost.author.name}, corredor de seguros Medicare licenciado en Florida NPN ${currentPost.author.npn}` : `${currentPost.author.name}, licensed Florida Medicare insurance broker NPN ${currentPost.author.npn}`} 
                            className="w-full h-full object-cover" 
                            containerClassName="w-20 h-20 rounded-full border-2 border-primary overflow-hidden flex-shrink-0"
                            loading="lazy"
                            width="80"
                            height="80"
                        />
                        <div className="text-center sm:text-left flex-grow">
                            <p className="font-black text-primary text-lg">{currentPost.author.name}</p>
                            <p className="text-xs text-[#8A6000] font-bold uppercase tracking-wider mb-2">{currentPost.author.title} | NPN: {currentPost.author.npn}</p>
                            <p className="text-xs text-gray-700 leading-relaxed">
                                {isEs 
                                    ? 'Especialista independiente en Medicare y seguros de vida en Florida. Ofrece orientación profesional sin costo ni compromiso.' 
                                    : 'Independent Medicare and life insurance specialist in Florida. Providing objective guidance with no hidden fees.'}
                            </p>
                        </div>
                        <button
                            onClick={onOpenQuote}
                            className="bg-accent text-primary font-black text-xs uppercase tracking-widest px-5 py-3 rounded-xl hover:bg-[#FFB81C] transition-all whitespace-nowrap shadow-sm"
                        >
                            {isEs ? 'Solicitar Asesoría Gratis' : 'Request Free Consultation'}
                        </button>
                    </div>
                </article>
            </div>
        );
    }

    // Blog Hub List View
    const title = isEs 
        ? 'Guías Medicare y Seguros Florida 2026–2027 | AHB Insurance' 
        : '2026–2027 Florida Medicare & Life Guides | AHB Insurance';

    const description = isEs 
        ? 'Guías 2026–2027 sobre Medicare AEP, Medigap vs Advantage, gastos finales e IUL en Florida revisadas por el broker Andrés H. Bozo (NPN 21228432).' 
        : '2026–2027 Florida Medicare AEP checklists, Medigap vs Advantage, burial insurance costs & IUL guides reviewed by licensed broker Andres Bozo (NPN 21228432).';

    const filteredPosts = BLOG_POSTS.filter(post => {
        const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
        const postTitle = isEs ? post.title.es : post.title.en;
        const postExcerpt = isEs ? post.excerpt.es : post.excerpt.en;
        const matchesSearch = postTitle.toLowerCase().includes(searchTerm.toLowerCase()) || 
                              postExcerpt.toLowerCase().includes(searchTerm.toLowerCase());
        return matchesCategory && matchesSearch;
    });

    const canonical = `${baseUrl}${isEs ? '/es/blog' : '/blog'}`;

    const blogBreadcrumbSchema = {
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
                "name": isEs ? "Blog y Artículos" : "Blog & Articles",
                "item": canonical
            }
        ]
    };

    const statewideGuides = [
        { href: isEs ? '/es/seguro-medicare-florida' : '/medicare-florida', label: isEs ? 'Medicare y Medigap FL' : 'Florida Medicare Plan G & N' },
        { href: isEs ? '/es/gastos-finales' : '/final-expense', label: isEs ? 'Seguro de Gastos Finales' : 'Burial & Final Expense FL' },
        { href: isEs ? '/es/iul-jubilacion' : '/iul-retirement', label: isEs ? 'Seguros IUL Florida' : 'Florida IUL Strategies' },
        { href: isEs ? '/es/anualidades-florida' : '/annuities-florida', label: isEs ? 'Anualidades Fijas MYGA/FIA' : 'Florida Fixed Annuities' },
        { href: isEs ? '/es/dental-vision-florida' : '/dental-vision-florida', label: isEs ? 'Dental y Visión Senior' : 'Dental, Vision & Hearing' },
        { href: isEs ? '/es/guias-ciudades' : '/city-guides', label: isEs ? 'Guías Locales por Condado' : 'Florida City & County Guides' }
    ];

    return (
        <div className="bg-white min-h-screen text-dark-gray font-sans pb-24 md:pb-16">
            <SEOHead 
                title={title}
                description={description}
                language={language}
                ogImage="https://www.ahbinsurancesolutions.com/og-image.png"
                ogImageAlt={isEs ? "Blog y Artículos sobre Seguros en Florida - AHB Insurance" : "Florida Insurance Blog & Articles - AHB Insurance"}
                datePublished="2024-01-15"
                dateModified="2026-11-21"
                schema={blogBreadcrumbSchema}
            />

            <div className="bg-light-gray border-b border-gray-200 py-3">
                <div className="container mx-auto px-4 md:px-6 text-xs text-gray-600 font-medium flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                        <a href={isEs ? '/es' : '/'} className="hover:text-primary transition-colors">
                            {isEs ? 'Inicio' : 'Home'}
                        </a>
                        <span>/</span>
                        <span className="text-primary font-bold">{isEs ? 'Blog y Artículos' : 'Blog & Articles'}</span>
                    </div>
                    <span className="text-gray-700 font-semibold">
                        {isEs ? 'Por Andrés H. Bozo (NPN 21228432) · Actualizado: 21 Nov 2026' : 'By Andres H. Bozo (NPN 21228432) · Updated: Nov 21, 2026'}
                    </span>
                </div>
            </div>

            <section className="bg-primary text-white py-12 md:py-16">
                <div className="container mx-auto px-4 md:px-6 text-center max-w-3xl">
                    <span className="bg-accent text-primary text-xs font-black uppercase tracking-widest px-3 py-1 rounded-full mb-3 inline-block">
                        {isEs ? 'Autoridad Tópica en Florida' : 'Florida Topic Authority'}
                    </span>
                    <h1 className="text-3xl md:text-5xl font-black font-heading mb-4">
                        {isEs ? 'Guías de Medicare y Seguros en Florida 2026–2027' : 'Florida Medicare & Insurance Knowledge Hub'}
                    </h1>
                    <p className="text-gray-200 text-sm md:text-base font-medium mb-6">
                        {isEs 
                            ? 'Guías detalladas para ayudar a la comunidad de Florida a tomar decisiones informadas sobre Medicare, gastos finales, anualidades e IUL.' 
                            : 'In-depth guides designed to help Florida retirees and families navigate Medicare, burial insurance, annuities, and tax-advantaged retirement planning.'}
                    </p>
                    <div className="flex flex-wrap justify-center gap-2 pt-2">
                        {statewideGuides.map((g) => (
                            <a
                                key={g.href}
                                href={g.href}
                                className="text-xs font-bold bg-white/10 hover:bg-accent hover:text-primary text-white border border-white/20 px-3 py-1.5 rounded-lg transition-colors"
                            >
                                {g.label}
                            </a>
                        ))}
                    </div>
                </div>
            </section>

            <section className="container mx-auto px-4 md:px-6 py-10 max-w-6xl">
                {/* Search & Category Bar */}
                <div className="flex flex-col md:flex-row gap-4 justify-between items-center mb-10 pb-6 border-b border-gray-200">
                    <div className="w-full md:w-80">
                        <input 
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder={isEs ? 'Buscar artículos...' : 'Search articles...'}
                            className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </div>
                    <div className="flex flex-wrap gap-2 w-full md:w-auto">
                        {[
                            { id: 'all', label: isEs ? 'Todos' : 'All' },
                            { id: 'medicare', label: 'Medicare' },
                            { id: 'final-expense', label: isEs ? 'Gastos Finales' : 'Final Expense' },
                            { id: 'iul', label: 'IUL' }
                        ].map(cat => (
                            <button
                                key={cat.id}
                                onClick={() => setSelectedCategory(cat.id)}
                                className={`px-4 py-2 rounded-xl text-xs font-bold uppercase transition-all ${selectedCategory === cat.id ? 'bg-primary text-white shadow' : 'bg-light-gray text-gray-700 hover:bg-gray-200'}`}
                            >
                                {cat.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Articles Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {filteredPosts.map(post => {
                        const postSlug = isEs ? post.slug.es : post.slug.en;
                        const postTitle = isEs ? post.title.es : post.title.en;
                        const postExcerpt = isEs ? post.excerpt.es : post.excerpt.en;
                        const postLink = isEs ? `/es/blog/${postSlug}` : `/blog/${postSlug}`;

                        return (
                            <a 
                                key={post.id}
                                href={postLink}
                                className="group bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
                            >
                                <div className="h-48 overflow-hidden relative">
                                    {(() => {
                                        const responsiveProps = getResponsiveImageProps(post.image, false);
                                        return (
                                            <Image 
                                                src={post.image} 
                                                srcSet={responsiveProps.srcSet}
                                                sizes={responsiveProps.sizes}
                                                alt={`${postTitle} — AHB Insurance Solutions Florida`} 
                                                width="400"
                                                height="225"
                                                loading="lazy"
                                                containerClassName="w-full h-full"
                                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            />
                                        );
                                    })()}
                                    <span className="absolute top-3 left-3 bg-primary text-white text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded z-20">
                                        {post.category}
                                    </span>
                                </div>
                                <div className="p-6 flex-grow flex flex-col justify-between">
                                    <div>
                                        <div className="flex items-center gap-2 text-xs text-gray-600 mb-2 font-medium">
                                            <span>{post.date}</span>
                                            <span>•</span>
                                            <span>{post.readTime}</span>
                                        </div>
                                        <h2 className="font-bold text-lg text-primary group-hover:text-secondary transition-colors mb-2 leading-snug">
                                            {postTitle}
                                        </h2>
                                        <p className="text-xs text-gray-600 line-clamp-3 leading-relaxed mb-4">
                                            {postExcerpt}
                                        </p>
                                    </div>
                                    <span className="text-xs font-black text-secondary group-hover:text-primary transition-colors flex items-center gap-1 uppercase tracking-widest">
                                        {isEs ? 'Leer Artículo' : 'Read Article'} ➔
                                    </span>
                                </div>
                            </a>
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default BlogHubPage;
