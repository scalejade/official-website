import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { ArrowLeft } from 'lucide-react';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { clearedClients, getCoreSector } from '@/data/sectors';
import { getPaperBySlug } from '@/data/papers';
import { getAllProjects } from '@/data/projects';
import { contactHref } from '@/lib/contact-link';
import { getServices } from '@/data/services';
import { SITE_URL as BASE, contentPath, localePath, localizedUrl, toLocale } from '@/lib/locale-url';
import { EnglishLabel } from '@/components/EnglishOriginal';
import { pageMetadata } from '@/lib/metadata';

type Block = { title: string; desc: string };
type Params = { params: Promise<{ slug: string; locale: string }> };

// Renders per request: published work and papers change between deploys.

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { slug, locale } = await params;
    const sector = getCoreSector(slug);
    if (!sector) return {};
    const p = await getTranslations({ locale, namespace: 'SectorPages' });
    return pageMetadata({ locale, path: `/sectors/${slug}`, title: p(`${slug}.meta_title`), description: p(`${slug}.claim`) });
}

export default async function SectorDetailPage({ params }: Params) {
    const { slug, locale } = await params;
    const sector = getCoreSector(slug);
    if (!sector) notFound();

    const s = await getTranslations({ locale, namespace: 'Sectors' });
    const p = await getTranslations({ locale, namespace: 'SectorPages' });
    const c = await getTranslations({ locale, namespace: 'SectorPages.common' });
    const d = await getTranslations({ locale, namespace: 'SectorDetails' });

    const pressures = p.raw(`${slug}.pressures`) as Block[];
    const systems = p.raw(`${slug}.systems`) as Block[];

    // Only what is published for this industry. With nothing to show, the
    // section is left out; it never borrows from another industry.
    const clients = clearedClients(sector);
    const work = (await getAllProjects(toLocale(locale))).filter((entry) => entry.sector === sector.messageKey);
    const papers = (await Promise.all(sector.paperSlugs.map((paperSlug) => getPaperBySlug(paperSlug)))).filter((paper) => paper !== undefined);
    const hasProof = clients.length > 0 || work.length > 0 || papers.length > 0;

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'WebPage',
                        name: s(sector.messageKey),
                        description: p(`${slug}.claim`),
                        url: localizedUrl(locale, `/sectors/${slug}`),
                        isPartOf: { '@id': `${BASE}/#website` },
                        publisher: { '@id': `${BASE}/#organization` },
                    }),
                }}
            />

            <section className="bg-paper px-6 pb-16 pt-10 md:pb-24 md:pt-14">
                <div className="mx-auto max-w-7xl">
                    <Link href={localePath(locale, '/sectors')} className="inline-flex items-center gap-2 text-sm text-ink-700 hover:text-scalejade-700 hover:underline">
                        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                        {c('back')}
                    </Link>
                    <h1 className="mt-12 max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight md:mt-16 md:text-6xl">{s(sector.messageKey)}</h1>
                    <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-700 md:text-xl">{p(`${slug}.claim`)}</p>
                </div>
            </section>

            <section className="bg-jade-deep px-6 py-16 text-white md:py-24" aria-labelledby="pressures-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="pressures-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{c('see_title')}</h2>
                    <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-white/85">{p(`${slug}.intro`)}</p>
                    <dl className="mt-12 grid grid-cols-1 gap-10 border-t border-white/20 pt-10 md:grid-cols-3 md:gap-12">
                        {pressures.map((item) => (
                            <div key={item.title}>
                                <dt className="text-lg font-semibold leading-snug">{item.title}</dt>
                                <dd className="mt-2.5 leading-relaxed text-white/85">{item.desc}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="px-6 py-16 md:py-24" aria-labelledby="systems-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="systems-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{c('build_title')}</h2>
                    <p className="mt-3 text-ink-700">{c('build_note')}</p>
                    <dl className="mt-10 grid grid-cols-1 gap-x-16 md:grid-cols-2">
                        {systems.map((item) => (
                            <div key={item.title} className="border-t border-line py-7">
                                <dt className="text-lg font-semibold">{item.title}</dt>
                                <dd className="mt-2 max-w-[56ch] leading-relaxed text-ink-700">{item.desc}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <nav className="border-t border-line px-6 py-10" aria-label={c('services')}>
                <div className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-8 gap-y-3">
                    <p className="text-sm font-semibold text-ink-500">{c('services')}</p>
                    {getServices(toLocale(locale)).map((item) => (
                        <Link key={item.slug} href={localePath(locale, item.href)} className="font-medium text-scalejade-800 underline-offset-4 hover:underline">
                            {item.name}
                        </Link>
                    ))}
                </div>
            </nav>

            {hasProof && (
                <section className="border-t border-line bg-paper px-6 py-16 md:py-24" aria-labelledby="proof-heading">
                    <div className="mx-auto max-w-7xl space-y-14">
                        <h2 id="proof-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{c('proof_title')}</h2>

                        {clients.length > 0 && (
                            <div>
                                <h3 className="mb-6 font-semibold">{c('proof_clients')}</h3>
                                <ul className="flex flex-wrap items-center gap-10">
                                    {clients.map((client) => (
                                        <li key={client.id} className="relative h-12 w-32 md:h-14 md:w-40">
                                            <Image src={client.logo_url} alt={client.name} fill className="object-contain object-left" sizes="160px" />
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {work.length > 0 && (
                            <div>
                                <h3 className="mb-2 font-semibold">{c('proof_work')}</h3>
                                <ul className="mb-6 divide-y divide-ink-950/15 border-b border-ink-950/15">
                                    {work.map((entry) => (
                                        <li key={entry.slug} className="py-6">
                                            <Link href={contentPath(locale, `/portfolio/${entry.slug}`, entry.languages)} hrefLang={entry.language} lang={entry.language} className="text-lg font-semibold underline-offset-4 hover:text-scalejade-700 hover:underline">
                                                {entry.title}
                                            </Link>
                                            <EnglishLabel show={entry.language !== locale} />
                                            <p lang={entry.language} className="mt-1 text-sm text-ink-700">{entry.clientClassification}</p>
                                        </li>
                                    ))}
                                </ul>
                                <ArrowLink href={localePath(locale, `/portfolio?sector=${sector.messageKey}`)}>{c('view_work')}</ArrowLink>
                            </div>
                        )}

                        {papers.length > 0 && (
                            <div>
                                <h3 className="mb-2 font-semibold">{c('proof_research')}</h3>
                                <ul className="divide-y divide-ink-950/15">
                                    {papers.map((paper) => (
                                        <li key={paper.slug} className="py-6">
                                            <h4 className="text-lg font-semibold"><span lang="en">{paper.title}</span><EnglishLabel show={locale === 'id'} /></h4>
                                            <p lang="en" className="mb-3 mt-2 max-w-[70ch] leading-relaxed text-ink-700">{paper.summary}</p>
                                            <ArrowLink href={`/research/${paper.slug}`}>{c('read_paper')}</ArrowLink>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </section>
            )}

            <section className="border-t border-line px-6 py-20 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <h2 className="max-w-[26ch] text-3xl font-semibold leading-tight tracking-tight text-balance md:text-4xl">{p(`${slug}.cta_title`)}</h2>
                    <p className="mb-8 mt-4 max-w-[58ch] text-lg leading-relaxed text-ink-700">{p(`${slug}.cta_body`)}</p>
                    <ButtonLink href={contactHref(locale, { from: `/sectors/${slug}` })}>{d('cta_button')}</ButtonLink>
                </div>
            </section>
        </div>
    );
}
