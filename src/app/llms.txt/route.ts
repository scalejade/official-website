import { SITE_URL } from '@/lib/locale-url';
import { getAllPapers } from '@/data/papers';
import { getAllPosts } from '@/data/blog';
import { CORE_SECTORS, SECTOR_NAMES_EN } from '@/data/sectors';
import { getAllProjects } from '@/data/projects';
import { getServices, getSupportingCapabilities } from '@/data/services';
import { CONTACT_EMAIL, DESCRIPTION, LEGAL_ENTITY, OFFICES, TAGLINE } from '@/lib/company';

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
    ['Contact', '/contact'],
    ['Indonesian version of this site', '/id'],
];

const link = ([label, path, note]: string[]) => `- [${label}](${SITE_URL}${path})${note ? `: ${note}` : ''}`;

export const revalidate = 3600;

export async function GET() {
    const [papers, posts, projects] = await Promise.all([getAllPapers(), getAllPosts(), getAllProjects()]);
    // A heading with nothing under it says less than no heading.
    const section = (title: string, lines: string[]) => (lines.length > 0 ? `\n## ${title}\n${lines.join('\n')}\n` : '');

    const body = `# ScaleJade

> ${TAGLINE.en}

${DESCRIPTION.en} We work with institutions and
technology partners on assignments from a single integration to a complete
platform. The legal entity is ${LEGAL_ENTITY}, a company in Indonesia.
Contact: ${CONTACT_EMAIL}

## Offices
${OFFICES.map((office) => `- ${office.city.en}: ${office.lines.join(', ')}`).join('\n')}

## Services
${SERVICES.map(link).join('\n')}

## Supporting capabilities
${SUPPORTING.map(link).join('\n')}

## Industries
${INDUSTRIES.map(link).join('\n')}
${section('Selected work', projects.map((p) => `- [${p.title}](${SITE_URL}/portfolio/${p.slug}): ${p.summary}`))}${section('Research', papers.map((p) => `- [${p.title}](${SITE_URL}/research/${p.slug})`))}${section('Insights', posts.slice(0, 20).map((p) => `- [${p.title}](${SITE_URL}/blog/${p.slug}): ${p.excerpt}`))}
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
