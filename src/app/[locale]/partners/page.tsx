import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

import { ButtonLink } from '@/components/ButtonLink';
import { PartnersArt } from '@/components/PageArt';
import { ScopeLists } from '@/components/ScopeLists';
import { contactHref } from '@/lib/contact-link';
import { SITE_URL as BASE, localizedUrl } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

type Item = { title: string; body: string };
type Row = { row: string; record: string; status: string; result: string };

// Row order in both catalogs: created, flagged, returned.
const STATUS_TONES = ['bg-record-approved', 'bg-record-differs', 'bg-record-differs'];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Partners' });
    return pageMetadata({ locale, path: '/partners', title: t('meta_title'), description: t('meta_description') });
}

export default async function PartnersPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Partners' });
    const s = await getTranslations({ locale, namespace: 'ServicePages' });
    const contact = contactHref(locale, { intent: 'partner', service: 'engineering_partnerships', from: '/partners' });
    const rows = t.raw('sample.rows') as Row[];

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'Service',
                        name: t('label'),
                        description: t('intro'),
                        url: localizedUrl(locale, '/partners'),
                        provider: { '@id': `${BASE}/#organization` },
                    }),
                }}
            />

            <section className="relative isolate overflow-hidden bg-paper px-6 pb-16 pt-20 md:pb-24 md:pt-28">
                <PartnersArt />
                <div className="mx-auto max-w-7xl lg:pr-[min(36vw,30rem)]">
                    <p className="flex items-center gap-3 text-sm font-medium text-scalejade-700">
                        <span className="h-px w-7 bg-scalejade-600 max-md:hidden" aria-hidden="true" />
                        {t('label')}
                    </p>
                    <h1 className="mt-5 max-w-[20ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:text-6xl">
                        {t('title')} <span className="text-scalejade-800">{t('title_highlight')}</span>
                    </h1>
                    <p className="mb-9 mt-6 max-w-[60ch] text-lg leading-relaxed text-ink-700 md:text-xl">{t('intro')}</p>
                    <ButtonLink href={contact}>{t('cta')}</ButtonLink>
                </div>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="handover-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="handover-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('handover_title')}</h2>
                    <dl className="mt-10 grid grid-cols-1 gap-x-16 md:grid-cols-2">
                        {(t.raw('handover') as Item[]).map((item) => (
                            <div key={item.title} className="border-t border-line py-7">
                                <dt className="text-lg font-semibold">{item.title}</dt>
                                <dd className="mt-2 max-w-[54ch] leading-relaxed text-ink-700">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* The sample import */}
            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="sample-heading">
                <div className="mx-auto max-w-7xl">
                    <p className="text-sm font-medium text-scalejade-700">
                        {t('sample.label')} <span className="text-ink-500">· {t('sample.note')}</span>
                    </p>
                    <h2 id="sample-heading" className="mt-4 max-w-[24ch] text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">{t('sample.title')}</h2>
                    <p className="mt-5 max-w-[62ch] text-lg leading-relaxed text-ink-700">{t('sample.intro')}</p>
                    {/* A real table from sm up; stacked rows on a phone. */}
                    <table className="mt-10 block w-full text-left sm:table">
                        <thead className="sr-only sm:not-sr-only sm:table-header-group">
                            <tr className="text-sm text-ink-500">
                                <th scope="col" className="w-16 border-b border-ink-950/20 pb-3 font-semibold">{t('sample.headers.row')}</th>
                                <th scope="col" className="border-b border-ink-950/20 pb-3 pr-8 font-semibold">{t('sample.headers.record')}</th>
                                <th scope="col" className="border-b border-ink-950/20 pb-3 font-semibold">{t('sample.headers.result')}</th>
                            </tr>
                        </thead>
                        <tbody className="block sm:table-row-group">
                            {rows.map((row, index) => (
                                <tr key={row.row} className="block border-t border-line py-5 sm:table-row sm:border-0 sm:py-0">
                                    <td className="block text-sm font-semibold text-ink-500 sm:table-cell sm:border-b sm:border-line sm:py-6 sm:align-top sm:text-base">
                                        <span className="sm:hidden">{t('sample.headers.row')} </span>{row.row}
                                    </td>
                                    <td className="mt-1 block font-medium sm:mt-0 sm:table-cell sm:border-b sm:border-line sm:py-6 sm:pr-8 sm:align-top">{row.record}</td>
                                    <td className="mt-3 block leading-relaxed text-ink-700 sm:mt-0 sm:table-cell sm:border-b sm:border-line sm:py-6 sm:align-top">
                                        <span className={`mr-3 inline-block rounded px-2.5 py-0.5 text-sm font-semibold text-ink-950 ${STATUS_TONES[index]}`}>{row.status}</span>
                                        {row.result}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </section>

            <section className="border-t border-line bg-paper px-6 py-16 md:py-24">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 md:grid-cols-2 md:gap-20">
                    {(['who', 'start'] as const).map((key) => (
                        <div key={key}>
                            <h2 className="text-2xl font-semibold tracking-tight md:text-3xl">{t(`${key}_title`)}</h2>
                            <dl className="mt-8">
                                {(t.raw(key) as Item[]).map((item) => (
                                    <div key={item.title} className="border-t border-ink-950/15 py-6">
                                        <dt className="text-lg font-semibold">{item.title}</dt>
                                        <dd className="mt-2 leading-relaxed text-ink-700">{item.body}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    ))}
                </div>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="terms-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="terms-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('terms_title')}</h2>
                    <dl className="mt-10 grid grid-cols-1 gap-x-14 md:grid-cols-2 lg:grid-cols-3">
                        {(t.raw('terms') as Item[]).map((item) => (
                            <div key={item.title} className="border-t border-line py-7">
                                <dt className="text-lg font-semibold">{item.title}</dt>
                                <dd className="mt-2 leading-relaxed text-ink-700">{item.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <ScopeLists
                limits={{ title: t('limits_title'), items: t.raw('limits') as string[] }}
                estimate={{ title: t('estimate_title'), items: t.raw('estimate') as string[] }}
                note={s('estimate_note')}
            />

            <section className="bg-jade-deep px-6 py-16 text-white md:py-24">
                <div className="mx-auto max-w-7xl">
                    <h2 className="max-w-[24ch] text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">{t('close_title')}</h2>
                    <p className="mb-9 mt-5 max-w-[58ch] text-lg leading-relaxed text-white/85">{t('close_body')}</p>
                    <ButtonLink href={contact} tone="light">{t('cta')}</ButtonLink>
                </div>
            </section>
        </div>
    );
}
