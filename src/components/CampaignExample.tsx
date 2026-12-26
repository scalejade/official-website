import { getTranslations } from 'next-intl/server';

/**
 * "Two dates. One campaign." The labelled fictional example shown on the
 * homepage while no cleared client project is featured. Live HTML, so it reads
 * the same to a screen reader, a crawler and a phone.
 */
export async function CampaignExample({ locale }: { locale: string }) {
    const t = await getTranslations({ locale, namespace: 'Home.example' });
    const steps = t.raw('steps') as string[];

    const record = (key: 'approved' | 'published', tone: string) => (
        <div className={`rounded-lg p-6 md:p-8 ${tone}`}>
            <dt className="text-sm font-semibold text-ink-950">{t(`${key}.label`)}</dt>
            <dd className="mt-3">
                <span className="block text-3xl font-semibold tracking-tight text-ink-950 md:text-4xl">{t(`${key}.date`)}</span>
                <span className="mt-2 block text-sm text-ink-700">{t(`${key}.source`)}</span>
            </dd>
        </div>
    );

    return (
        <section id="example" className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="example-heading">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
                <div>
                    <p className="text-sm font-medium text-scalejade-700">
                        {t('label')} <span className="text-ink-500">· {t('notice')}</span>
                    </p>
                    <h2 id="example-heading" className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-ink-950 text-balance md:text-5xl">
                        {t('title')}
                    </h2>
                    <p className="mt-6 max-w-[54ch] text-lg leading-relaxed text-ink-700">{t('intro')}</p>
                </div>

                <div>
                    <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        {record('approved', 'bg-record-approved')}
                        {record('published', 'bg-record-differs')}
                    </dl>
                    <h3 className="mt-10 text-lg font-semibold text-ink-950">{t('steps_title')}</h3>
                    <ol className="mt-4 border-t border-line">
                        {steps.map((step, index) => (
                            <li key={step} className="flex gap-5 border-b border-line py-4 text-ink-700">
                                <span className="font-semibold text-scalejade-700" aria-hidden="true">{index + 1}</span>
                                {step}
                            </li>
                        ))}
                    </ol>
                    <p className="mt-5 max-w-[60ch] text-sm leading-relaxed text-ink-700">{t('note')}</p>
                </div>
            </div>
        </section>
    );
}
