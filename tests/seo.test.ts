// What search engines, AI crawlers and API callers can read. All data is fictional.
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import './page-hooks.mjs';
import { PAPERS, POSTS, PROJECTS, PUBLIC_SLUGS } from './fixtures/content.mjs';

import type { Metadata } from 'next';
import { publicationIssues, withdrawClearance } from '../src/data/publication.ts';
import { SITE_URL } from '../src/lib/locale-url.ts';

type Props = { params: Promise<Record<string, string>>; searchParams: Promise<Record<string, string>> };
type PageModule = { default: (props: Props) => Promise<React.ReactNode>; generateMetadata: (props: Props) => Promise<Metadata> };

const { renderToReadableStream } = await import('react-dom/server.edge');
const load = async (path: string) => import(new URL(`../src/app/${path}`, import.meta.url).href);
const props = (params: Record<string, string>, query: Record<string, string> = {}): Props => ({ params: Promise.resolve(params), searchParams: Promise.resolve(query) });
const render = async (page: PageModule, params: Record<string, string>) => {
    const stream = await renderToReadableStream(await page.default(props(params)));
    await stream.allReady;
    return (await new Response(stream).text()).replaceAll('<!-- -->', '').replaceAll('&amp;', '&');
};
const projects = await import('../src/data/projects.ts');
const sitemap = (await load('sitemap.ts')).default as () => Promise<{ url: string; lastModified?: Date; alternates: { languages: Record<string, string> } }[]>;

const rows = Object.values(PROJECTS) as never[];
const show = (data: unknown[], content: { blog_posts: unknown[]; papers: unknown[] } = { blog_posts: POSTS, papers: PAPERS }) =>
    Object.assign(globalThis, { __projects: { data, error: null }, __content: content });
const paths = async () => (await sitemap()).map((entry) => entry.url.replace(SITE_URL, '') || '/');

test('only reviewed company work is public, whatever else is published', async () => {
    show(rows);
    for (const locale of ['en', 'id'] as const) {
        const list = await projects.getAllProjects(locale);
        assert.deepEqual(list.map((p) => p.slug), PUBLIC_SLUGS);
        assert.doesNotMatch(JSON.stringify(list), /SECRET|LKC|attribution|evidenceCleared|clientCleared|translations/);
    }
    const issues = (key: keyof typeof PROJECTS) => publicationIssues(projects.mapProject(PROJECTS[key] as never)).length;
    assert.deepEqual([issues('untranslated'), issues('unreviewed'), issues('individual'), issues('research'), issues('unproven'), issues('leaking')], [0, 2, 1, 1, 1, 1]);
});

test('client names, logos and quotes need their own permission', async () => {
    const view = (row: object) => projects.toPublic(projects.mapProject(row as never))!;
    const cleared = view(PROJECTS.translated);
    assert.deepEqual([cleared.clientName, cleared.quote?.name], ['Fixture Trading', 'Fixture Person']);
    const uncleared = view({ ...PROJECTS.translated, client_cleared: false });
    assert.deepEqual([uncleared.clientName, uncleared.clientLogoUrl, uncleared.quote], [null, null, null]);
    const confidential = view(PROJECTS.confidential);
    assert.deepEqual([confidential.clientName, confidential.clientLogoUrl, confidential.quote?.name], [null, null, null]);
    assert.deepEqual(confidential.images.map((i) => i.url), ['/scalejade-logo.svg']);
});

test('an edit through the API withdraws the review unless it states a new one', () => {
    assert.deepEqual(withdrawClearance({ summary: 'x' }), { summary: 'x', evidence_cleared: false });
    assert.deepEqual(withdrawClearance({ client_name: 'x' }), { client_name: 'x', evidence_cleared: false, client_cleared: false });
    assert.deepEqual(withdrawClearance({ is_featured: true }), { is_featured: true });
    assert.deepEqual(withdrawClearance({ summary: 'x', evidence_cleared: true }), { summary: 'x', evidence_cleared: true });
});

test('robots leaves the files a page needs to render open to every crawler', async () => {
    const { rules, sitemap: url } = (await load('robots.ts')).default();
    assert.deepEqual(rules, [{ userAgent: '*', allow: '/', disallow: ['/api/'] }]);
    assert.equal(url, `${SITE_URL}/sitemap.xml`);
});

test('the sitemap lists each public page once, in the languages it is written in', async () => {
    show(rows);
    const list = await paths();
    assert.equal(new Set(list).size, list.length);
    assert.deepEqual(list.filter((p) => /\?|\/en(\/|$)|\/admin|secret/.test(p)), []);
    assert.deepEqual(list.filter((p) => p.includes('/portfolio')), [
        '/portfolio', '/id/portfolio', '/portfolio/example-review-workflow',
        '/portfolio/example-reconciliation', '/id/portfolio/example-reconciliation', '/portfolio/example-confidential',
    ]);
    assert.deepEqual(list.filter((p) => /blog|research\/|research$|insights/.test(p) && !p.includes('/sectors/')), [
        '/insights', '/blog', '/research', '/blog/example-post-1', '/blog/example-post-2', '/research/example-paper',
    ]);
    for (const entry of await sitemap()) {
        const { 'x-default': fallback, ...languages } = entry.alternates.languages;
        assert.ok(Object.values(languages).includes(entry.url), entry.url);
        assert.equal(fallback, languages.en);
        for (const url of Object.values(languages)) assert.ok(list.includes(url.replace(SITE_URL, '') || '/'), url);
    }
});

test('sitemap dates come from the content, never from the build', async () => {
    show(rows);
    const dates = Object.fromEntries((await sitemap()).map((e) => [e.url.replace(SITE_URL, ''), e.lastModified?.toISOString().slice(0, 10)]));
    assert.equal(dates['/portfolio/example-reconciliation'], '2026-12-03');
    assert.equal(dates['/blog/example-post-1'], '2026-11-02');
    assert.deepEqual([dates[''], dates['/about'], dates['/services/data-analytics']], [undefined, undefined, undefined]);
});

test('empty lists stay out of the sitemap and out of the index', async () => {
    show([PROJECTS.unreviewed], { blog_posts: [], papers: [] });
    assert.deepEqual((await paths()).filter((p) => /portfolio|blog|insights|\/research$/.test(p)), []);
    for (const page of ['portfolio', 'blog', 'research', 'insights']) {
        const meta = await (await load(`[locale]/${page}/page.tsx`)).generateMetadata(props({ locale: 'en' }));
        assert.deepEqual(meta.robots, { index: false, follow: true }, page);
    }
});

test('canonical addresses and language alternates agree', async () => {
    show(rows);
    const alternates = async (file: string, params: Record<string, string>, query = {}) =>
        (await (await load(`[locale]/${file}`)).generateMetadata(props(params, query))).alternates;
    const both = (path: string) => ({ en: SITE_URL + path, id: `${SITE_URL}/id${path}`, 'x-default': SITE_URL + path });
    const english = (path: string) => ({ en: SITE_URL + path, 'x-default': SITE_URL + path });

    for (const [file, path, params, query] of [
        ['page.tsx', '', {}, {}], ['partners/page.tsx', '/partners', {}, {}], ['about/page.tsx', '/about', {}, {}],
        ['services/[slug]/page.tsx', '/services/data-analytics', { slug: 'data-analytics' }, {}],
        ['contact/page.tsx', '/contact', {}, { service: 'applied_ai', from: '/services' }],
        ['portfolio/page.tsx', '/portfolio', {}, { sector: 'finance' }],
        ['portfolio/[slug]/page.tsx', '/portfolio/example-reconciliation', { slug: 'example-reconciliation' }, {}],
    ] as const) {
        for (const [locale, prefix] of [['en', ''], ['id', '/id']]) {
            const meta = await alternates(file, { locale, ...params }, query);
            assert.equal(meta?.canonical, `${SITE_URL}${prefix}${path}`, `${locale} ${file}`);
            assert.deepEqual(meta?.languages, both(path), `${locale} ${file}`);
        }
    }
    // Written in English only: the /id address names the English page as the original.
    for (const [file, path, slug] of [
        ['portfolio/[slug]/page.tsx', '/portfolio/example-review-workflow', 'example-review-workflow'],
        ['blog/[slug]/page.tsx', '/blog/example-post-1', 'example-post-1'],
        ['research/[slug]/page.tsx', '/research/example-paper', 'example-paper'],
        ['blog/page.tsx', '/blog', ''], ['research/page.tsx', '/research', ''], ['insights/page.tsx', '/insights', ''],
    ]) {
        const meta = await alternates(file, { locale: 'id', slug });
        assert.equal(meta?.canonical, SITE_URL + path, file);
        assert.deepEqual(meta?.languages, english(path), file);
    }
});

test('a project page is not found until it is reviewed, and says when it is in English', async () => {
    show([PROJECTS.untranslated]);
    const page = await load('[locale]/portfolio/[slug]/page.tsx');
    const html = await render(page, { locale: 'id', slug: 'example-review-workflow' });
    assert.match(html, /href="\/portfolio\/example-review-workflow"/);
    assert.match(html, /<h1 lang="en"/);
    show([PROJECTS.translated]);
    const translated = await render(page, { locale: 'id', slug: 'example-reconciliation' });
    assert.match(translated, /<h1 lang="id"[^>]*>Rekonsiliasi untuk distributor fiktif/);
    assert.doesNotMatch(translated, /Fixture quote|Fixture data/);
    show([PROJECTS.confidential]);
    assert.doesNotMatch(await render(page, { locale: 'en', slug: 'example-confidential' }), /SECRET/);
    for (const key of ['unreviewed', 'individual', 'research', 'unproven', 'leaking'] as const) {
        show([PROJECTS[key]]);
        assert.deepEqual(await page.generateMetadata(props({ locale: 'en', slug: PROJECTS[key].slug })), {});
        await assert.rejects(render(page, { locale: 'en', slug: PROJECTS[key].slug }), /NOT_FOUND/);
    }
});

test('llms.txt has no empty section and nothing unreviewed', async () => {
    const { GET } = await load('llms.txt/route.ts');
    show(rows);
    const full = await (await GET()).text();
    for (const slug of PUBLIC_SLUGS) assert.ok(full.includes(`${SITE_URL}/portfolio/${slug}`), slug);
    assert.doesNotMatch(full, /SECRET|LKC/);
    show([PROJECTS.unreviewed], { blog_posts: [], papers: [] });
    const empty = await (await GET()).text();
    assert.doesNotMatch(empty, /## (Selected work|Research|Insights)|\/portfolio/);
    assert.match(empty, /9 Raffles Place, Singapore 048619/);
});

test('landing pages: own title, guidance in the HTML and a contact link that keeps its origin', async () => {
    show([]);
    const titles = new Set<string>();
    for (const [locale, prefix] of [['en', ''], ['id', '/id']] as const) {
        for (const [file, slug, service, intent] of [
            ['services/[slug]/page.tsx', 'software-engineering', 'enterprise_systems', ''],
            ['services/[slug]/page.tsx', 'artificial-intelligence', 'applied_ai', ''],
            ['services/[slug]/page.tsx', 'data-analytics', 'data_integration', ''],
            ['partners/page.tsx', '', 'engineering_partnerships', 'intent=partner&'],
        ]) {
            const page = await load(`[locale]/${file}`);
            const meta = await page.generateMetadata(props({ locale, slug }));
            const title = meta.title.absolute ?? meta.title;
            assert.ok(title.length <= 65, title);
            titles.add(title);
            const html = await render(page, { locale, slug });
            const from = slug ? `/services/${slug}` : '/partners';
            assert.ok(html.includes(`href="${prefix}/contact?${intent}service=${service}&from=${from}"`), `${locale} ${from}`);
            for (const heading of locale === 'en' ? ['What to send for an estimate'] : ['Yang perlu dikirim untuk estimasi']) assert.ok(html.includes(heading), heading);
            // Structured data repeats what the visitor reads.
            const data = [JSON.parse(/<script type="application\/ld\+json">(.*?)<\/script>/.exec(html)![1])].flat();
            assert.ok(html.includes(`>${data[0].description}</p>`), `${locale} ${from} description`);
        }
    }
    assert.equal(titles.size, 8);
});

test('every page title names ScaleJade once', async () => {
    show(rows);
    for (const file of ['', 'services/', 'partners/', 'sectors/', 'portfolio/', 'about/', 'contact/', 'blog/', 'research/', 'insights/', 'privacy/', 'terms/', 'services/[slug]/', 'sectors/[slug]/']) {
        for (const locale of ['en', 'id']) {
            const slug = file.startsWith('services') ? 'data-analytics' : 'public-sector';
            const { title } = await (await load(`[locale]/${file}page.tsx`)).generateMetadata(props({ locale, slug }));
            assert.match(title.absolute ?? title, /^(?!.*ScaleJade.*ScaleJade).* \| ScaleJade$/, `${locale} ${file}`);
        }
    }
});

test('the site links to no X account', () => {
    for (const file of ['src/components/Footer.tsx', 'src/app/[locale]/layout.tsx', 'src/lib/company.ts']) {
        assert.doesNotMatch(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), /\bx\.com|twitter\.com|'@ScaleJade|X_URL/, file);
    }
});

test('only logos of cleared clients are served', () => {
    const clients = JSON.parse(readFileSync(new URL('../src/data/clients.json', import.meta.url), 'utf8')) as { logo_url: string; cleared: boolean }[];
    const folder = new URL('../public/logos/', import.meta.url);
    const served = existsSync(folder) ? readdirSync(folder).map((name) => `/logos/${name}`) : [];
    assert.deepEqual(served.sort(), clients.filter((c) => c.cleared).map((c) => c.logo_url).sort());
});
