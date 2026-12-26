import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { contactHref, contactQuery } from '../src/lib/contact-link.ts';
import { createRateLimit } from '../src/lib/enquiry/rate-limit.ts';
import { deliverEnquiry, readReceiverConfig, toIntake } from '../src/lib/enquiry/receiver.ts';
import { submitEnquiry, type EnquiryState } from '../src/lib/enquiry/submit.ts';
import { validateEnquiry, type Enquiry } from '../src/lib/enquiry/validate.ts';

const ID = '7b0f5a52-3f0e-4c52-9d5e-0f6f3a1c2b4d';
const base = {
    submissionId: ID,
    intent: 'project',
    email: 'reviewer@example.com',
    description: 'We compare two exports by hand every month.',
};
const config = { url: 'http://localhost:4010', token: 'test-token' };

function valid(extra: Record<string, unknown> = {}): Enquiry {
    const result = validateEnquiry({ ...base, ...extra });
    assert.ok(result.ok, JSON.stringify(result));
    return result.enquiry;
}
function errors(extra: Record<string, unknown>) {
    const result = validateEnquiry({ ...base, ...extra });
    return result.ok ? {} : result.errors;
}

test('email and description are enough, and personal addresses are fine', () => {
    assert.equal(valid({ email: 'someone@gmail.com' }).email, 'someone@gmail.com');
});

test('reports every invalid field by code', () => {
    assert.deepEqual(errors({ email: '', description: ' ' }), { email: 'email_required', description: 'description_required' });
    assert.deepEqual(errors({ email: 'not-an-email' }), { email: 'email_invalid' });
    assert.deepEqual(errors({ description: 'Too short' }), { description: 'description_short' });
    assert.deepEqual(errors({ intent: 'other' }), { intent: 'invalid' });
    assert.deepEqual(errors({ description: 'x'.repeat(4001) }), { description: 'too_long' });
});

test('an unknown budget is accepted; an amount needs a currency', () => {
    assert.equal(valid({ budget: '' }).budget, '');
    assert.deepEqual(errors({ budget: '500' }), { currency: 'currency_required' });
    assert.deepEqual(errors({ budget: '500', currency: 'XXX' }), { currency: 'invalid' });
    assert.equal(valid({ budget: '500', currency: 'USD' }).currency, 'USD');
});

test('non-text input and control characters cannot get through', () => {
    assert.deepEqual(errors({ email: { a: 1 } }), { email: 'email_required' });
    assert.deepEqual(errors({ email: 'a@example.com\nBcc: b@example.com' }), { email: 'email_invalid' });
    assert.equal(valid({ name: 'Ana\nInjected: yes' }).name, 'Ana Injected: yes');
});

test('context the visitor did not type is checked, and dropped when wrong', () => {
    const enquiry = valid({ service: 'data_integration', locale: 'id', originPath: '/services/data-analytics' });
    assert.deepEqual([enquiry.service, enquiry.locale, enquiry.originPath], ['data_integration', 'id', '/services/data-analytics']);
    assert.deepEqual(errors({ service: 'cloud' }), { service: 'invalid' });
    for (const originPath of ['/partners?x=1', '/id/partners', 'https://example.com', '//example.com', '/admin', `/blog/${'a'.repeat(130)}`]) {
        assert.equal(valid({ originPath }).originPath, '', originPath);
    }
    assert.equal(valid({ locale: 'fr' }).locale, 'en');
});

test('contact links carry known values only, in both languages', () => {
    assert.equal(contactHref('en', { from: '/' }), '/contact?from=/');
    assert.equal(
        contactHref('id', { intent: 'partner', service: 'engineering_partnerships', from: '/partners' }),
        '/id/contact?intent=partner&service=engineering_partnerships&from=/partners'
    );
    assert.equal(contactQuery({ intent: 'x', service: 'cloud', from: '/partners&email=a@example.com' }), '');
});

test('the receiver is off by default and needs https outside localhost', () => {
    const read = (values: Record<string, string>) => readReceiverConfig((name) => values[name]);
    const full = { CRM_INTAKE_ENABLED: 'true', CRM_INTAKE_URL: 'https://crm.example.com/x', CRM_INTAKE_TOKEN: 't' };
    assert.deepEqual(read(full), { url: 'https://crm.example.com', token: 't' });
    assert.equal(read({ ...full, CRM_INTAKE_URL: 'http://crm.example.com' }), null);
    assert.equal(read({ ...full, CRM_INTAKE_URL: 'nonsense' }), null);
    for (const missing of Object.keys(full)) assert.equal(read({ ...full, [missing]: '' }), null);
    // The settings of the older integration alone never open the form.
    assert.equal(read({ CRM_INTAKE_URL: full.CRM_INTAKE_URL, CRM_INTAKE_TOKEN: 't', CRM_INTAKE_ACTOR: 'a' }), null);
});

// ---------------------------------------------------------------- CRM contract

type Case = {
    id: string;
    request: { path: string; idempotency_key: string; body: Record<string, string> };
    response: { status: number; body: unknown };
};
const RECEIPT = '3f1c2d4e-5a6b-4c7d-8e9f-0a1b2c3d4e5f';
const cases = new Map<string, Case>(
    JSON.parse(
        readFileSync(new URL('./fixtures/crm-intake.json', import.meta.url), 'utf8').replaceAll('<uuid>', RECEIPT).replaceAll('{{receipt_id}}', RECEIPT)
    ).cases.map((item: Case) => [item.id, item])
);
const published = cases.get('intake')!.request;

/** The form input that should produce the CRM's published example. */
const example = {
    submissionId: published.body.submission_id,
    intent: 'partner',
    service: 'data_integration',
    email: 'buyer@example.com',
    organization: 'Example Agency',
    description: 'We need a partner to integrate two order APIs.',
    budget: '500–750',
    currency: 'USD',
    timeline: 'Next month',
    locale: 'en',
    originPath: '/partners',
};
const reply = (status: number, body: unknown) => (async () => Response.json(body, { status })) as typeof fetch;

test('sends exactly the request the CRM publishes', async () => {
    let seen: { url: string; init: RequestInit } | undefined;
    const send = (async (url: unknown, init: RequestInit) => {
        seen = { url: String(url), init };
        return Response.json(cases.get('intake')!.response.body, { status: 201 });
    }) as typeof fetch;
    assert.deepEqual(await deliverEnquiry(valid(example), config, send), { outcome: 'received' });

    assert.equal(seen!.url, `${config.url}/api/v1${published.path}`);
    assert.deepEqual(JSON.parse(seen!.init.body as string), published.body);
    const headers = new Headers(seen!.init.headers);
    assert.equal(headers.get('idempotency-key'), published.idempotency_key);
    assert.equal(headers.get('authorization'), 'Bearer test-token');
    assert.equal(headers.get('x-actor'), null);
});

test('empty fields are left out instead of guessed', () => {
    assert.deepEqual(toIntake(valid()), {
        submission_id: ID, email: base.email, intent: 'project', locale: 'en', description: base.description,
    });
});

test('understands every published answer', async () => {
    const outcomes: Record<string, string> = {
        intake: 'received', 'intake-replay': 'received', 'intake-conflict': 'conflict',
        'intake-unknown-field': 'invalid', 'intake-invalid': 'invalid', 'intake-agent-token': 'unavailable',
    };
    assert.deepEqual([...cases.keys()].sort(), Object.keys(outcomes).sort());
    for (const [id, { response }] of cases) {
        const delivery = await deliverEnquiry(valid(), config, reply(response.status, response.body));
        assert.equal(delivery.outcome, outcomes[id], id);
        if (id === 'intake-invalid') assert.deepEqual(delivery, { outcome: 'invalid', reason: 'status 422', errors: { email: 'email_invalid' } });
    }
});

test('only a real receipt is a success, and an unclear answer is never "not sent"', async () => {
    const outcome = async (send: typeof fetch) => (await deliverEnquiry(valid(), config, send)).outcome;
    const receipt = { data: { id: RECEIPT }, created: true };
    assert.equal(await outcome(reply(200, {})), 'uncertain');
    assert.equal(await outcome(reply(200, { data: { id: 'lead-1' }, created: true })), 'uncertain');
    assert.equal(await outcome(reply(202, receipt)), 'uncertain');
    assert.equal(await outcome((async () => new Response('<html>', { status: 200 })) as typeof fetch), 'uncertain');
    assert.equal(await outcome(reply(500, { error: 'x' })), 'uncertain');
    assert.equal(await outcome((async () => new Response('busy', { status: 503 })) as typeof fetch), 'uncertain');
    assert.equal(await outcome(reply(503, { error: 'Website intake is not configured' })), 'unavailable');
    assert.equal(await outcome(reply(429, { error: 'x' })), 'limited');
    const down = (async () => { throw new TypeError('reviewer@example.com refused'); }) as typeof fetch;
    assert.deepEqual(await deliverEnquiry(valid(), config, down), { outcome: 'uncertain', reason: 'TypeError' });
});

// ------------------------------------------------------------- Retries and edits

/** A CRM that behaves like the published contract. `script` changes single answers. */
function fakeCrm(script: ('lost' | 'dropped' | Response)[] = []) {
    const stored = new Map<string, string>();
    const sent: Record<string, string>[] = [];
    const send = (async (_url: unknown, init: RequestInit) => {
        const text = init.body as string;
        const body = JSON.parse(text);
        sent.push(body);
        const step = script.shift();
        if (step instanceof Response) return step;
        if (step === 'dropped') throw new TypeError('fetch failed');
        const before = stored.get(body.submission_id);
        if (before === undefined) stored.set(body.submission_id, text);
        if (step === 'lost') throw new DOMException('timeout', 'TimeoutError');
        if (before !== undefined && before !== text) return Response.json({ error: 'conflict' }, { status: 409 });
        return Response.json({ data: { id: RECEIPT }, created: before === undefined }, { status: before === undefined ? 201 : 200 });
    }) as typeof fetch;
    const logs: string[] = [];
    const deps = { config, allow: () => true, send, log: (reason: string) => void logs.push(reason) };
    return { stored, sent, logs, deps };
}
const idle: EnquiryState = { status: 'idle', errors: {} };
/** State crosses the network as data, so the tests pass it the same way. */
const wire = (state: EnquiryState): EnquiryState => JSON.parse(JSON.stringify(state));

test('a lost answer: the identical retry gets the same receipt', async () => {
    const crm = fakeCrm(['lost']);
    const first = await submitEnquiry(idle, base, crm.deps);
    assert.equal(first.status, 'uncertain');
    assert.equal(first.values?.description, base.description);
    assert.equal((await submitEnquiry(wire(first), base, crm.deps)).status, 'success');
    assert.equal(crm.stored.size, 1);
    assert.deepEqual(crm.sent[0], crm.sent[1]);
    assert.deepEqual(crm.logs, ['TimeoutError']);
});

test('a lost answer, then edits: the original is settled and the edits are not claimed', async () => {
    const crm = fakeCrm(['lost']);
    const edited = { ...base, description: `${base.description} Edited.` };
    const first = await submitEnquiry(idle, base, crm.deps);
    const second = await submitEnquiry(wire(first), edited, crm.deps);
    assert.equal(second.status, 'earlier');
    assert.equal(crm.sent.length, 2);
    assert.equal(crm.sent[1].description, base.description);
    assert.equal(second.values?.description, edited.description);
    assert.notEqual(second.submissionId, ID);

    // Sending again is now the visitor's own choice of a new enquiry.
    const third = await submitEnquiry(wire(second), { ...edited, submissionId: second.submissionId }, crm.deps);
    assert.equal(third.status, 'success');
    assert.equal(crm.stored.size, 2);
});

test('an attempt that never arrived is settled first, so nothing is recorded twice', async () => {
    const crm = fakeCrm(['dropped', 'dropped']);
    const edited = { ...base, timeline: 'March' };
    const first = await submitEnquiry(idle, base, crm.deps);
    // Still no answer for the original: the edits wait.
    const second = await submitEnquiry(wire(first), edited, crm.deps);
    assert.equal(second.status, 'uncertain');
    assert.equal(crm.sent[1].timeline, undefined);
    assert.equal((await submitEnquiry(wire(second), edited, crm.deps)).status, 'earlier');
    assert.equal(crm.stored.size, 1);
});

test('a refused original was never stored, so the edited version goes under the same id', async () => {
    const refused = Response.json({ error: 'Invalid enquiry', details: { email: 'invalid' } }, { status: 422 });
    const crm = fakeCrm(['dropped', refused]);
    const first = await submitEnquiry(idle, base, crm.deps);
    const second = await submitEnquiry(wire(first), { ...base, email: 'other@example.com' }, crm.deps);
    assert.equal(second.status, 'success');
    assert.deepEqual([...crm.stored.keys()], [ID]);
});

test('an unsettled attempt survives a mistake and a rate limit in between', async () => {
    const crm = fakeCrm(['lost']);
    const first = await submitEnquiry(idle, base, crm.deps);
    const invalid = await submitEnquiry(wire(first), { ...base, email: '' }, crm.deps);
    assert.equal(invalid.status, 'invalid');
    const limited = await submitEnquiry(wire(invalid), base, { ...crm.deps, allow: () => false });
    assert.equal(limited.status, 'limited');
    assert.deepEqual(limited.unsettled, first.unsettled);
    assert.equal(crm.sent.length, 1);
});

test('a conflict without a remembered attempt is never shown as success', async () => {
    const crm = fakeCrm();
    await submitEnquiry(idle, base, crm.deps);
    const second = await submitEnquiry(idle, { ...base, timeline: 'March' }, crm.deps);
    assert.equal(second.status, 'earlier');
    assert.equal(crm.stored.size, 1);
});

test('remembered state from another form, or a forged one, is ignored', async () => {
    for (const unsettled of [{ ...base, submissionId: RECEIPT }, { nonsense: true }, 'x']) {
        const crm = fakeCrm();
        const state = await submitEnquiry({ ...idle, unsettled }, base, crm.deps);
        assert.equal(state.status, 'success');
        assert.equal(crm.sent.length, 1);
    }
});

test('no receiver, a filled honeypot or a bad id sends nothing', async () => {
    const crm = fakeCrm();
    assert.equal((await submitEnquiry(idle, base, { ...crm.deps, config: null })).status, 'unavailable');
    assert.equal((await submitEnquiry(idle, { ...base, website: 'x' }, crm.deps)).status, 'failed');
    assert.equal((await submitEnquiry(idle, { ...base, submissionId: 'x' }, crm.deps)).status, 'failed');
    assert.equal(crm.sent.length, 0);
});

test('the limit is per address and resets after the window', () => {
    let time = 0;
    const allow = createRateLimit({ max: 2, windowMs: 1000, now: () => time });
    assert.deepEqual([allow('a'), allow('a'), allow('a'), allow('b')], [true, true, false, true]);
    time = 1000;
    assert.equal(allow('a'), true);
});
