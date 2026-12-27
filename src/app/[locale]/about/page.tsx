import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { AboutArt } from '@/components/PageArt';
import { getAllPapers } from '@/data/papers';
import { CONTACT_EMAIL, LEGAL_ENTITY, OFFICES_ANCHOR } from '@/lib/company';
import { contactHref } from '@/lib/contact-link';
import { SITE_URL as BASE, localePath, localizedUrl } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

// Founder bios, founding year and registration numbers are left out until the
// owner approves them for publication. Office addresses live on /contact.

type Item = { title: string; text: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'About' });
    return pageMetadata({ locale, path: '/about', title: t('meta_title'), description: t('meta_description') });
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'About' });
    const papers = await getAllPapers();

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'AboutPage',
                        name: t('meta_title'),
                        url: localizedUrl(locale, '/about'),
                        about: { '@id': `${BASE}/#organization` },
                        isPartOf: { '@id': `${BASE}/#website` },
                    }),
                }}
            />

            <section className="relative isolate overflow-hidden bg-paper px-6 pb-16 pt-20 md:pb-24 md:pt-28">
                <AboutArt />
                <div className="mx-auto max-w-7xl lg:pr-[min(36vw,30rem)]">
                    <p className="flex items-center gap-3 text-sm font-medium text-scalejade-700">
                        <span className="h-px w-7 bg-scalejade-600 max-md:hidden" aria-hidden="true" />
                        {t('label')}
                    </p>
                    <h1 className="mt-5 max-w-[24ch] text-4xl font-semibold leading-[1.08] tracking-tight text-balance md:text-6xl lg:text-5xl xl:text-6xl">
                        {t('title')} <span className="text-scalejade-800">{t('title_highlight')}</span>
                    </h1>
                    <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-700 md:text-xl">{t('intro')}</p>
                </div>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="clarity-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-16">
                    <h2 id="clarity-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('clarity_title')}</h2>
                    <div className="max-w-[58ch] space-y-5 text-lg leading-relaxed text-ink-700">
                        {(t.raw('clarity') as string[]).map((text) => <p key={text}>{text}</p>)}
                    </div>
                </div>
            </section>

            <section className="border-t border-line bg-paper px-6 py-16 md:py-24" aria-labelledby="work-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="work-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('work_title')}</h2>
                    <dl className="mt-10 grid grid-cols-1 gap-x-16 md:grid-cols-2">
                        {(t.raw('work') as Item[]).map((item) => (
                            <div key={item.title} className="border-t border-ink-950/15 py-7">
                                <dt className="text-lg font-semibold">{item.title}</dt>
                                <dd className="mt-2 max-w-[54ch] leading-relaxed text-ink-700">{item.text}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            <section className="border-t border-line px-6 py-16 md:py-20" aria-labelledby="where-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-16">
                    <h2 id="where-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('where_title')}</h2>
                    <div className="max-w-[58ch] text-lg leading-relaxed text-ink-700">
                        <p>{t('where_text')}</p>
                        <p className="mb-6 mt-5">
                            <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600">{CONTACT_EMAIL}</a>
                        </p>
                        <ArrowLink href={localePath(locale, `/contact#${OFFICES_ANCHOR}`)}>{t('where_cta')}</ArrowLink>
                    </div>
                </div>
            </section>

            {papers.length > 0 && (
                <section className="border-t border-line px-6 py-16 md:py-20" aria-labelledby="research-heading">
                    <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 md:grid-cols-2 md:gap-16">
                        <h2 id="research-heading" className="text-2xl font-semibold tracking-tight md:text-4xl">{t('research_title')}</h2>
                        <div>
                            <p className="mb-6 max-w-[58ch] text-lg leading-relaxed text-ink-700">{t('research_text')}</p>
                            <ArrowLink href={localePath(locale, '/research')}>{t('research_cta')}</ArrowLink>
                        </div>
                    </div>
                </section>
            )}

            <section className="bg-jade-deep px-6 py-16 text-white md:py-24">
                <div className="mx-auto max-w-7xl">
                    <h2 className="max-w-[26ch] text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">{t('contact_title')}</h2>
                    <div className="mt-9 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                        <ButtonLink href={contactHref(locale, { from: '/about' })} tone="light">{t('contact_cta')}</ButtonLink>
                        <ArrowLink href={contactHref(locale, { intent: 'partner', service: 'engineering_partnerships', from: '/about' })} tone="light">{t('partner_cta')}</ArrowLink>
                    </div>
                </div>
            </section>

            <section className="px-6 py-12" aria-labelledby="legal-heading">
                <div className="mx-auto max-w-7xl text-sm text-ink-700">
                    <h2 id="legal-heading" className="font-semibold text-ink-950">{t('legal_title')}</h2>
                    <p className="mt-1.5">{t('legal_text', { entity: LEGAL_ENTITY })}</p>
                </div>
            </section>
        </div>
    );
}
