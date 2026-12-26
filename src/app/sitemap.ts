import type { MetadataRoute } from 'next';
import { getAllPosts } from '@/data/blog';
import { getAllPapers } from '@/data/papers';
import { getAllProjects } from '@/data/projects';
import { CORE_SECTOR_SLUGS } from '@/data/sectors';
import { SERVICE_SLUGS } from '@/data/services';
import { BOTH_LANGUAGES, ENGLISH_ONLY, languageUrls, localizedUrl } from '@/lib/locale-url';

// Built per request: posts and project reviews change between deployments, and a
// project that is no longer cleared has to leave this list at once.
export const dynamic = 'force-dynamic';

const PAGES = [
    '',
    '/services',
    ...SERVICE_SLUGS.map((slug) => `/services/${slug}`),
    '/partners',
    '/sectors',
    ...CORE_SECTOR_SLUGS.map((slug) => `/sectors/${slug}`),
    '/about',
    '/contact',
    '/privacy',
    '/terms',
];

/**
 * One entry per language the page exists in. `date` is an editorial date from
 * the content itself. Pages without one carry no lastmod: a made-up date teaches
 * search engines to ignore all of them.
 */
const entries = (path: string, languages = BOTH_LANGUAGES, date?: string): MetadataRoute.Sitemap =>
    languages.map((lang) => ({
        url: localizedUrl(lang, path),
        ...(date ? { lastModified: new Date(date) } : {}),
        alternates: { languages: languageUrls(path, languages) },
    }));

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const [posts, papers, projects] = await Promise.all([getAllPosts(), getAllPapers(), getAllProjects()]);
    const translated = projects.some((project) => project.languages.includes('id'));

    return [
        ...PAGES.flatMap((path) => entries(path)),
        // Lists appear once they have something in them (the pages are noindex until then).
        ...(projects.length > 0 ? entries('/portfolio', translated ? BOTH_LANGUAGES : ENGLISH_ONLY) : []),
        ...(posts.length + papers.length > 0 ? entries('/insights', ENGLISH_ONLY) : []),
        ...(posts.length > 0 ? entries('/blog', ENGLISH_ONLY, posts[0].date) : []),
        ...(papers.length > 0 ? entries('/research', ENGLISH_ONLY, papers[0].date) : []),
        ...projects.flatMap((project) => entries(`/portfolio/${project.slug}`, project.languages, project.updatedAt)),
        // Posts and papers are written in English only.
        ...posts.flatMap((post) => entries(`/blog/${post.slug}`, ENGLISH_ONLY, post.date)),
        ...papers.flatMap((paper) => entries(`/research/${paper.slug}`, ENGLISH_ONLY, paper.date)),
    ];
}
