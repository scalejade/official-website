// Delivers a website enquiry to the CRM's restricted intake.
//
// Everything about the CRM's API is isolated here. The contract is
// INTEGRATION-RFC.md section 5 and the CRM's published fixtures, copied to
// tests/fixtures/crm-intake.json. The intake token opens this one route only.
// The CRM decides the source, owner and records; the website learns a receipt.
//
// The token must stay on the server. Never log an enquiry's contents.
import type { Enquiry, EnquiryErrors, EnquiryField } from './validate.ts';

export type ReceiverConfig = { url: string; token: string };

/**
 * Off unless CRM_INTAKE_ENABLED is exactly "true" and both settings are usable.
 * Settings left over from the older integration never switch the form on.
 */
export function readReceiverConfig(read: (name: string) => string | undefined): ReceiverConfig | null {
    if (read('CRM_INTAKE_ENABLED') !== 'true') return null;
    const url = read('CRM_INTAKE_URL');
    const token = read('CRM_INTAKE_TOKEN');
    if (!url || !token) return null;
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return null;
    }
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(parsed.hostname);
    if (parsed.protocol !== 'https:' && !(local && parsed.protocol === 'http:')) return null;
    return { url: parsed.origin, token };
}

/** The request body. Fields the visitor left empty are left out, never guessed. */
export function toIntake(enquiry: Enquiry): Record<string, string> {
    const body = {
        submission_id: enquiry.submissionId,
        email: enquiry.email,
        name: enquiry.name,
        organization: enquiry.organization,
        intent: enquiry.intent,
        service: enquiry.service,
        locale: enquiry.locale,
        origin_path: enquiry.originPath,
        description: enquiry.description,
        budget_text: enquiry.budget,
        currency: enquiry.currency,
        timeline: enquiry.timeline,
    };
    return Object.fromEntries(Object.entries(body).filter(([, value]) => value !== ''));
}

/**
 * received     the CRM confirmed this exact enquiry
 * conflict     the CRM already holds different content under this id
 * invalid      refused, nothing stored
 * limited      refused for now, nothing stored
 * unavailable  the CRM does not accept enquiries from this site at the moment
 * uncertain    no trustworthy answer: it may or may not have been stored
 */
export type Delivery =
    | { outcome: 'received' }
    | { outcome: 'conflict' | 'limited' | 'unavailable' | 'uncertain'; reason: string }
    | { outcome: 'invalid'; reason: string; errors: EnquiryErrors };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function isReceipt(status: number, body: unknown): boolean {
    if (status !== 200 && status !== 201) return false;
    const receipt = body as { data?: { id?: unknown }; created?: unknown } | null;
    return typeof receipt?.data?.id === 'string' && UUID.test(receipt.data.id) && typeof receipt.created === 'boolean';
}

const FIELD_NAMES: Record<string, EnquiryField> = {
    email: 'email', name: 'name', organization: 'organization', description: 'description', intent: 'intent',
    service: 'service', budget_text: 'budget', currency: 'currency', timeline: 'timeline',
};

/** The CRM names the field and a short reason; only fields a visitor can fix are kept. */
function toErrors(body: unknown): EnquiryErrors {
    const details = (body as { details?: unknown } | null)?.details;
    const errors: EnquiryErrors = {};
    if (!details || typeof details !== 'object') return errors;
    for (const [name, reason] of Object.entries(details)) {
        const field = Object.hasOwn(FIELD_NAMES, name) ? FIELD_NAMES[name] : undefined;
        if (!field) continue;
        if (reason === 'too long') errors[field] = 'too_long';
        else if (field === 'email') errors.email = 'email_invalid';
        else if (field === 'description') errors.description = 'description_short';
        else if (field === 'currency' && reason !== 'invalid') errors.currency = 'currency_required';
        else errors[field] = 'invalid';
    }
    return errors;
}

/** Throws nothing: every way this can go wrong is an outcome. */
export async function deliverEnquiry(enquiry: Enquiry, config: ReceiverConfig, send: typeof fetch = fetch): Promise<Delivery> {
    let response: Response;
    let body: unknown;
    try {
        response = await send(`${config.url}/api/v1/intake/website/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                Authorization: `Bearer ${config.token}`,
                'Idempotency-Key': `website:${enquiry.submissionId}`,
            },
            body: JSON.stringify(toIntake(enquiry)),
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(10_000),
        });
        body = await response.json().catch((error) => {
            // A body cut off by the timeout is no answer; a non-JSON body still has a status.
            if (error instanceof SyntaxError) return null;
            throw error;
        });
    } catch (error) {
        return { outcome: 'uncertain', reason: error instanceof Error ? error.name : 'unknown' };
    }

    const reason = `status ${response.status}`;
    if (isReceipt(response.status, body)) return { outcome: 'received' };
    if (response.status === 409) return { outcome: 'conflict', reason };
    if (response.status === 429) return { outcome: 'limited', reason };
    if (response.status === 413 || response.status === 422) return { outcome: 'invalid', reason, errors: toErrors(body) };
    if ([401, 403, 404, 405].includes(response.status)) return { outcome: 'unavailable', reason };
    // The CRM explains its own 503. One from something in between proves nothing.
    if (response.status === 503 && typeof (body as { error?: unknown } | null)?.error === 'string') return { outcome: 'unavailable', reason };
    return { outcome: 'uncertain', reason: response.ok ? 'no receipt' : reason };
}
