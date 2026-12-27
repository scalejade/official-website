import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { ConvergeArt } from '@/components/ConvergeArt';
import { CORE_SECTORS } from '@/data/sectors';
import { getAllProjects } from '@/data/projects';
import { contactHref } from '@/lib/contact-link';
import { SITE_URL as BASE, localePath, localizedUrl, toLocale } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

type Also = { title: string; body: string; href?: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'SectorDetails' });
    return pageMetadata({ locale, path: '/sectors', title: t('meta_title'), description: t('meta_description') });
}

export default async function SectorsPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'SectorDetails' });
    const s = await getTranslations({ locale, namespace: 'Sectors' });
    const p = await getTranslations({ locale, namespace: 'SectorPages' });
    const projects = await getAllProjects(toLocale(locale));

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: t('header_badge'),
                        description: t('meta_description'),
                        url: localizedUrl(locale, '/sectors'),
                        isPartOf: { '@id': `${BASE}/#website` },
                        hasPart: CORE_SECTORS.map((sector) => ({
                            '@type': 'WebPage',
                            name: s(sector.messageKey),
                            url: localizedUrl(locale, `/sectors/${sector.slug}`),
                        })),
                    }),
                }}
            />

            {/* The artwork fills the right side from lg up; below that, it is a small faded corner. */}
            <section className="relative isolate overflow-hidden bg-paper px-6 pb-16 pt-20 md:pb-24 md:pt-28">
                <ConvergeArt className="pointer-events-none absolute right-0 top-0 -z-10 h-28 w-56 opacity-80 mask-[linear-gradient(to_bottom_left,#000_35%,transparent_72%)] md:h-36 md:w-80 lg:h-full lg:w-1/2 lg:max-w-[56rem] lg:opacity-100 lg:mask-none xl:w-[62.5%]" />
                <div className="mx-auto max-w-7xl">
                    <p className="flex items-center gap-3 text-sm font-medium text-scalejade-700">
                        <span className="h-px w-7 bg-scalejade-600 max-md:hidden" aria-hidden="true" />
                        {t('header_badge')}
                    </p>
                    <h1 className="mt-5 max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:text-6xl">
                        {t('header_title')} <span className="text-scalejade-800">{t('header_highlight')}</span>
                    </h1>
                    <p className="mt-6 max-w-[58ch] text-pretty lg:max-w-[44ch] text-lg leading-relaxed text-ink-700 md:text-xl">{t('header_sub')}</p>
                </div>
            </section>

            <section className="border-t border-line px-6 py-8 md:py-12" aria-labelledby="core-sectors-heading">
                <h2 id="core-sectors-heading" className="sr-only">{t('core_heading')}</h2>
                <ul className="mx-auto max-w-7xl divide-y divide-line">
                    {CORE_SECTORS.map((sector) => {
                        const count = projects.filter((project) => project.sector === sector.messageKey).length;
                        return (
                            <li key={sector.slug} className="grid grid-cols-1 gap-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:py-12">
                                <div>
                                    <h3 className="text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{s(sector.messageKey)}</h3>
                                    {count > 0 && <p className="mt-2 text-sm text-ink-700">{t('count_studies', { count })}</p>}
                                </div>
                                <div>
                                    <p className="mb-6 max-w-[58ch] text-lg leading-relaxed text-ink-700">{p(`${sector.slug}.card_summary`)}</p>
                                    <ArrowLink href={localePath(locale, `/sectors/${sector.slug}`)}>
                                        {t('view')}
                                        <span className="sr-only">: {s(sector.messageKey)}</span>
                                    </ArrowLink>
                                </div>
                            </li>
                        );
                    })}
                </ul>
            </section>

            <section className="border-t border-line bg-paper px-6 py-16 md:py-20" aria-labelledby="also-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="also-heading" className="text-2xl font-semibold tracking-tight">{t('also_title')}</h2>
                    <dl className="mt-8 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
                        {(t.raw('also') as Also[]).map((item) => (
                            <div key={item.title} className="border-t border-ink-950/15 pt-6">
                                <dt className="text-lg font-semibold">
                                    {item.href ? (
                                        <Link href={localePath(locale, item.href)} className="underline underline-offset-4 hover:text-scalejade-700">{item.title}</Link>
                                    ) : (
                                        item.title
                                    )}
                                </dt>
                                <dd className="mt-2 max-w-[54ch] leading-relaxed text-ink-700">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="border-t border-line px-6 py-20 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t('cta_title')}</h2>
                    <p className="mb-8 mt-4 max-w-[54ch] text-lg leading-relaxed text-ink-700">{t('cta_sub')}</p>
                    <ButtonLink href={contactHref(locale, { from: '/sectors' })}>{t('cta_button')}</ButtonLink>
                </div>
            </section>
        </div>
    );
}
