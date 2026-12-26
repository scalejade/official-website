// Fictional projects, posts and papers in the shape of the database rows. Shared
// by the tests and tests/fake-services.mjs. SECRET marks what must never be public.

const base = {
    client_name: null, client_classification: 'Fictional lender', client_logo_url: null, is_confidential: false,
    sector: 'finance', challenge: 'Findings and decisions were kept in separate files.', constraints: ['Fixture constraint'],
    built: ['A review screen that keeps the finding, its source and the decision together.'],
    role: 'Design and build', team: null, duration: null, highlights: ['Source shown for every finding'],
    outcomes: [], tech_stack: ['PostgreSQL'], quote: null,
    is_published: true, is_featured: false, sort_order: 0, updated_at: '2026-12-01T00:00:00Z',
    attribution: 'corporate', evidence_cleared: true, client_cleared: false, translations: null, project_images: [],
};
const row = (n, slug, title, extra) => ({
    ...base, id: `00000000-0000-4000-8000-00000000000${n}`, slug, title, summary: `Fixture data. ${title}.`, ...extra,
});
const image = (n, name, is_confidential) => ({
    id: `00000000-0000-4000-9000-00000000000${n}`, project_id: '00000000-0000-4000-8000-000000000003', url: `/${name}.svg`, storage_path: null,
    alt: `Fixture ${name}`, caption: null, kind: 'product', is_confidential, sort_order: n,
});

/** One project per review state. The first three may be public. */
export const PROJECTS = {
    untranslated: row(1, 'example-review-workflow', 'A review workflow for a fictional lender', {}),
    translated: row(2, 'example-reconciliation', 'Reconciliation for a fictional distributor', {
        client_name: 'Fixture Trading', client_cleared: true, updated_at: '2026-12-03T00:00:00Z',
        quote: { text: 'Fixture quote.', name: 'Fixture Person', role: 'Reviewer' },
        translations: { id: {
            title: 'Rekonsiliasi untuk distributor fiktif', summary: 'Data contoh. Rekonsiliasi untuk distributor fiktif.',
            clientClassification: 'Distributor fiktif', challenge: 'Temuan dan keputusan disimpan di berkas terpisah.', role: 'Perancangan dan pembuatan',
            built: ['Layar penelaahan yang menyatukan temuan, sumber, dan keputusan.'], constraints: ['Batasan contoh'], highlights: ['Sumber terlihat pada setiap temuan'],
        } },
    }),
    confidential: row(3, 'example-confidential', 'Document checks for a fictional institution', {
        client_name: 'SECRET Client (SECRETX)', client_logo_url: 'https://example.com/SECRET-logo.png', is_confidential: true, client_cleared: true,
        quote: { text: 'Fixture quote.', name: 'SECRET Person', role: 'Reviewer' },
        project_images: [image(1, 'scalejade-logo', false), image(2, 'SECRET-image', true)],
    }),
    unreviewed: row(4, 'secret-unreviewed', 'SECRET unreviewed', { attribution: undefined, evidence_cleared: undefined, client_cleared: undefined }),
    individual: row(5, 'secret-individual', 'SECRET earlier job', { attribution: 'individual' }),
    research: row(6, 'secret-research', 'SECRET research project', { attribution: 'research' }),
    unproven: row(7, 'secret-unproven', 'SECRET without evidence', { evidence_cleared: false }),
    unpublished: row(8, 'secret-draft', 'SECRET draft', { is_published: false }),
    leaking: row(9, 'secret-leak', 'SECRET leak', { client_name: 'Leaky Client (LKC)', summary: 'Fixture data. Built with the LKC team.' }),
};

export const PUBLIC_SLUGS = ['example-review-workflow', 'example-reconciliation', 'example-confidential'];

export const POSTS = [1, 2].map((n) => ({
    slug: `example-post-${n}`, title: `Fixture post ${n}: why import scripts need a rejected list`, excerpt: 'Fixture data. A short article about imports.',
    category: 'Data Analytics', author: 'ScaleJade', published_at: `2026-11-0${3 - n}`, reading_time: '3 min read', cover_image: null, is_published: true,
    sections: [{ heading: 'Fixture heading', paragraphs: ['Fixture paragraph.'] }],
}));

export const PAPERS = [{
    slug: 'example-paper', title: 'Fixture paper on record matching', summary: 'Fixture data. A short paper.', abstract: 'Fixture abstract.', authors: ['Fixture Author'],
    published_at: '2026-10-05', topics: ['Fixtures'], venue: null, links: null, sections: [{ heading: 'Fixture section', paragraphs: ['Fixture paragraph.'] }], bibtex: null, is_published: true,
}];
