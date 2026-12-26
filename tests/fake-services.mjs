// Stand-ins for the CRM's website intake and the content database, so the site can
// be built and checked without real credentials or data. All data is fictional.
//
//   node tests/fake-services.mjs          # listens on http://localhost:4010
//
// Run the site against it with:
//   SUPABASE_URL=http://localhost:4010 SUPABASE_PUBLISHABLE_KEY=x SUPABASE_SERVICE_ROLE_KEY=x \
//   CRM_INTAKE_ENABLED=true CRM_INTAKE_URL=http://localhost:4010 CRM_INTAKE_TOKEN=x pnpm dev
//
// Change what it returns:
//   curl -X POST 'localhost:4010/__state?projects=featured'   # none | unfeatured | featured
//   curl -X POST 'localhost:4010/__state?crm=fail'            # ok | fail | lost | invalid | limited | off
//   curl localhost:4010/__enquiries                           # enquiries stored so far
//
// `lost` stores the enquiry and then drops the connection.
import { randomUUID } from 'node:crypto';
import { createServer } from 'node:http';

const state = { projects: 'none', crm: 'ok' };
const enquiries = new Map();

const project = {
    id: '00000000-0000-4000-8000-000000000001',
    slug: 'example-review-workflow',
    title: 'A review workflow for a fictional lender',
    summary: 'Fixture data. Reviewers open each finding at its source and record a decision.',
    client_name: 'CONFIDENTIAL-CLIENT-NAME',
    client_classification: 'Fictional lender',
    client_logo_url: 'https://example.com/CONFIDENTIAL-LOGO.png',
    is_confidential: true,
    sector: 'finance',
    challenge: 'Findings and decisions were kept in separate files.',
    constraints: ['Fixture constraint'],
    built: ['A review screen that keeps the finding, its source and the decision together.'],
    role: 'Design and build', team: null, duration: null,
    highlights: ['Source shown for every finding'],
    outcomes: [], tech_stack: ['PostgreSQL'],
    quote: { text: 'Fixture quote.', name: 'CONFIDENTIAL-PERSON', role: 'Reviewer' },
    is_published: true, is_featured: false, sort_order: 0,
    updated_at: '2026-12-01T00:00:00Z',
    project_images: [],
};

const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    let raw = '';
    for await (const chunk of req) raw += chunk;
    const send = (status, body) => {
        res.writeHead(status, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify(body));
    };

    if (url.pathname === '/__state') {
        for (const key of Object.keys(state)) if (url.searchParams.has(key)) state[key] = url.searchParams.get(key);
        return send(200, state);
    }
    if (url.pathname === '/__enquiries') return send(200, [...enquiries.values()].map(({ body }) => JSON.parse(body)));

    // The parts of the CRM contract the website relies on.
    if (url.pathname === '/api/v1/intake/website/' && req.method === 'POST') {
        if (state.crm === 'fail') return send(500, { error: 'Internal error' });
        if (state.crm === 'off') return send(503, { error: 'Website intake is not configured' });
        if (state.crm === 'limited') return send(429, { error: 'Too many enquiries' });
        if (state.crm === 'invalid') return send(422, { error: 'Invalid enquiry', details: { email: 'invalid' } });
        if (!req.headers.authorization) return send(401, { error: 'Invalid token' });
        const id = JSON.parse(raw).submission_id;
        if (req.headers['idempotency-key'] !== `website:${id}`) return send(400, { error: 'Bad idempotency key' });
        const stored = enquiries.get(id);
        if (stored && stored.body !== raw) return send(409, { error: 'This submission was already received with different content' });
        if (!stored) enquiries.set(id, { receipt: randomUUID(), body: raw });
        if (state.crm === 'lost') return req.socket.destroy();
        return send(stored ? 200 : 201, { data: { id: enquiries.get(id).receipt }, created: !stored });
    }

    if (url.pathname.startsWith('/rest/v1/')) {
        let rows = url.pathname === '/rest/v1/projects' && state.projects !== 'none'
            ? [{ ...project, is_featured: state.projects === 'featured' }]
            : [];
        const slug = url.searchParams.get('slug')?.replace(/^eq\./, '');
        if (slug) rows = rows.filter((row) => row.slug === slug);
        if (req.headers.accept?.includes('vnd.pgrst.object')) {
            return rows[0] ? send(200, rows[0]) : send(406, { code: 'PGRST116', message: 'no rows', details: '0 rows' });
        }
        return send(200, rows);
    }
    send(404, { error: 'Not found' });
});

server.listen(4010, () => console.log('Fake services on http://localhost:4010'));
