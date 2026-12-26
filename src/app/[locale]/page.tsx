import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { LineMotif } from '@/components/LineMotif';
import { getCompanyFacts } from '@/data/company-facts';
import { getFeaturedProject, type PublicProject } from '@/data/projects';
import { getServices, getSupportingCapabilities } from '@/data/services';
import { CONTACT_EMAIL, DESCRIPTION, SCHEDULING_URL, officeCities } from '@/lib/company';
import { contactHref } from '@/lib/contact-link';
import { contentPath, localePath, toLocale } from '@/lib/locale-url';
import { EnglishLabel } from '@/components/EnglishOriginal';
import { pageMetadata } from '@/lib/metadata';

// What people search for. The tagline is the visible heading.
const PAGE_TITLE = {
    en: 'Enterprise Systems, AI & API Integration | ScaleJade',
    id: 'Sistem Perusahaan, AI & Integrasi API | ScaleJade',
} as const;

const TEXT_LINK = 'font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const lang = toLocale(locale);
    return pageMetadata({ locale, path: '', title: PAGE_TITLE[lang], description: DESCRIPTION[lang] });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const lang = toLocale(locale);
    const to = (path: string) => localePath(locale, path);

    const t = await getTranslations({ locale, namespace: 'Hero' });
    const h = await getTranslations({ locale, namespace: 'Home' });

    const featured = await getFeaturedProject(lang);
    const facts = getCompanyFacts(lang);
    const services = getServices(lang);
    const supporting = getSupportingCapabilities(lang);

    const industries = [
        { key: 'public', href: '/sectors/public-sector' },
        { key: 'technology', href: '/partners' },
        { key: 'enterprise', href: '/services/software-engineering' },
    ] as const;

    return (
        <div className="bg-canvas text-ink-950 selection:bg-scalejade-600 selection:text-white">
            {/* Everything here is visible in the server HTML. The entrance is
                CSS only, so the hero never waits for JavaScript. */}
            <section className="relative overflow-hidden bg-paper px-6 pb-16 pt-16 md:pb-28 md:pt-28">
                <LineMotif className="pointer-events-none absolute -right-24 top-0 hidden h-full w-auto lg:block" />
                <div className="relative mx-auto max-w-7xl">
                    <p className="reveal text-[0.9375rem] font-medium leading-normal text-ink-700 md:text-base">
                        {t('badge')} <span className="max-sm:hidden" aria-hidden="true">·</span>{' '}
                        <span className="whitespace-nowrap font-semibold text-scalejade-800 max-sm:block">{officeCities(lang)}</span>
                    </p>
                    <h1 className="reveal reveal-delay-1 mt-6 max-w-[19ch] text-[clamp(2.375rem,4.4vw+1rem,4.75rem)] font-semibold leading-[1.04] tracking-[-0.028em] text-ink-950 text-balance md:mt-8">
                        {t('title')}
                    </h1>
                    <p className="reveal reveal-delay-2 mt-6 max-w-[56ch] text-[clamp(1.0625rem,0.6vw+0.9rem,1.25rem)] leading-[1.6] text-ink-700 md:mt-8">
                        {t('subtitle')}
                    </p>
                    <div className="reveal reveal-delay-3 mt-9 flex flex-col gap-3 sm:flex-row md:mt-11">
                        <ButtonLink href={contactHref(locale, { from: '/' })}>{t('cta_primary')}</ButtonLink>
                        <ButtonLink href={to('/services')} tone="outline" arrow={false}>{t('cta_secondary')}</ButtonLink>
                    </div>
                </div>
            </section>

            {/* Company at a glance: rows on a phone, three columns from md up. */}
            <section className="bg-paper px-6" aria-label={h('facts.label')}>
                <ul className="mx-auto grid max-w-7xl grid-cols-1 divide-y divide-ink-950/15 border-t border-ink-950/15 md:grid-cols-3 md:divide-x md:divide-y-0">
                    {facts.map(({ key, value, detail }) => (
                        <li key={key} className="flex items-center gap-6 py-5 md:gap-4 md:py-8 md:pl-6 md:pr-4 md:first:pl-0 lg:gap-6 lg:py-10 lg:pl-10">
                            <span className="w-[4.25rem] shrink-0 text-5xl font-semibold leading-none tracking-[-0.04em] text-scalejade-800 tabular-nums md:w-auto lg:text-6xl">
                                {String(value).padStart(2, '0')}
                            </span>
                            <span className="leading-snug">
                                <span className="block text-lg font-medium md:text-base lg:text-lg">{h(`facts.${key}`)}</span>
                                {detail && <span className="mt-1 block text-ink-700">{detail}</span>}
                            </span>
                        </li>
                    ))}
                </ul>
            </section>

            {/* Capabilities: an index of four offers, one line each. */}
            <section className="border-t border-line px-6 py-16 md:py-28" aria-labelledby="services-heading">
                <div className="mx-auto max-w-7xl">
                    <SectionHeading id="services-heading" label={h('services.label')} title={h('services.title')} />
                    <ul className="mt-10 border-t border-ink-950/15 md:mt-14">
                        {services.map((service) => (
                            <li key={service.slug} className="border-b border-ink-950/15">
                                <Link
                                    href={to(service.href)}
                                    className="group grid grid-cols-[1fr_auto] items-center gap-x-6 gap-y-2 py-7 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-scalejade-600 md:grid-cols-[minmax(0,4fr)_minmax(0,6fr)_auto] md:gap-x-12 md:py-9"
                                >
                                    <h3 className="text-2xl font-semibold leading-tight tracking-tight transition-colors group-hover:text-scalejade-700 md:text-[1.75rem]">{service.name}</h3>
                                    <p className="col-start-1 leading-relaxed text-ink-700 text-pretty md:col-start-2 md:text-lg">{service.offer}</p>
                                    <ArrowRight className="col-start-2 row-span-2 row-start-1 h-5 w-5 text-scalejade-700 transition-transform group-hover:translate-x-1 md:col-start-3 md:row-span-1" aria-hidden="true" />
                                </Link>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-8 leading-relaxed text-ink-700">
                        {h('services.supporting')}:{' '}
                        {supporting.map((item, index) => (
                            <span key={item.slug}>
                                {index > 0 && ' · '}
                                <Link href={to(item.href)} className={TEXT_LINK}>{item.name}</Link>
                            </span>
                        ))}
                    </p>
                </div>
            </section>

            {/* Industries: financial services leads, three more follow. */}
            <section className="border-t border-line bg-paper px-6 py-16 md:py-28" aria-labelledby="industries-heading">
                <div className="mx-auto max-w-7xl">
                    <SectionHeading id="industries-heading" label={h('industries.label')} title={h('industries.title')} />
                    <div className="mt-10 grid grid-cols-1 gap-x-12 gap-y-4 border-t border-ink-950/15 pt-8 md:mt-14 md:grid-cols-3 md:pt-10">
                        <h3 className="text-2xl font-semibold leading-tight tracking-tight md:text-[1.75rem]">{h('industries.finance.name')}</h3>
                        <div className="md:col-span-2">
                            <p className="mb-6 max-w-[50ch] text-lg leading-relaxed text-ink-700 md:text-[1.375rem] md:leading-[1.5]">{h('industries.finance.body')}</p>
                            <ArrowLink href={to('/sectors/financial-institutions')}>
                                {h('industries.more')}
                                <span className="sr-only">: {h('industries.finance.name')}</span>
                            </ArrowLink>
                        </div>
                    </div>
                    <ul className="mt-10 grid grid-cols-1 gap-x-12 md:mt-14 md:grid-cols-3">
                        {industries.map(({ key, href }) => (
                            <li key={key} className="border-t border-ink-950/15 py-6 md:pb-0">
                                <h3 className="text-xl font-semibold tracking-tight">
                                    <Link href={to(href)} className="underline-offset-4 hover:text-scalejade-700 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-scalejade-600">
                                        {h(`industries.${key}.name`)}
                                    </Link>
                                </h3>
                                <p className="mt-2 max-w-[44ch] leading-relaxed text-ink-700">{h(`industries.${key}.body`)}</p>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-6 flex flex-col gap-4 border-t border-ink-950/15 pt-6 sm:flex-row sm:items-center sm:justify-between md:mt-12">
                        <p className="text-ink-700">
                            {h('industries.also')}:{' '}
                            <Link href={to('/sectors/education-research')} className={TEXT_LINK}>{h('industries.education')}</Link>
                        </p>
                        <ArrowLink href={to('/sectors')}>{h('industries.cta')}</ArrowLink>
                    </div>
                </div>
            </section>

            {/* Only a reviewed, deliberately featured project. Otherwise nothing at all. */}
            {featured && <FeaturedWork project={featured} locale={locale} />}

            {/* Engineering partnerships */}
            <section className="bg-jade-deep px-6 py-16 text-white md:py-28" aria-labelledby="partners-heading">
                <div className="mx-auto max-w-7xl">
                    <p className="text-sm font-medium text-scalejade-200">{h('partners.label')}</p>
                    <h2 id="partners-heading" className="mt-4 max-w-[20ch] text-3xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl">
                        {h('partners.title')}
                    </h2>
                    <div className="mt-8 grid grid-cols-1 gap-x-12 gap-y-8 md:mt-12 md:grid-cols-3 md:border-t md:border-white/20 md:pt-8">
                        <p className="max-w-[28ch] text-lg leading-relaxed text-scalejade-100 max-md:max-w-none">{h('partners.audience')}</p>
                        <div className="md:col-span-2">
                            <p className="max-w-[56ch] text-lg leading-relaxed text-white/85 md:text-xl md:leading-relaxed">{h('partners.body')}</p>
                            <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                                <ButtonLink href={contactHref(locale, { intent: 'partner', from: '/' })} tone="light">{h('partners.cta')}</ButtonLink>
                                <ArrowLink href={to('/partners')} tone="light">{h('partners.more')}</ArrowLink>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact */}
            <section className="px-6 py-20 md:py-32" aria-labelledby="close-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="close-heading" className="max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:text-6xl">{h('close.title')}</h2>
                    <p className="mb-9 mt-5 max-w-[52ch] text-lg leading-relaxed text-ink-700 md:text-xl md:leading-relaxed">{h('close.body')}</p>
                    <div className="flex flex-col items-start gap-6 md:flex-row md:flex-wrap md:items-center md:gap-x-8">
                        <ButtonLink href={contactHref(locale, { from: '/' })}>{h('close.cta')}</ButtonLink>
                        <p className="text-ink-700">
                            {h('close.email')}{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className={TEXT_LINK}>{CONTACT_EMAIL}</a>
                        </p>
                        <a href={SCHEDULING_URL} className={TEXT_LINK}>{h('close.call')}</a>
                    </div>
                </div>
            </section>
        </div>
    );
}

function SectionHeading({ id, label, title }: { id: string; label: string; title: string }) {
    return (
        <div>
            <p className="text-sm font-medium text-scalejade-700">{label}</p>
            <h2 id={id} className="mt-4 max-w-[24ch] text-3xl font-semibold leading-[1.1] tracking-tight text-ink-950 text-balance md:text-5xl">
                {title}
            </h2>
        </div>
    );
}

async function FeaturedWork({ project, locale }: { project: PublicProject; locale: string }) {
    const h = await getTranslations({ locale, namespace: 'Home.featured' });
    const p = await getTranslations({ locale, namespace: 'Portfolio' });
    const decision = project.built[0];

    return (
        <section className="border-t border-line px-6 py-16 md:py-28" aria-labelledby="featured-heading">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
                <div>
                    <p className="text-sm font-medium text-scalejade-700">
                        {h('label')} <span lang={project.language} className="text-ink-500">· {project.clientName ?? project.clientClassification}</span>
                        <EnglishLabel show={project.language !== locale} />
                    </p>
                    <h2 id="featured-heading" lang={project.language} className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">
                        {project.title}
                    </h2>
                    <p lang={project.language} className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-700">{project.summary}</p>
                    <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
                        <ButtonLink href={contentPath(locale, `/portfolio/${project.slug}`, project.languages)} tone="outline">{h('cta')}</ButtonLink>
                        <ArrowLink href={localePath(locale, '/portfolio')}>{h('more')}</ArrowLink>
                    </div>
                </div>
                <dl className="space-y-8 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                    {project.challenge && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('challenge')}</dt>
                            <dd lang={project.language} className="mt-2 leading-relaxed text-ink-700">{project.challenge}</dd>
                        </div>
                    )}
                    {decision && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('built')}</dt>
                            <dd lang={project.language} className="mt-2 leading-relaxed text-ink-700">{decision}</dd>
                        </div>
                    )}
                    {project.highlights.length > 0 && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('metrics_header')}</dt>
                            <dd className="mt-2">
                                <ul lang={project.language} className="space-y-2 font-medium text-ink-950">
                                    {project.highlights.slice(0, 3).map((item) => <li key={item}>{item}</li>)}
                                </ul>
                            </dd>
                        </div>
                    )}
                </dl>
            </div>
        </section>
    );
}
