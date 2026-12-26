import Link from 'next/link';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { getServices } from '@/data/services';
import { CONTACT_EMAIL, LEGAL_ENTITY, LINKEDIN_URL, OFFICES, OFFICES_ANCHOR, SCHEDULING_URL } from '@/lib/company';
import { localePath, toLocale } from '@/lib/locale-url';

const LINK = 'underline-offset-4 transition-colors hover:text-white hover:underline';

export function Footer({ locale }: { locale: string }) {
    const t = useTranslations('Footer');
    const to = (path: string) => localePath(locale, path);

    const columns = [
        { title: t('services'), links: getServices(toLocale(locale)).map((s) => ({ label: s.name, href: s.href })) },
        {
            title: t('company'),
            links: [
                { label: t('link_work'), href: '/portfolio' },
                { label: t('link_industries'), href: '/sectors' },
                { label: t('link_partners'), href: '/partners' },
                { label: t('link_about'), href: '/about' },
            ],
        },
        {
            title: t('reading'),
            links: [
                { label: t('link_insights'), href: '/insights' },
                { label: t('link_research'), href: '/research' },
                { label: t('link_blog'), href: '/blog' },
            ],
        },
    ];

    return (
        <footer className="bg-ink-900 px-6 py-16 text-scalejade-100/85">
            <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,2.4fr)] lg:gap-20">
                <div className="max-w-sm">
                    <Image src="/scalejade-white-withtext.svg" alt="ScaleJade" width={180} height={33} />
                    <p className="mt-6 text-sm leading-relaxed">{t('tagline')}</p>
                    <h2 className="mt-8 text-sm font-semibold text-white">{t('offices')}</h2>
                    <ul className="mt-2 flex gap-6">
                        {OFFICES.map((office) => (
                            <li key={office.id}>
                                <Link href={to(`/contact#${OFFICES_ANCHOR}`)} className={`inline-block py-2 text-sm ${LINK}`}>{office.city[toLocale(locale)]}</Link>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="grid grid-cols-1 gap-10 min-[420px]:grid-cols-2 md:grid-cols-4">
                    {columns.map((column) => (
                        <div key={column.title}>
                            <h2 className="text-sm font-semibold text-white">{column.title}</h2>
                            <ul className="mt-5 space-y-3 text-sm">
                                {column.links.map((item) => (
                                    <li key={item.href}>
                                        <Link href={to(item.href)} className={LINK}>{item.label}</Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                    <div>
                        <h2 className="text-sm font-semibold text-white">{t('contact')}</h2>
                        <ul className="mt-5 space-y-3 text-sm">
                            <li><a href={`mailto:${CONTACT_EMAIL}`} className={LINK}>{CONTACT_EMAIL}</a></li>
                            <li><Link href={to('/contact')} className={LINK}>{t('link_contact')}</Link></li>
                            <li><a href={SCHEDULING_URL} className={LINK}>{t('book_call')}</a></li>
                            <li><a href={LINKEDIN_URL} aria-label={t('follow_linkedin')} className={LINK}>LinkedIn</a></li>
                        </ul>
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-14 flex max-w-7xl flex-col gap-4 border-t border-white/15 pt-8 text-sm md:flex-row md:items-center md:justify-between">
                <p>&copy; {new Date().getFullYear()} {LEGAL_ENTITY}. {t('rights')}</p>
                <div className="flex gap-6">
                    <Link href={to('/privacy')} className={LINK}>{t('privacy')}</Link>
                    <Link href={to('/terms')} className={LINK}>{t('terms')}</Link>
                </div>
            </div>
        </footer>
    );
}
