// Enquiry fields: names, limits and checks. No framework imports, so the form,
// the server action and the tests share exactly the same rules.

export const INTENTS = ['project', 'partner'] as const;
export type Intent = (typeof INTENTS)[number];

/** The CRM's keys for the primary services. Labels and URLs live in src/data/services.ts. */
export const SERVICE_KEYS = ['enterprise_systems', 'applied_ai', 'data_integration', 'engineering_partnerships'] as const;
export type ServiceKey = (typeof SERVICE_KEYS)[number];

export const CURRENCIES = ['IDR', 'USD', 'SGD', 'MYR', 'AUD', 'EUR'] as const;

export const LIMITS = {
    email: 254,
    name: 120,
    organization: 160,
    description: 4000,
    budget: 60,
    timeline: 160,
} as const;
const MIN_DESCRIPTION = 20;

export type EnquiryField = keyof typeof LIMITS | 'intent' | 'service' | 'currency';
export type ErrorCode =
    | 'email_required'
    | 'email_invalid'
    | 'description_required'
    | 'description_short'
    | 'too_long'
    | 'currency_required'
    | 'invalid';

export type EnquiryValues = Record<EnquiryField, string>;
export type Enquiry = Omit<EnquiryValues, 'intent'> & {
    intent: Intent;
    submissionId: string;
    /** Language of the page. It says nothing about the visitor's country. */
    locale: 'en' | 'id';
    /** The page that led here, or '' when unknown. */
    originPath: string;
};
export type EnquiryErrors = Partial<Record<EnquiryField, ErrorCode>>;

const FIELDS: EnquiryField[] = ['intent', 'service', 'email', 'name', 'organization', 'description', 'budget', 'currency', 'timeline'];
const EMAIL = /^[^\s@<>"(),;:]+@[^\s@<>"(),;:]+\.[^\s@<>"(),;:.]{2,}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** A page of this site without its language prefix, query or fragment. The CRM checks the same shape. */
const ORIGIN = /^\/(?:(?:about|blog|contact|insights|partners|portfolio|research|sectors|services)(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?)?$/;
const MAX_ORIGIN = 120;

/** Control characters out; line breaks survive only where text can be long. */
function clean(value: unknown, multiline: boolean): string {
    if (typeof value !== 'string') return '';
    const text = value.replace(/\r\n?/g, '\n').replace(/[\u0000-\u0009\u000b-\u001f\u007f]/g, ' ');
    return (multiline ? text : text.replace(/\n/g, ' ')).trim();
}

export function parseIntent(value: unknown): Intent {
    return value === 'partner' ? 'partner' : 'project';
}

export function isServiceKey(value: unknown): value is ServiceKey {
    return (SERVICE_KEYS as readonly unknown[]).includes(value);
}

export function isOriginPath(value: unknown): value is string {
    return typeof value === 'string' && value.length <= MAX_ORIGIN && ORIGIN.test(value);
}

export function isSubmissionId(value: unknown): value is string {
    return typeof value === 'string' && UUID.test(value);
}

export function validateEnquiry(
    input: Record<string, unknown>
): { ok: true; enquiry: Enquiry; values: EnquiryValues } | { ok: false; errors: EnquiryErrors; values: EnquiryValues } {
    const values = Object.fromEntries(
        FIELDS.map((field) => [field, clean(input[field], field === 'description')])
    ) as EnquiryValues;
    const errors: EnquiryErrors = {};

    if (!(INTENTS as readonly string[]).includes(values.intent)) errors.intent = 'invalid';

    if (values.service && !isServiceKey(values.service)) errors.service = 'invalid';

    if (!values.email) errors.email = 'email_required';
    else if (!EMAIL.test(values.email)) errors.email = 'email_invalid';

    if (!values.description) errors.description = 'description_required';
    else if (values.description.length < MIN_DESCRIPTION) errors.description = 'description_short';

    // An unknown budget is fine. An amount without a currency is not: guessing
    // it from the visitor's country would record a number they never gave.
    if (values.currency && !(CURRENCIES as readonly string[]).includes(values.currency)) errors.currency = 'invalid';
    else if (values.budget && !values.currency) errors.currency = 'currency_required';

    for (const [field, limit] of Object.entries(LIMITS) as [keyof typeof LIMITS, number][]) {
        if (values[field].length > limit) errors[field] = 'too_long';
    }

    if (Object.keys(errors).length > 0) return { ok: false, errors, values };
    return {
        ok: true,
        values,
        enquiry: {
            ...values,
            intent: values.intent as Intent,
            submissionId: String(input.submissionId),
            // Context the visitor did not type, so a wrong value is dropped, not reported.
            locale: input.locale === 'id' ? 'id' : 'en',
            originPath: isOriginPath(input.originPath) ? input.originPath : '',
        },
    };
}
