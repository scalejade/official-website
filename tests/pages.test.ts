// Renders the real homepage and contact page in both languages.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import './page-hooks.mjs';

import { getCompanyFacts } from '../src/data/company-facts.ts';
import { DESCRIPTION, LEGAL_ENTITY, OFFICES, TAGLINE } from '../src/lib/company.ts';

type Page = (props: { params: Promise<{ locale: string }>; searchParams: Promise<Record<string, string>> }) => Promise<React.ReactNode>;

const { renderToReadableStream } = await import('react-dom/server.edge');
const load = async (path: string): Promise<Page> => (await import(new URL(`../src/app/[locale]/${path}`, import.meta.url).href)).default;
const [Home, Contact] = [await load('page.tsx'), await load('contact/page.tsx')];

const render = async (page: Page, locale: string, query: Record<string, string> = {}) => {
    const stream = await renderToReadableStream(await page({ params: Promise.resolve({ locale }), searchParams: Promise.resolve(query) }));
    await stream.allReady;
    return (await new Response(stream).text()).replaceAll('<!-- -->', '').replaceAll('&amp;', '&');
};

const ADDRESSES = {
    jakarta: ['Thamrin City Building, Lantai 7 – OS No. 19', 'Jalan Thamrin Boulevard', 'Jakarta Pusat, Jakarta, Indonesia'],
    singapore: ['Republic Plaza', '9 Raffles Place', 'Singapore 048619'],
};

for (const [locale, title, names] of [
    ['en', 'Our offices', ['Jakarta, Indonesia', 'Singapore']],
    ['id', 'Kantor kami', ['Jakarta, Indonesia', 'Singapura']],
] as const) {
    test(`the ${locale} contact page shows both complete office addresses`, async () => {
        const section = /<section id="offices"[^]*?<\/section>/.exec(await render(Contact, locale))?.[0];
        assert.ok(section, 'office section');
        assert.ok(section.includes(`>${title}</h2>`));
        const shown = [...section.matchAll(/<address[^>]*>(.*?)<\/address>/g)].map((m) => [...m[1].matchAll(/<span[^>]*>(.*?)<\/span>/g)].map((s) => s[1]));
        assert.deepEqual(shown, [ADDRESSES.jakarta, ADDRESSES.singapore]);
        assert.deepEqual([...section.matchAll(/<h3[^>]*>(.*?)<\/h3>/g)].map((m) => m[1]), names);
    });
}

test('structured addresses match the visible ones, with the postal code as text', () => {
    assert.deepEqual(OFFICES.map((o) => o.lines), Object.values(ADDRESSES));
    const [jakarta, singapore] = OFFICES.map((o) => o.postal);
    assert.equal(jakarta.streetAddress, ADDRESSES.jakarta.slice(0, 2).join(', '));
    assert.equal(singapore.streetAddress, ADDRESSES.singapore.slice(0, 2).join(', '));
    assert.strictEqual(singapore.postalCode, '048619');
    assert.equal(jakarta.postalCode, undefined); // none was supplied
    assert.equal(LEGAL_ENTITY, 'PT Skala Kecerdasan Nusantara');
});

const row = {
    slug: 'example', title: 'Fixture project', summary: 'Fixture summary', client_name: 'SECRET-CLIENT', client_logo_url: 'https://example.com/SECRET-LOGO.png',
    client_classification: 'Fictional lender', is_confidential: true, sector: 'finance', challenge: 'Fixture problem', constraints: [], built: ['Fixture contribution'],
    highlights: ['Fixture result'], outcomes: [], tech_stack: [], quote: { text: 'Q', name: 'SECRET-PERSON', role: 'R' }, is_published: true, is_featured: false, sort_order: 0, project_images: [],
    attribution: 'corporate', evidence_cleared: true, client_cleared: false, translations: null,
};
const HEADINGS = ['services-heading', 'industries-heading', 'partners-heading', 'close-heading'];
const headings = (html: string) => [...html.matchAll(/<h2 id="([^"]+)"/g)].map((m) => m[1]);

test('the homepage shows selected work only for a featured project', async () => {
    const states = [
        [{ data: [], error: null }, false],
        [{ data: [row], error: null }, false],
        [{ data: [{ ...row, is_featured: true, evidence_cleared: undefined }], error: null }, false],
        [{ data: null, error: { message: 'fixture: database unavailable' } }, false],
        [{ offline: true }, false],
        [{ data: [row, { ...row, title: 'Featured project', is_featured: true }], error: null }, true],
    ] as const;
    for (const locale of ['en', 'id']) {
        for (const [projects, shown] of states) {
            Object.assign(globalThis, { __projects: projects });
            const html = await render(Home, locale);
            assert.deepEqual(headings(html), shown ? HEADINGS.toSpliced(2, 0, 'featured-heading') : HEADINGS);
            assert.equal(html.includes('Featured project'), shown);
            assert.doesNotMatch(html, /Fixture project|SECRET/);
            assert.doesNotMatch(html, /href="#|#example/);
            // The main actions go to the same place in every state.
            const p = locale === 'en' ? '' : '/id';
            for (const href of [`${p}/contact?from=/`, `${p}/services`, `${p}/contact?intent=partner&from=/`, `${p}/partners`]) assert.ok(html.includes(`href="${href}"`), href);
        }
    }
});

const text = (html: string) => html.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim();

test('the homepage opens with the promise, the region and four figures', async () => {
    assert.deepEqual(getCompanyFacts().map((f) => [f.key, f.value, f.plus ?? false]), [
        ['projects', '10', true], ['clients', '5', true], ['capabilities', '04', false], ['offices', '02', false],
    ]);
    const expected = {
        en: {
            eyebrow: 'Independent engineering firm Southeast Asia', highlight: 'business operations.', label: 'Company at a glance',
            figures: ['10+ Projects delivered', '5+ Clients served', '04 Core capabilities', '02 Regional offices'],
            actions: [['/contact?from=/', 'Discuss a project'], ['/services', 'Explore capabilities']],
        },
        id: {
            eyebrow: 'Firma rekayasa teknologi independen Asia Tenggara', highlight: 'yang paling menentukan.', label: 'Sekilas perusahaan',
            figures: ['10+ Proyek diselesaikan', '5+ Klien dilayani', '04 Kapabilitas utama', '02 Kantor regional'],
            actions: [['/id/contact?from=/', 'Diskusikan proyek'], ['/id/services', 'Jelajahi kapabilitas']],
        },
    };
    // With and without featured work, and with the database down.
    for (const projects of [{ data: [], error: null }, { data: [{ ...row, is_featured: true }], error: null }, { offline: true }]) {
        Object.assign(globalThis, { __projects: projects });
        for (const locale of ['en', 'id'] as const) {
            const want = expected[locale];
            const html = await render(Home, locale);
            const [hero, figures] = html.match(/<section[^]*?<\/section>/g)!;

            const titles = [...html.matchAll(/<h1[^>]*>([^]*?)<\/h1>/g)];
            assert.deepEqual(titles.map((m) => text(m[1])), [TAGLINE[locale]]);
            assert.ok(titles[0][1].includes(`highlight">${want.highlight}</span>`));
            assert.equal(text(/<p[^>]*>([^]*?)<\/p>/.exec(hero)![1]), want.eyebrow);
            assert.deepEqual([...hero.matchAll(/<a href="([^"]+)"[^>]*>([^]*?)<\/a>/g)].map((m) => [m[1], text(m[2])]), want.actions);

            // The artwork: three layers, hidden from assistive technology.
            assert.equal(hero.match(/<rect[^>]*width="230"/g)?.length, 6); // Two faces each.
            for (const [svg] of (hero + figures).matchAll(/<svg[^>]*>/g)) assert.match(svg, /aria-hidden="true"/);

            assert.ok(figures.startsWith('<section') && figures.includes(`aria-label="${want.label}"`));
            assert.deepEqual([...figures.matchAll(/<li[^>]*>([^]*?)<\/li>/g)].map((m) => text(m[1])), want.figures);
        }
    }
});

test('the withdrawn example and older location claims are gone from the source', () => {
    const src = new URL('../src/', import.meta.url);
    for (const file of readdirSync(src, { recursive: true }) as string[]) {
        if (!/\.(tsx?|json|css)$/.test(file)) continue;
        const text = readFileSync(new URL(file.split('/').map(encodeURIComponent).join('/'), src), 'utf8');
        assert.doesNotMatch(text, /CampaignExample|Two dates|Dua tanggal|Satu kampanye|#example|cta_example/, file);
        assert.doesNotMatch(text, /based in (Indonesia|Southeast Asia)|berbasis di (Indonesia|Asia Tenggara)|headquarter|kantor pusat/i, file);
    }
    assert.match(DESCRIPTION.en, /operating from Jakarta and Singapore/);
    assert.match(DESCRIPTION.id, /beroperasi dari Jakarta dan Singapura/);
});
