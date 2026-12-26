import Link from 'next/link';
import * as motion from "framer-motion/client";
import { ArrowRight } from 'lucide-react';
import { Pagination, PAGE_SIZE, paginate } from '@/components/Pagination';
import { Metadata } from 'next';
import { getAllPosts } from '@/data/blog';
import { ENGLISH_ONLY, SITE_URL as BASE, localizedUrl } from '@/lib/locale-url';
import { listPath, pageMetadata } from '@/lib/metadata';
import { EnglishLabel } from '@/components/EnglishOriginal';

type Props = { params: Promise<{ locale: string }>; searchParams: Promise<{ page?: string }> };

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
    const { locale } = await params;
    const { page } = await searchParams;
    const isId = locale === 'id';
    const posts = await getAllPosts();

    const path = listPath('/blog', page, Math.ceil(posts.length / PAGE_SIZE.posts));
    const pageLabel = path === '/blog' ? '' : `, ${isId ? 'halaman' : 'page'} ${page}`;
    const metadata = pageMetadata({
        locale,
        path,
        title: `${isId ? 'Blog: Sistem Perusahaan, AI & Data' : 'Blog: Enterprise Systems, AI & Data'}${pageLabel} | ScaleJade`,
        description: isId
            ? 'Tulisan tim ScaleJade tentang sistem perusahaan, AI, data, cloud, dan blockchain untuk perusahaan dan institusi.'
            : 'Articles from the ScaleJade team on enterprise systems, AI, data, cloud and blockchain for enterprises and institutions.',
        // Posts are written in English, so the English list is the one to index.
        languages: ENGLISH_ONLY,
        index: posts.length > 0,
    });
    return { ...metadata, alternates: { ...metadata.alternates, types: { 'application/rss+xml': [{ url: `${BASE}/feed.xml`, title: 'ScaleJade Insights' }] } } };
}

function formatDate(iso: string, locale: string) {
    return new Date(iso).toLocaleDateString(locale === 'id' ? 'id-ID' : 'en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
    });
}


export default async function BlogPage({ params, searchParams }: Props) {
    const { locale } = await params;
    const { page } = await searchParams;

    const blogPosts = await getAllPosts();

    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Blog",
        "name": "ScaleJade Insights",
        "url": localizedUrl('en', '/blog'),
        "publisher": { "@id": `${BASE}/#organization` },
        "inLanguage": "en",
        "blogPost": blogPosts.map((post) => ({
            "@type": "BlogPosting",
            "headline": post.title,
            "description": post.excerpt,
            "datePublished": new Date(post.date).toISOString(),
            "author": { "@type": "Organization", "name": post.author },
            "url": localizedUrl('en', `/blog/${post.slug}`),
        })),
    };

    // 10 posts per page in total; on page 1 the first one is the featured lead.
    const { currentPage, totalPages, pageItems: pagePosts } = paginate(blogPosts, page, PAGE_SIZE.posts);
    const isFirstPage = currentPage === 1;
    const featured = isFirstPage ? pagePosts[0] : undefined;
    const pageItems = isFirstPage ? pagePosts.slice(1) : pagePosts;

    const prefix = locale === 'en' ? '' : `/${locale}`;
    const pageHref = (p: number) => (p <= 1 ? `${prefix}/blog` : `${prefix}/blog?page=${p}`);

    return (
        <div className="min-h-screen bg-canvas pt-24 pb-32">

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
            />

            {/* Hero — editorial, left-aligned (Citadel) */}
            <section className="px-6 max-w-6xl mx-auto mb-14 md:mb-20" aria-labelledby="blog-intro-heading">
                <motion.span
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    className="block text-scalejade-600 text-xs font-semibold mb-6"
                >
                    {locale === 'id' ? 'Wawasan' : 'Insights'}
                </motion.span>

                <motion.h1
                    id="blog-intro-heading"
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-4xl md:text-6xl font-extrabold tracking-tight text-slate-900 max-w-3xl mb-6"
                >
                    {locale === 'id' ? 'Pemikiran dari tim kami' : 'Perspectives from our team'}
                </motion.h1>

                <motion.p
                    initial={false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-lg md:text-xl text-slate-500 font-light leading-relaxed max-w-2xl"
                >
                    {locale === 'id'
                        ? 'Catatan praktis tentang software, AI, data, cloud, dan blockchain untuk perusahaan dan institusi.'
                        : 'Practical notes on software, AI, data, cloud, and blockchain for enterprises and institutions.'}
                </motion.p>
            </section>

            {blogPosts.length === 0 && (
                <section className="px-6 max-w-6xl mx-auto">
                    <p className="text-lg text-slate-700 leading-relaxed max-w-[62ch] border-t border-slate-200 pt-10">
                        {locale === 'id'
                            ? 'Belum ada artikel yang dipublikasikan. Tulisan pertama kami sedang disiapkan.'
                            : 'No articles are published yet. Our first pieces are on the way.'}
                    </p>
                </section>
            )}

            {/* Featured — full-width editorial lead with category badge (Claude). Page 1 only. */}
            {isFirstPage && featured && (
            <section className="px-6 max-w-6xl mx-auto mb-4 md:mb-8" aria-label="Featured article">
                <motion.div
                    initial={false}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    className="border-t-2 border-slate-900 pt-8 md:pt-10"
                >
                    <Link
                        href={`/blog/${featured.slug}`}
                        hrefLang="en"
                        className="group grid md:grid-cols-[200px_1fr] gap-6 md:gap-12"
                    >
                        <div className="flex md:flex-col gap-3 md:gap-4">
                            <span className="inline-flex items-center self-start rounded-full bg-scalejade-50 text-scalejade-700 text-xs font-semibold tracking-wide px-3 py-1 border border-scalejade-600/15">
                                {featured.category}
                            </span>
                            <span className="text-sm text-slate-500 font-medium md:mt-1">
                                {formatDate(featured.date, locale)}
                            </span>
                        </div>
                        <div className="max-w-3xl">
                            <h2 className="text-3xl md:text-5xl font-extrabold text-slate-900 tracking-tight leading-[1.1] mb-5 group-hover:text-scalejade-700 transition-colors">
                                <span lang="en">{featured.title}</span>
                                <EnglishLabel show={locale === 'id'} />
                            </h2>
                            <p lang="en" className="text-lg text-slate-500 font-light leading-relaxed mb-6 max-w-2xl">
                                {featured.excerpt}
                            </p>
                            <span className="inline-flex items-center gap-2 text-scalejade-700 font-semibold text-sm">
                                {locale === 'id' ? 'Baca selengkapnya' : 'Read article'}
                                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </span>
                        </div>
                    </Link>
                </motion.div>
            </section>
            )}

            {/* List — divided editorial rows (Citadel) */}
            <section className="px-6 max-w-6xl mx-auto" aria-label="All articles">
                <div className="divide-y divide-slate-200 border-t border-slate-200">
                    {pageItems.map((post, idx) => (
                        <motion.article
                            key={post.slug}
                            initial={false}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.08 }}
                        >
                            <Link
                                href={`/blog/${post.slug}`}
                                hrefLang="en"
                                className="group grid md:grid-cols-[200px_1fr_auto] gap-3 md:gap-12 items-baseline py-8 md:py-10"
                            >
                                <div className="flex md:flex-col gap-3 md:gap-3">
                                    <span className="text-xs font-semibold text-scalejade-600">
                                        {post.category}
                                    </span>
                                    <span className="text-sm text-slate-500 font-medium">
                                        {formatDate(post.date, locale)}
                                    </span>
                                </div>
                                <div className="max-w-2xl">
                                    <h3 className="text-2xl md:text-3xl font-bold text-slate-900 tracking-tight leading-snug mb-3 group-hover:text-scalejade-700 transition-colors">
                                        <span lang="en">{post.title}</span>
                                        <EnglishLabel show={locale === 'id'} />
                                    </h3>
                                    <p lang="en" className="text-slate-500 leading-relaxed font-light">
                                        {post.excerpt}
                                    </p>
                                    <span className="mt-3 inline-block text-sm text-slate-500 font-medium md:hidden">
                                        {post.readingTime}
                                    </span>
                                </div>
                                <ArrowRight className="hidden md:block w-5 h-5 text-slate-300 group-hover:text-scalejade-600 group-hover:translate-x-1 transition-all self-center" />
                            </Link>
                        </motion.article>
                    ))}
                </div>

                {/* Pagination */}
                <Pagination currentPage={currentPage} totalPages={totalPages} hrefFor={pageHref} locale={locale} />
            </section>

        </div>
    );
}
