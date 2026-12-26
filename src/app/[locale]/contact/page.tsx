import { randomUUID } from 'node:crypto';
import { getTranslations } from 'next-intl/server';
import Link from 'next/link';
import { Metadata } from 'next';

import { Offices } from '@/components/Offices';
import { getServices } from '@/data/services';
import { CONTACT_EMAIL, SCHEDULING_URL } from '@/lib/company';
import { readReceiverConfig } from '@/lib/enquiry/receiver';
import { isOriginPath, isServiceKey, parseIntent } from '@/lib/enquiry/validate';
import { serverEnv } from '@/lib/env';
import { SITE_URL as BASE, localePath, localizedUrl, toLocale } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';
import { EnquiryForm, type FormLabels } from './EnquiryForm';

type Props = {
    params: Promise<{ locale: string }>;
    searchParams: Promise<Record<'intent' | 'service' | 'from', string | string[] | undefined>>;
};

/** Every variant with a query is canonical to /contact. */
export async function generateMetadata({ params }: Props): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Contact' });
    return pageMetadata({ locale, path: '/contact', title: t('meta_title'), description: t('meta_description') });
}

export default async function ContactPage({ params, searchParams }: Props) {
    const { locale } = await params;
    const query = await searchParams;
    const intent = parseIntent(query.intent);
    const t = await getTranslations({ locale, namespace: 'Contact' });
    // No confirmed receiver, no form: email and scheduling always work.
    const canReceive = readReceiverConfig(serverEnv) !== null;
    const suffix = intent === 'partner' ? '_partner' : '';

    const email = (
        <section aria-labelledby="email-heading">
            <h2 id="email-heading" className="text-2xl font-semibold tracking-tight">{t('email_label')}</h2>
            <p className="mt-4">
                <a href={`mailto:${CONTACT_EMAIL}`} className="text-xl font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600 md:text-2xl">{CONTACT_EMAIL}</a>
            </p>
            <p className="mt-4 max-w-[52ch] leading-relaxed text-ink-700">{t('email_body')}</p>
        </section>
    );
    const call = (
        <>
            <h2 id="call-heading" className="text-2xl font-semibold tracking-tight">{t('call_title')}</h2>
            <p className="mt-3 max-w-[52ch] leading-relaxed text-ink-700">{t('call_body')}</p>
            <p className="mt-3">
                <a href={SCHEDULING_URL} target="_blank" rel="noreferrer" className="font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600">{t('call_link')}</a>
            </p>
        </>
    );
    const calendar = (
        <iframe
            src={SCHEDULING_URL}
            title={t('call_iframe')}
            loading="lazy"
            className="mt-6 h-[640px] w-full rounded-lg border border-line"
        />
    );

    return (
        <div className="bg-canvas text-ink-950">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'ContactPage',
                        name: t('meta_title'),
                        url: localizedUrl(locale, '/contact'),
                        about: { '@id': `${BASE}/#organization` },
                    }),
                }}
            />

            <section className="bg-paper px-6 pb-14 pt-16 md:pb-20 md:pt-24">
                <div className="mx-auto max-w-7xl">
                    <p className="text-sm font-medium text-scalejade-700">{t('label')}</p>
                    <h1 className="mt-5 max-w-[22ch] text-4xl font-semibold leading-[1.06] tracking-tight text-balance md:text-6xl">{t(`title${suffix}`)}</h1>
                    <p className="mt-6 max-w-[58ch] text-lg leading-relaxed text-ink-700 md:text-xl">{t(`intro${suffix}`)}</p>
                </div>
            </section>

            <div className="border-t border-line px-6 py-14 md:py-20">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-14 lg:grid-cols-2 lg:gap-20">
                    {canReceive && (
                        <EnquiryForm
                            labels={t.raw('form') as FormLabels}
                            intent={intent}
                            service={isServiceKey(query.service) ? query.service : ''}
                            services={getServices(toLocale(locale)).flatMap(({ key, name }) => (key ? [{ key, name }] : []))}
                            locale={toLocale(locale)}
                            originPath={isOriginPath(query.from) ? query.from : ''}
                            submissionId={randomUUID()}
                            contactPath={localePath(locale, '/contact')}
                            privacy={t.rich('form.privacy', {
                                link: (chunks) => (
                                    <Link href={localePath(locale, '/privacy')} className="underline underline-offset-4 hover:text-ink-950">{chunks}</Link>
                                ),
                            })}
                        />
                    )}

                    {canReceive ? (
                        <div className="space-y-14">
                            {email}
                            <section aria-labelledby="call-heading">
                                {call}
                                {calendar}
                            </section>
                        </div>
                    ) : (
                        <>
                            {email}
                            <section aria-labelledby="call-heading">{call}</section>
                        </>
                    )}
                </div>
                {/* Without the form the calendar has the full width to itself. */}
                {!canReceive && <div className="mx-auto mt-4 max-w-7xl md:mt-8">{calendar}</div>}
            </div>

            <Offices title={t('offices_title')} locale={toLocale(locale)} />
        </div>
    );
}
