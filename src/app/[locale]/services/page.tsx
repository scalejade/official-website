import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { ServicesArt } from '@/components/PageArt';
import { getServices, getSupportingCapabilities } from '@/data/services';
import { contactHref } from '@/lib/contact-link';
import { SITE_URL as BASE, localePath, localizedUrl, toLocale } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'ServicePages' });
    return pageMetadata({ locale, path: '/services', title: t('meta_title'), description: t('meta_description') });
}

export default async function ServicesPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const lang = toLocale(locale);
    const t = await getTranslations({ locale, namespace: 'ServicePages' });
    const services = getServices(lang);
    const supporting = getSupportingCapabilities(lang);

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: t('label'),
                        description: t('meta_description'),
                        url: localizedUrl(locale, '/services'),
                        isPartOf: { '@id': `${BASE}/#website` },
                        mainEntity: {
                            '@type': 'ItemList',
                            itemListElement: services.map((service, index) => ({
                                '@type': 'ListItem',
                                position: index + 1,
                                name: service.name,
                                url: localizedUrl(locale, service.href),
                            })),
                        },
                    }),
                }}
            />

            <section className="relative isolate overflow-hidden bg-paper px-6 pb-16 pt-20 md:pb-24 md:pt-28">
                <ServicesArt />
                <div className="mx-auto max-w-7xl lg:pr-[min(36vw,30rem)]">
                    <p className="flex items-center gap-3 text-sm font-medium text-scalejade-700">
                        <span className="h-px w-7 bg-scalejade-600 max-md:hidden" aria-hidden="true" />
                        {t('label')}
                    </p>
                    <h1 className="mt-5 max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:text-6xl">
                        {t('title')} <span className="text-scalejade-800">{t('title_highlight')}</span>
                    </h1>
                    <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-700 md:text-xl">{t('intro')}</p>
                </div>
            </section>

            <section className="border-t border-line px-6 py-8 md:py-12" aria-label={t('label')}>
                <ul className="mx-auto max-w-7xl divide-y divide-line">
                    {services.map((service) => (
                        <li key={service.slug} className="grid grid-cols-1 gap-4 py-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 md:py-12">
                            <h2 className="text-2xl font-semibold leading-tight tracking-tight md:text-3xl">{service.name}</h2>
                            <div>
                                <p className="mb-6 max-w-[58ch] text-lg leading-relaxed text-ink-700">{service.summary}</p>
                                <ArrowLink href={localePath(locale, service.href)}>
                                    {t('view')}
                                    <span className="sr-only">: {service.name}</span>
                                </ArrowLink>
                            </div>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="start-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="start-heading" className="max-w-[24ch] text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-4xl">{t('start_title')}</h2>
                    <dl className="mt-10 grid grid-cols-1 gap-x-12 md:grid-cols-3">
                        {(t.raw('start') as { title: string; body: string }[]).map((item) => (
                            <div key={item.title} className="border-t border-ink-950/15 py-6">
                                <dt className="text-lg font-semibold tracking-tight">{item.title}</dt>
                                <dd className="mt-2 leading-relaxed text-ink-700">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="border-t border-line bg-paper px-6 py-16 md:py-20" aria-labelledby="supporting-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="supporting-heading" className="text-2xl font-semibold tracking-tight">{t('supporting_title')}</h2>
                    <p className="mt-3 max-w-[58ch] leading-relaxed text-ink-700">{t('supporting_body')}</p>
                    <ul className="mt-10 grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-16">
                        {supporting.map((item) => (
                            <li key={item.slug} className="border-t border-ink-950/15 pt-6">
                                <h3 className="text-lg font-semibold">{item.name}</h3>
                                <p className="mb-5 mt-2 max-w-[54ch] leading-relaxed text-ink-700">{item.summary}</p>
                                <ArrowLink href={localePath(locale, item.href)}>
                                    {t('view')}
                                    <span className="sr-only">: {item.name}</span>
                                </ArrowLink>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="border-t border-line px-6 py-20 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <h2 className="text-3xl font-semibold tracking-tight md:text-4xl">{t('close_title')}</h2>
                    <p className="mb-8 mt-4 max-w-[54ch] text-lg leading-relaxed text-ink-700">{t('close_body')}</p>
                    <ButtonLink href={contactHref(locale, { from: '/services' })}>{t('close_cta')}</ButtonLink>
                </div>
            </section>
        </div>
    );
}
