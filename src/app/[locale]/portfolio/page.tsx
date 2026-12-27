import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { Metadata } from 'next';

import { ButtonLink } from '@/components/ButtonLink';
import { WaveArt } from '@/components/WaveArt';
import { contactHref } from '@/lib/contact-link';
import { BOTH_LANGUAGES, ENGLISH_ONLY, SITE_URL as BASE, contentPath, localizedUrl, toLocale } from '@/lib/locale-url';
import { listPath, pageMetadata } from '@/lib/metadata';
import { EnglishLabel } from '@/components/EnglishOriginal';
import { getAllProjects, SECTORS, type Sector } from '@/data/projects';
import { CoverSlideshow } from '@/components/CoverSlideshow';
import { Pagination, PAGE_SIZE, paginate } from '@/components/Pagination';


type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ sector?: string; page?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { locale } = await params;
    const { sector, page } = await searchParams;
    const t = await getTranslations({ locale, namespace: 'Portfolio' });
    const projects = await getAllProjects();
    // A list of English write-ups under an Indonesian heading is not an Indonesian page.
    const translated = projects.length === 0 || projects.some((project) => project.languages.includes('id'));
    return pageMetadata({
        locale,
        path: sector ? '/portfolio' : listPath('/portfolio', page, Math.ceil(projects.length / PAGE_SIZE.projects)),
        title: t('meta_title'),
        description: t('meta_description'),
        languages: translated ? BOTH_LANGUAGES : ENGLISH_ONLY,
        index: projects.length > 0,
    });
}

export default async function PortfolioPage({ params, searchParams }: Props) {
    const { locale } = await params;
    const { sector, page } = await searchParams;
    const prefix = locale === 'en' ? '' : `/${locale}`;

    const t = await getTranslations({ locale, namespace: 'Portfolio' });
    const sectorNames = await getTranslations({ locale, namespace: 'Sectors' });

    const projects = await getAllProjects(toLocale(locale));
    // Only sectors with at least one published engagement get a filter.
    const sectorsInUse = SECTORS.filter((key) => projects.some((p) => p.sector === key));

    const active = sectorsInUse.includes(sector as Sector) ? (sector as Sector) : null;
    const filtered = active ? projects.filter((p) => p.sector === active) : projects;
    const { currentPage, totalPages, pageItems: shown } = paginate(filtered, page, PAGE_SIZE.projects);
    const pageHref = (n: number) => {
        const query = new URLSearchParams();
        if (active) query.set('sector', active);
        if (n > 1) query.set('page', String(n));
        const qs = query.toString();
        return `${prefix}/portfolio${qs ? `?${qs}` : ''}`;
    };

    const filters: { key: Sector | null; label: string }[] = [
        { key: null, label: t('filter_all') },
        ...sectorsInUse.map((key) => ({ key, label: sectorNames(key) })),
    ];

    return (
        <div className={`bg-canvas ${projects.length > 0 ? 'pb-24 md:pb-32' : ''}`}>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        "@context": "https://schema.org",
                        "@type": "CollectionPage",
                        "name": t('meta_title'),
                        "description": t('meta_description'),
                        "url": localizedUrl(locale, '/portfolio'),
                        "isPartOf": { "@id": `${BASE}/#website` },
                        "mainEntity": {
                            "@type": "ItemList",
                            "numberOfItems": projects.length,
                            "itemListElement": projects.map((project, idx) => ({
                                "@type": "ListItem",
                                "position": idx + 1,
                                "name": project.title,
                                "description": project.summary,
                                "url": localizedUrl(project.language, `/portfolio/${project.slug}`)
                            }))
                        }
                    })
                }}
            />

            {/* 1. Header */}
            <section className="relative isolate overflow-hidden border-b border-line bg-paper px-6 pb-16 pt-20 md:pb-24 md:pt-28" aria-labelledby="portfolio-heading">
                <WaveArt className="pointer-events-none absolute right-0 top-0 -z-10 h-28 w-56 opacity-80 mask-[linear-gradient(to_bottom_left,#000_35%,transparent_72%)] md:h-36 md:w-80 lg:h-full lg:w-[42%] lg:max-w-[52rem] lg:opacity-100 lg:mask-[linear-gradient(to_left,#000_60%,transparent)] xl:w-1/2" />
                <div className="mx-auto max-w-7xl lg:pr-[min(36vw,30rem)]">
                <span className="mb-5 flex items-center gap-3 text-sm font-medium text-scalejade-700">
                    <span className="h-px w-7 bg-scalejade-600 max-md:hidden" aria-hidden="true" />
                    {t('badge')}
                </span>
                <h1
                    id="portfolio-heading"
                    className="text-4xl md:text-6xl font-semibold leading-[1.06] tracking-tight text-ink-950 mb-6"
                >
                    {t('title')} <span className="text-scalejade-800">{t('title_highlight')}</span>
                </h1>
                <p className="text-lg md:text-xl text-ink-700 leading-relaxed text-pretty max-w-[58ch] lg:max-w-[44ch]">
                    {projects.length > 0 ? t('subtitle') : t('none')}
                </p>
                {projects.length === 0 && (
                    <div className="mt-9">
                        <ButtonLink href={contactHref(locale, { from: '/portfolio' })}>{t('none_cta')}</ButtonLink>
                    </div>
                )}
                {projects.length > 0 && (
                    <p className="mt-6 text-sm text-ink-700 leading-relaxed max-w-[70ch] flex items-start gap-2">
                        <ShieldCheck className="w-4 h-4 mt-0.5 shrink-0 text-scalejade-600" aria-hidden="true" />
                        {t('nda_note')}
                    </p>
                )}
                </div>
            </section>

            {/* From here on, 83rem = the site's 80rem grid plus the side padding. */}
            {/* 2. Sector filter — plain links, so every filtered view is crawlable
                and shareable without client-side state. */}
            {projects.length > 0 && (
            <section className="mx-auto mb-10 mt-12 max-w-[83rem] px-6 md:mt-16">
                <nav className="flex flex-wrap gap-2" aria-label={t('filter_label')}>
                    {filters.map(({ key, label }) => (
                        <Link
                            key={key ?? 'all'}
                            href={key ? `${prefix}/portfolio?sector=${key}` : `${prefix}/portfolio`}
                            aria-current={active === key ? 'true' : undefined}
                            scroll={false}
                            className={`rounded-[3px] border px-3.5 py-2 text-[13px] font-medium tracking-[0.01em] transition-colors ${
                                active === key
                                    ? 'border-scalejade-600 bg-scalejade-50 text-scalejade-700'
                                    : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                            }`}
                        >
                            {label}
                        </Link>
                    ))}
                </nav>
            </section>
            )}

            {projects.length > 0 && (
            <>
            {/* 3. Engagements */}
            <section className="px-6 max-w-[83rem] mx-auto" aria-label={t('badge')}>
                {shown.length === 0 ? (
                    <p className="text-slate-700">{t('empty')}</p>
                ) : (
                    <ol className="divide-y divide-slate-200 border-y border-slate-200">
                        {shown.map((project) => {
                            const href = contentPath(locale, `/portfolio/${project.slug}`, project.languages);
                            return (
                            <li key={project.slug} id={project.slug} className="scroll-mt-28">
                                <article className="grid grid-cols-1 gap-6 py-12 md:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] md:gap-12 md:py-16">
                                    <div className="text-sm font-medium leading-relaxed">
                                        <p className="text-scalejade-600 mb-2">
                                            {sectorNames(project.sector)}
                                        </p>
                                        <p lang={project.language} className="text-slate-500">{project.clientClassification}</p>
                                        {!project.isConfidential && project.clientName && (
                                            <p className="mt-1 font-semibold text-slate-900">{project.clientName}</p>
                                        )}
                                    </div>

                                    <div>
                                        {project.images.length > 0 && (
                                            <Link
                                                href={href}
                                                className="relative mb-8 block aspect-[16/9] overflow-hidden rounded-xl border border-slate-200 bg-surface"
                                                tabIndex={-1}
                                                aria-hidden="true"
                                            >
                                                <CoverSlideshow
                                                    images={project.images}
                                                    sizes="(max-width: 768px) 100vw, 840px"
                                                />
                                            </Link>
                                        )}
                                        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight mb-4">
                                            <Link href={href} hrefLang={project.language} lang={project.language} className="hover:text-scalejade-700 transition-colors">
                                                {project.title}
                                            </Link>
                                            <EnglishLabel show={project.language !== locale} />
                                        </h2>
                                        <p lang={project.language} className="text-slate-700 text-base md:text-lg leading-relaxed mb-8 max-w-[65ch]">
                                            {project.summary}
                                        </p>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                                            <div>
                                                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                                                    {t('metrics_header')}
                                                </h3>
                                                <ul lang={project.language} className="space-y-2">
                                                    {project.highlights.map((metric) => (
                                                        <li key={metric} className="text-sm font-medium text-slate-800 flex items-start gap-2">
                                                            <span className="text-scalejade-600 mt-0.5" aria-hidden="true">▪</span> {metric}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                            <div>
                                                <h3 className="text-sm font-semibold text-slate-900 mb-3">
                                                    {t('tech_header')}
                                                </h3>
                                                <ul className="flex flex-wrap gap-2">
                                                    {project.techStack.map((tech) => (
                                                        <li key={tech} className="px-3 py-1 bg-surface border border-slate-200 rounded-md text-xs font-semibold text-slate-600">
                                                            {tech}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        </div>

                                        <Link
                                            href={href}
                                            className="mt-8 inline-flex items-center gap-2 text-sm font-medium text-scalejade-700 hover:text-scalejade-800"
                                        >
                                            {t('read_case')}
                                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                                        </Link>
                                    </div>
                                </article>
                            </li>
                            );
                        })}
                    </ol>
                )}
                <Pagination currentPage={currentPage} totalPages={totalPages} hrefFor={pageHref} locale={locale} />
            </section>

            {/* 4. Close — every listing page ends with a next step. */}
            <section className="px-6 max-w-[83rem] mx-auto mt-24" aria-labelledby="portfolio-cta-heading">
                <div className="rounded-2xl bg-jade-deep p-10 md:p-14">
                    <h2 id="portfolio-cta-heading" className="text-3xl md:text-4xl font-semibold text-white tracking-tight mb-4">
                        {t('cta_title')}
                    </h2>
                    <p className="text-lg text-scalejade-100/85 leading-relaxed max-w-[56ch] mb-8">
                        {t('cta_body')}
                    </p>
                    <Link
                        href={contactHref(locale, { from: '/portfolio' })}
                        className="inline-flex items-center gap-2 bg-white text-ink-900 font-medium px-6 py-3.5 rounded-[3px] hover:bg-scalejade-50 transition-colors"
                    >
                        {t('cta_button')}
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                </div>
            </section>
            </>
            )}

        </div>
    );
}
