import Link from 'next/link';
import { Metadata } from 'next';

import { ENGLISH_ONLY, SITE_URL as BASE, localizedUrl } from '@/lib/locale-url';
import { listPath, pageMetadata } from '@/lib/metadata';
import { EnglishLabel } from '@/components/EnglishOriginal';
import { getAllPosts } from '@/data/blog';
import { getAllPapers } from '@/data/papers';
import { Pagination, PAGE_SIZE, paginate } from '@/components/Pagination';

// One reverse-chronological stream of everything ScaleJade publishes. /blog and
// /research stay live as filtered views, so existing links and canonicals survive.
// Entries are written in English, so the English page is the one to index.
type Entry = {
    kind: 'article' | 'paper';
    slug: string;
    title: string;
    summary: string;
    date: string;
    meta: string;
};

const FILTERS = ['all', 'article', 'paper'] as const;
type Filter = (typeof FILTERS)[number];

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ type?: string; page?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { locale } = await params;
    const { type, page } = await searchParams;
    const isId = locale === 'id';
    const [posts, papers] = await Promise.all([getAllPosts(), getAllPapers()]);
    const total = posts.length + papers.length;
    return pageMetadata({
        locale,
        path: type ? '/insights' : listPath('/insights', page, Math.ceil(total / PAGE_SIZE.posts)),
        title: isId ? 'Wawasan Rekayasa & Riset Terapan | ScaleJade' : 'Engineering Insights & Applied Research | ScaleJade',
        description: isId
            ? 'Tulisan teknik dan riset terapan dari tim ScaleJade tentang sistem perusahaan, AI terapan, dan integrasi data.'
            : 'Engineering writing and applied research from the ScaleJade team on enterprise systems, applied AI and data integration.',
        languages: ENGLISH_ONLY,
        index: total > 0,
    });
}

export default async function InsightsPage({ params, searchParams }: Props) {
    const { locale } = await params;
    const { type, page } = await searchParams;
    const isId = locale === 'id';
    const prefix = isId ? `/${locale}` : '';

    const active: Filter = FILTERS.includes(type as Filter) ? (type as Filter) : 'all';

    const [posts, papers] = await Promise.all([getAllPosts(), getAllPapers()]);

    const entries: Entry[] = [
        ...posts.map((post): Entry => ({
            kind: 'article',
            slug: `/blog/${post.slug}`,
            title: post.title,
            summary: post.excerpt,
            date: post.date,
            meta: `${post.category} · ${post.readingTime}`,
        })),
        ...papers.map((paper): Entry => ({
            kind: 'paper',
            slug: `/research/${paper.slug}`,
            title: paper.title,
            summary: paper.summary,
            date: paper.date,
            meta: paper.venue ?? paper.topics.join(' · '),
        })),
    ].sort((a, b) => b.date.localeCompare(a.date));

    const filtered = active === 'all' ? entries : entries.filter((e) => e.kind === active);
    const { currentPage, totalPages, pageItems: shown } = paginate(filtered, page, PAGE_SIZE.posts);
    const pageHref = (n: number) => {
        const query = new URLSearchParams();
        if (active !== 'all') query.set('type', active);
        if (n > 1) query.set('page', String(n));
        const qs = query.toString();
        return `${prefix}/insights${qs ? `?${qs}` : ''}`;
    };

    const label: Record<Filter, string> = {
        all: isId ? 'Semua' : 'All',
        article: isId ? 'Artikel' : 'Articles',
        paper: isId ? 'Publikasi' : 'Papers',
    };
    const kindLabel = { article: label.article, paper: label.paper };

    return (
        <div className="min-h-screen bg-canvas">
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify({
                        '@context': 'https://schema.org',
                        '@type': 'CollectionPage',
                        name: 'ScaleJade Insights',
                        description: 'Engineering writing and applied research from ScaleJade.',
                        url: localizedUrl('en', '/insights'),
                        isPartOf: { '@id': `${BASE}/#website` },
                    }),
                }}
            />

            <section className="pt-24 md:pt-32 pb-12 px-6 border-b border-slate-100">
                <div className="max-w-4xl mx-auto">
                    <span className="text-sm font-medium text-scalejade-600 mb-5 block">
                        {isId ? 'Wawasan' : 'Insights'}
                    </span>
                    <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold text-slate-900 tracking-tight leading-[1.05] mb-6">
                        {isId ? 'Yang kami tulis dan ukur.' : 'What we write and what we measure.'}
                    </h1>
                    <p className="text-lg md:text-xl text-slate-700 leading-relaxed max-w-[62ch]">
                        {isId
                            ? 'Tulisan teknik dan riset terapan dalam satu aliran. Kami menjelaskan metode yang dipakai serta batasan setiap hasilnya.'
                            : 'Engineering writing and applied research in one stream. We describe the method and the limits of each result.'}
                    </p>
                </div>
            </section>

            <section className="px-6 py-10 md:py-14">
                <div className="max-w-4xl mx-auto">
                    <nav className="flex flex-wrap gap-2 mb-12" aria-label={isId ? 'Saring' : 'Filter'}>
                        {FILTERS.map((f) => (
                            <Link
                                key={f}
                                href={f === 'all' ? `${prefix}/insights` : `${prefix}/insights?type=${f}`}
                                aria-current={active === f ? 'true' : undefined}
                                className={`rounded-[3px] border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                                    active === f
                                        ? 'border-scalejade-600 bg-scalejade-50 text-scalejade-700'
                                        : 'border-slate-200 text-slate-600 hover:border-slate-300 hover:text-slate-900'
                                }`}
                            >
                                {label[f]}
                            </Link>
                        ))}
                    </nav>

                    {shown.length === 0 ? (
                        <p className="text-slate-700">
                            {isId ? 'Belum ada yang dipublikasikan di sini.' : 'Nothing published here yet.'}
                        </p>
                    ) : (
                        <ul className="divide-y divide-slate-100 border-t border-slate-200">
                            {shown.map((entry) => (
                                <li key={entry.slug}>
                                    <Link href={entry.slug} hrefLang="en" className="group block py-8">
                                        <div className="flex flex-wrap items-center gap-3 mb-3 text-sm font-medium">
                                            <span
                                                className={
                                                    entry.kind === 'paper'
                                                        ? 'rounded bg-scalejade-50 px-2 py-1 text-scalejade-700'
                                                        : 'rounded bg-slate-100 px-2 py-1 text-slate-700'
                                                }
                                            >
                                                {kindLabel[entry.kind]}
                                            </span>
                                            <span className="text-slate-500">{entry.meta}</span>
                                            <time className="text-slate-500" dateTime={entry.date}>
                                                {new Date(entry.date).toLocaleDateString(isId ? 'id-ID' : 'en-GB', {
                                                    day: 'numeric',
                                                    month: 'short',
                                                    year: 'numeric',
                                                })}
                                            </time>
                                        </div>
                                        <h2 className="text-2xl md:text-3xl font-semibold text-slate-900 tracking-tight leading-snug mb-3 transition-colors group-hover:text-scalejade-700">
                                            <span lang="en">{entry.title}</span>
                                            <EnglishLabel show={isId} />
                                        </h2>
                                        <p lang="en" className="text-slate-700 leading-relaxed max-w-[70ch]">{entry.summary}</p>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    )}
                    <Pagination currentPage={currentPage} totalPages={totalPages} hrefFor={pageHref} locale={locale} />
                </div>
            </section>
        </div>
    );
}
