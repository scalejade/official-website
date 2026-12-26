// Renders the real homepage and contact page in both languages.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';

import './page-hooks.mjs';

import { getCompanyFacts } from '../src/data/company-facts.ts';
import { DESCRIPTION, LEGAL_ENTITY, OFFICES } from '../src/lib/company.ts';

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

test('the homepage opens with both cities and three facts', async () => {
    Object.assign(globalThis, { __projects: { data: [], error: null } });
    for (const [locale, cities] of [['en', 'Jakarta & Singapore'], ['id', 'Jakarta & Singapura']] as const) {
        assert.deepEqual(getCompanyFacts(locale).map((f) => f.value), [2, 4, 3]);
        const html = await render(Home, locale);
        assert.equal(html.match(/<h1/g)?.length, 1);
        assert.ok(html.indexOf(cities) < html.indexOf('<h1'), 'cities above the heading');
        for (const n of ['02', '04', '03']) assert.ok(html.includes(`>${n}</span>`), n);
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
