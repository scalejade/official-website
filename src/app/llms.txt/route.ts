import { SITE_URL } from '@/lib/locale-url';
import { getAllPapers } from '@/data/papers';
import { getAllPosts } from '@/data/blog';
import { CORE_SECTORS, SECTOR_NAMES_EN } from '@/data/sectors';
import { getServices, getSupportingCapabilities } from '@/data/services';
import { CONTACT_EMAIL, LEGAL_ENTITY, TAGLINE } from '@/lib/company';

/**
 * /llms.txt — agent-facing infrastructure, not a citation lever.
 *
 * The 2026 evidence is that the major AI crawlers overwhelmingly read HTML and
 * barely fetch this file, and Google has stated it neither helps nor hurts
 * Search. It is here because it costs ~20 minutes and coding/browsing agents do
 * read it. Do not budget more than that, and do not expect ranking effects.
 *
 * Deliberately a single file. Generating per-page Markdown copies would create
 * duplicate content at scale and dilute crawl budget on the originals.
 */

const SERVICES = getServices('en').map(({ name, href, summary }) => [name, href, summary]);
const SUPPORTING = getSupportingCapabilities('en').map(({ name, href, summary }) => [name, href, summary]);
const INDUSTRIES = CORE_SECTORS.map(({ slug }) => [SECTOR_NAMES_EN[slug], `/sectors/${slug}`]);

const ABOUT = [
    ['About ScaleJade', '/about'],
    ['Selected work', '/portfolio'],
    ['Insights: engineering writing and research', '/insights'],
    ['Contact', '/contact'],
];

const link = ([label, path, note]: string[]) => `- [${label}](${SITE_URL}${path})${note ? `: ${note}` : ''}`;

export const revalidate = 3600;

export async function GET() {
    const [papers, posts] = await Promise.all([getAllPapers(), getAllPosts()]);

    const body = `# ScaleJade

> ${TAGLINE.en}

ScaleJade is an independent engineering firm based in Southeast Asia, operated by
${LEGAL_ENTITY}. It works with institutions and technology partners in
Southeast Asia and beyond, from a single integration to a complete platform.
Contact: ${CONTACT_EMAIL}

## Services
${SERVICES.map(link).join('\n')}

## Supporting capabilities
${SUPPORTING.map(link).join('\n')}

## Industries
${INDUSTRIES.map(link).join('\n')}

## Research
${papers.map((p) => `- [${p.title}](${SITE_URL}/research/${p.slug})`).join('\n')}

## Latest insights
${posts.slice(0, 20).map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`).join('\n')}
- [All insights (RSS)](${SITE_URL}/feed.xml)

## About
${ABOUT.map(link).join('\n')}
`;

    return new Response(body, {
        headers: {
            'Content-Type': 'text/plain; charset=utf-8',
            'Cache-Control': 'public, max-age=0, s-maxage=3600, stale-while-revalidate=86400',
        },
    });
}
