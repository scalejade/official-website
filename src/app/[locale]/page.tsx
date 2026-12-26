import { getTranslations } from 'next-intl/server';
import { Metadata } from 'next';

import { ArrowLink, ButtonLink } from '@/components/ButtonLink';
import { CampaignExample } from '@/components/CampaignExample';
import { LineMotif } from '@/components/LineMotif';
import { getFeaturedProject, type PublicProject } from '@/data/projects';
import { getServices, getSupportingCapabilities } from '@/data/services';
import { CONTACT_EMAIL } from '@/lib/company';
import { contactHref } from '@/lib/contact-link';
import { localePath, toLocale } from '@/lib/locale-url';
import { pageMetadata } from '@/lib/metadata';

type Item = { title: string; body: string };
type Problem = { title: string; before: string; after: string };

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
    const { locale } = await params;
    const t = await getTranslations({ locale, namespace: 'Hero' });
    return pageMetadata({ locale, path: '', title: `ScaleJade | ${t('title').replace(/\.$/, '')}`, description: t('subtitle') });
}

export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
    const { locale } = await params;
    const lang = toLocale(locale);
    const to = (path: string) => localePath(locale, path);

    const t = await getTranslations({ locale, namespace: 'Hero' });
    const h = await getTranslations({ locale, namespace: 'Home' });

    const featured = await getFeaturedProject();
    const services = getServices(lang);
    const supporting = getSupportingCapabilities(lang);
    const problems = h.raw('problems.items') as Problem[];
    const shapes = h.raw('process.shapes') as Item[];
    const terms = h.raw('process.terms') as Item[];

    // Professional services has no page of its own, so it carries no link.
    const industries = [
        { key: 'public', href: '/sectors/public-sector' },
        { key: 'education', href: '/sectors/education-research' },
        { key: 'professional', href: null },
        { key: 'technology', href: '/partners' },
    ] as const;

    return (
        <div className="bg-canvas text-ink-950 selection:bg-scalejade-600 selection:text-white">
            {/* Everything here is visible in the server HTML. The entrance is
                CSS only, so the hero never waits for JavaScript. */}
            <section className="relative overflow-hidden bg-paper px-6 pb-20 pt-20 md:pb-32 md:pt-28">
                <LineMotif className="pointer-events-none absolute -right-24 top-0 hidden h-full w-auto lg:block" />
                <div className="relative mx-auto max-w-7xl">
                    <p className="reveal text-sm font-medium text-ink-700">{t('badge')}</p>
                    <h1 className="reveal reveal-delay-1 mt-6 max-w-[20ch] text-[clamp(2.25rem,4.2vw+1rem,4rem)] font-semibold leading-[1.06] tracking-[-0.022em] text-ink-950 text-balance">
                        {t('title')}
                    </h1>
                    <p className="reveal reveal-delay-2 mt-6 max-w-[56ch] text-[clamp(1.0625rem,0.6vw+0.9rem,1.25rem)] leading-[1.6] text-ink-700">
                        {t('subtitle')}
                    </p>
                    <div className="reveal reveal-delay-3 mt-10 flex flex-col gap-3 sm:flex-row">
                        <ButtonLink href={contactHref(locale, { from: '/' })}>{t('cta_primary')}</ButtonLink>
                        <ButtonLink href={featured ? to('/portfolio') : '#example'} tone="outline" arrow={false}>
                            {featured ? t('cta_work') : t('cta_example')}
                        </ButtonLink>
                    </div>
                </div>
            </section>

            {featured ? <FeaturedWork project={featured} locale={locale} /> : <CampaignExample locale={locale} />}

            {/* Services */}
            <section className="border-t border-line bg-paper px-6 py-16 md:py-24" aria-labelledby="services-heading">
                <div className="mx-auto max-w-7xl">
                    <SectionHeading id="services-heading" label={h('services.label')} title={h('services.title')} />
                    <ul className="mt-12 grid grid-cols-1 gap-x-16 md:grid-cols-2">
                        {services.map((service) => (
                            <li key={service.slug} className="border-t border-ink-950/15 py-8">
                                <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{service.name}</h3>
                                <p className="mb-5 mt-3 max-w-[52ch] leading-relaxed text-ink-700">{service.summary}</p>
                                <ArrowLink href={to(service.href)}>
                                    {h('services.more')}
                                    <span className="sr-only">: {service.name}</span>
                                </ArrowLink>
                            </li>
                        ))}
                    </ul>
                    <p className="mt-4 border-t border-ink-950/15 pt-6 text-sm text-ink-700">
                        {h('services.supporting')}:{' '}
                        {supporting.map((item, index) => (
                            <span key={item.slug}>
                                {index > 0 && ' · '}
                                <a href={to(item.href)} className="font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600">
                                    {item.name}
                                </a>
                            </span>
                        ))}
                    </p>
                </div>
            </section>

            {/* Problems, before and after */}
            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="problems-heading">
                <div className="mx-auto max-w-7xl">
                    <SectionHeading id="problems-heading" label={h('problems.label')} title={h('problems.title')} />
                    <div className="mt-12">
                        {problems.map((problem) => (
                            <article key={problem.title} className="grid grid-cols-1 gap-6 border-t border-line py-8 md:grid-cols-3 md:gap-12 md:py-10">
                                <h3 className="text-xl font-semibold leading-snug tracking-tight">{problem.title}</h3>
                                <div>
                                    <p className="text-sm font-semibold text-ink-500">{h('problems.before')}</p>
                                    <p className="mt-2 leading-relaxed text-ink-700">{problem.before}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-semibold text-scalejade-700">{h('problems.after')}</p>
                                    <p className="mt-2 leading-relaxed text-ink-950">{problem.after}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>
            </section>

            {/* Industries: financial services leads, the rest follow. */}
            <section className="border-t border-line bg-paper px-6 py-16 md:py-24" aria-labelledby="industries-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <SectionHeading id="industries-heading" label={h('industries.label')} title={h('industries.title')} />
                        <h3 className="mt-10 text-2xl font-semibold tracking-tight">{h('industries.finance.name')}</h3>
                        <p className="mb-6 mt-3 max-w-[48ch] text-lg leading-relaxed text-ink-700">{h('industries.finance.body')}</p>
                        <ArrowLink href={to('/sectors/financial-institutions')}>
                            {h('industries.more')}
                            <span className="sr-only">: {h('industries.finance.name')}</span>
                        </ArrowLink>
                    </div>
                    <div>
                        <ul className="border-t border-ink-950/15">
                            {industries.map(({ key, href }) => (
                                <li key={key} className="border-b border-ink-950/15 py-6">
                                    <h3 className="text-lg font-semibold">
                                        {href ? (
                                            <a href={to(href)} className="underline-offset-4 hover:text-scalejade-700 hover:underline">
                                                {h(`industries.${key}.name`)}
                                            </a>
                                        ) : (
                                            h(`industries.${key}.name`)
                                        )}
                                    </h3>
                                    <p className="mt-1.5 max-w-[60ch] leading-relaxed text-ink-700">{h(`industries.${key}.body`)}</p>
                                </li>
                            ))}
                        </ul>
                        <div className="mt-8">
                            <ArrowLink href={to('/sectors')}>{h('industries.cta')}</ArrowLink>
                        </div>
                    </div>
                </div>
            </section>

            {/* How we work */}
            <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="process-heading">
                <div className="mx-auto max-w-7xl">
                    <SectionHeading id="process-heading" label={h('process.label')} title={h('process.title')} />
                    <ul className="mt-12 grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-12">
                        {shapes.map((shape) => (
                            <li key={shape.title}>
                                <h3 className="text-lg font-semibold tracking-tight">{shape.title}</h3>
                                <p className="mt-2 leading-relaxed text-ink-700">{shape.body}</p>
                            </li>
                        ))}
                    </ul>
                    <h3 className="mt-16 text-lg font-semibold">{h('process.terms_title')}</h3>
                    <dl className="mt-5 grid grid-cols-1 gap-x-12 border-t border-line sm:grid-cols-2 lg:grid-cols-4">
                        {terms.map((term) => (
                            <div key={term.title} className="pt-5">
                                <dt className="font-semibold text-scalejade-800">{term.title}</dt>
                                <dd className="mt-1.5 leading-relaxed text-ink-700">{term.body}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* Engineering partnerships */}
            <section className="bg-jade-deep px-6 py-16 text-white md:py-24" aria-labelledby="partners-heading">
                <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
                    <div>
                        <p className="text-sm font-medium text-scalejade-200">{h('partners.label')}</p>
                        <h2 id="partners-heading" className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">
                            {h('partners.title')}
                        </h2>
                    </div>
                    <div>
                        <p className="max-w-[56ch] text-lg leading-relaxed text-white/85">{h('partners.body')}</p>
                        <div className="mt-8 flex flex-col items-start gap-6 sm:flex-row sm:items-center">
                            <ButtonLink href={contactHref(locale, { intent: 'partner', service: 'engineering_partnerships', from: '/' })} tone="light">{h('partners.cta')}</ButtonLink>
                            <ArrowLink href={to('/partners')} tone="light">{h('partners.more')}</ArrowLink>
                        </div>
                    </div>
                </div>
            </section>

            {/* Contact */}
            <section className="px-6 py-20 md:py-28" aria-labelledby="close-heading">
                <div className="mx-auto max-w-7xl">
                    <h2 id="close-heading" className="max-w-[20ch] text-3xl font-semibold tracking-tight text-balance md:text-5xl">{h('close.title')}</h2>
                    <p className="mb-9 mt-5 max-w-[56ch] text-lg leading-relaxed text-ink-700">{h('close.body')}</p>
                    <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
                        <ButtonLink href={contactHref(locale, { from: '/' })}>{h('close.cta')}</ButtonLink>
                        <p className="text-ink-700">
                            {h('close.email')}{' '}
                            <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600">
                                {CONTACT_EMAIL}
                            </a>
                        </p>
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
        <section className="border-t border-line px-6 py-16 md:py-24" aria-labelledby="featured-heading">
            <div className="mx-auto grid max-w-7xl grid-cols-1 gap-10 lg:grid-cols-2 lg:gap-20">
                <div>
                    <p className="text-sm font-medium text-scalejade-700">
                        {h('label')} <span className="text-ink-500">· {project.clientName ?? project.clientClassification}</span>
                    </p>
                    <h2 id="featured-heading" className="mt-4 text-3xl font-semibold leading-[1.1] tracking-tight text-balance md:text-5xl">
                        {project.title}
                    </h2>
                    <p className="mt-6 max-w-[56ch] text-lg leading-relaxed text-ink-700">{project.summary}</p>
                    <div className="mt-9 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
                        <ButtonLink href={localePath(locale, `/portfolio/${project.slug}`)} tone="outline">{h('cta')}</ButtonLink>
                        <ArrowLink href={localePath(locale, '/portfolio')}>{h('more')}</ArrowLink>
                    </div>
                </div>
                <dl className="space-y-8 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-12 lg:pt-0">
                    {project.challenge && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('challenge')}</dt>
                            <dd className="mt-2 leading-relaxed text-ink-700">{project.challenge}</dd>
                        </div>
                    )}
                    {decision && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('built')}</dt>
                            <dd className="mt-2 leading-relaxed text-ink-700">{decision}</dd>
                        </div>
                    )}
                    {project.highlights.length > 0 && (
                        <div>
                            <dt className="text-sm font-semibold text-ink-500">{p('metrics_header')}</dt>
                            <dd className="mt-2">
                                <ul className="space-y-2 font-medium text-ink-950">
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
