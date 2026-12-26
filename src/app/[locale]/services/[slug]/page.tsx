import { getTranslations } from 'next-intl/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import { ChevronRight } from 'lucide-react';
import { Metadata } from 'next';

import { ButtonLink } from '@/components/ButtonLink';
import { ScopeLists } from '@/components/ScopeLists';
import { getAllProjects } from '@/data/projects';
import { SERVICE_SLUGS, getServicePage, getServices } from '@/data/services';
import { contactHref } from '@/lib/contact-link';
import { SITE_URL as BASE, localePath, localizedUrl, toLocale } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

type Params = { params: Promise<{ slug: string; locale: string }> };

export function generateStaticParams() {
    return ['en', 'id'].flatMap((locale) => SERVICE_SLUGS.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
    const { slug, locale } = await params;
    const service = getServicePage(slug, toLocale(locale));
    if (!service) return {};
    return pageMetadata({ locale, path: `/services/${slug}`, title: `${service.searchTitle ?? service.name} | ScaleJade`, description: service.description });
}

export default async function ServiceDetailPage({ params }: Params) {
    const { slug, locale } = await params;
    const lang = toLocale(locale);
    const service = getServicePage(slug, lang);
    if (!service) notFound();

    const t = await getTranslations({ locale, namespace: 'ServicePages' });
    const contact = contactHref(locale, { service: service.key, from: `/services/${slug}` });
    // Only reviewed projects count (src/data/publication.ts).
    const hasWork = (await getAllProjects(lang)).length > 0;
    const opening = service.opening ?? service.summary;
    const related = getServices(lang).filter((item) => item.slug !== slug);

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify([
                        {
                            '@context': 'https://schema.org',
                            '@type': 'Service',
                            name: service.name,
                            description: opening,
                            url: localizedUrl(locale, `/services/${slug}`),
                            provider: { '@id': `${BASE}/#organization` },
                        },
                        {
                            '@context': 'https://schema.org',
                            '@type': 'BreadcrumbList',
                            itemListElement: [
                                { '@type': 'ListItem', position: 1, name: t('home'), item: localizedUrl(locale) },
                                { '@type': 'ListItem', position: 2, name: t('label'), item: localizedUrl(locale, '/services') },
                                { '@type': 'ListItem', position: 3, name: service.name, item: localizedUrl(locale, `/services/${slug}`) },
                            ],
                        },
                    ]),
                }}
            />

            <section className="bg-paper px-6 pb-16 pt-10 md:pb-24 md:pt-14">
                <div className="mx-auto max-w-7xl">
                    <nav aria-label={t('breadcrumb')}>
                        <ol className="flex flex-wrap items-center gap-1.5 text-sm text-ink-700">
                            <li><Link href={localePath(locale)} className="hover:text-scalejade-700 hover:underline">{t('home')}</Link></li>
                            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
                            <li><Link href={localePath(locale, '/services')} className="hover:text-scalejade-700 hover:underline">{t('label')}</Link></li>
                            <li aria-hidden="true"><ChevronRight className="h-3.5 w-3.5" /></li>
                            <li aria-current="page" className="text-ink-950">{service.name}</li>
                        </ol>
                    </nav>
                    <h1 className="mt-12 max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:mt-16 md:text-6xl">{service.name}</h1>
                    <p className="mb-9 mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-700 md:text-xl">{opening}</p>
                    <ButtonLink href={contact}>{service.cta}</ButtonLink>
                </div>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="problem-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-16">
                    <div>
                        <p className="text-sm font-medium text-scalejade-700">{t('problem')}</p>
                        <h2 id="problem-heading" className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-balance md:text-4xl">{service.problem.title}</h2>
                    </div>
                    <p className="max-w-[58ch] text-lg leading-relaxed text-ink-700 md:pt-9">{service.problem.body}</p>
                </div>
            </section>

            <section className="bg-record-approved/50 px-6 py-16 md:py-24" aria-labelledby="service-example-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
                    <div>
                        <p className="text-sm font-medium text-scalejade-800">{t('example')}</p>
                        <h2 id="service-example-heading" className="mt-4 text-2xl font-semibold leading-snug tracking-tight text-balance md:text-4xl">{service.example.title}</h2>
                        <p className="mt-5 max-w-[44ch] text-sm leading-relaxed text-ink-700">{t('example_note')}</p>
                    </div>
                    <ol className="border-t border-ink-950/15">
                        {service.example.steps.map((step, index) => (
                            <li key={step} className="flex gap-5 border-b border-ink-950/15 py-5 leading-relaxed">
                                <span className="font-semibold text-scalejade-800" aria-hidden="true">{index + 1}</span>
                                {step}
                            </li>
                        ))}
                    </ol>
                </div>
            </section>

            <section className="px-6 py-16 md:py-24" aria-labelledby="delivers-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="delivers-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('delivers')}</h2>
                    <dl className="mt-10 grid grid-cols-1 gap-x-16 md:grid-cols-2">
                        {service.delivers.map((item) => (
                            <div key={item.title} className="border-t border-line py-7">
                                <dt className="text-lg font-semibold">{item.title}</dt>
                                <dd className="mt-2 max-w-[54ch] leading-relaxed text-ink-700">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-8 border-l-2 border-scalejade-600 pl-6">
                        <h3 className="text-sm font-semibold text-scalejade-800">{t('boundary')}</h3>
                        <p className="mt-2 max-w-[60ch] text-lg leading-relaxed">{service.boundary}</p>
                    </div>
                </div>
            </section>

            {service.limits && service.estimate && (
                <ScopeLists
                    fit={service.fit && { title: t('fit'), items: service.fit }}
                    limits={{ title: t('limits'), items: service.limits }}
                    estimate={{ title: t('estimate'), items: service.estimate }}
                    note={t('estimate_note')}
                />
            )}

            <section className="bg-jade-deep px-6 py-16 text-white md:py-20">
                <div className="mx-auto flex max-w-7xl flex-col items-start gap-8 md:flex-row md:items-center md:justify-between">
                    <p className="max-w-[32ch] text-2xl font-semibold leading-snug tracking-tight md:text-3xl">{t('close_line')}</p>
                    <ButtonLink href={contact} tone="light">{service.cta}</ButtonLink>
                </div>
            </section>

            <nav className="px-6 py-12" aria-label={t('related')}>
                <div className="mx-auto flex max-w-7xl flex-wrap items-baseline gap-x-8 gap-y-3">
                    <p className="text-sm font-semibold text-ink-500">{t('related')}</p>
                    {related.map((item) => (
                        <Link key={item.slug} href={localePath(locale, item.href)} className="font-medium text-scalejade-800 underline-offset-4 hover:underline">
                            {item.name}
                        </Link>
                    ))}
                    {hasWork && (
                        <Link href={localePath(locale, '/portfolio')} className="font-medium text-scalejade-800 underline-offset-4 hover:underline">
                            {t('work')}
                        </Link>
                    )}
                </div>
            </nav>
        </div>
    );
}
