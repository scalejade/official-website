// What happens to one submission of the form, without any framework code.
//
// The rule that shapes this file: an attempt with an unknown result is settled
// before anything else is sent. The original is replayed first; its receipt says
// nothing about later edits, and a new id is used only for a new enquiry that
// the visitor chooses to send.
import { randomUUID } from 'node:crypto';

import { deliverEnquiry, toIntake, type ReceiverConfig } from './receiver.ts';
import { isSubmissionId, validateEnquiry, type Enquiry, type EnquiryErrors, type EnquiryValues } from './validate.ts';

export type EnquiryState = {
    /**
     * earlier: a previous version was received, the changes were not sent, and
     * the form is ready to send them as a new enquiry.
     */
    status: 'idle' | 'invalid' | 'failed' | 'unavailable' | 'uncertain' | 'limited' | 'earlier' | 'success';
    errors: EnquiryErrors;
    values?: EnquiryValues;
    /** The id the form should use next. */
    submissionId?: string;
    /** The first attempt whose result is unknown, exactly as it was sent. */
    unsettled?: Record<string, string>;
};

type Dependencies = {
    config: ReceiverConfig | null;
    /** False when this visitor has sent too many. */
    allow: () => boolean;
    /** Receives a status or an error name, never contents. */
    log?: (reason: string) => void;
    send?: typeof fetch;
};

/** The state comes back from the browser, so it is checked like any other input. */
function readUnsettled(previous: unknown, submissionId: string): Enquiry | null {
    const value = (previous as EnquiryState | null)?.unsettled;
    if (!value || typeof value !== 'object') return null;
    const result = validateEnquiry(value);
    return result.ok && result.enquiry.submissionId === submissionId ? result.enquiry : null;
}

const sameContent = (a: Enquiry, b: Enquiry) => JSON.stringify(toIntake(a)) === JSON.stringify(toIntake(b));

export async function submitEnquiry(
    previous: unknown,
    input: Record<string, unknown>,
    { config, allow, log = () => {}, send }: Dependencies
): Promise<EnquiryState> {
    // `website` is hidden from people. Whatever fills it in is told it failed.
    const id = input.submissionId;
    if (input.website || !isSubmissionId(id)) {
        const { values } = validateEnquiry(input);
        return { status: 'failed', errors: {}, values };
    }

    let unsettled = readUnsettled(previous, id);
    const result = validateEnquiry(input);
    const stay = (status: EnquiryState['status'], errors: EnquiryErrors = {}): EnquiryState => ({
        status,
        errors,
        values: result.values,
        submissionId: id,
        ...(unsettled && { unsettled: unsettled as Record<string, string> }),
    });
    const earlier = (): EnquiryState => ({ status: 'earlier', errors: {}, values: result.values, submissionId: randomUUID() });

    if (!result.ok) return stay('invalid', result.errors);
    if (!allow()) return stay('limited');
    if (!config) return stay('unavailable');

    const deliver = async (enquiry: Enquiry) => {
        const delivery = await deliverEnquiry(enquiry, config, send);
        if (delivery.outcome !== 'received') log(delivery.reason);
        return delivery;
    };

    if (unsettled && !sameContent(unsettled, result.enquiry)) {
        const original = await deliver(unsettled);
        if (original.outcome === 'received' || original.outcome === 'conflict') return earlier();
        if (original.outcome !== 'invalid') return stay(original.outcome);
        unsettled = null; // Refused, so it was never stored. The edited version can go.
    }

    const delivery = await deliver(result.enquiry);
    switch (delivery.outcome) {
        case 'received':
            return { status: 'success', errors: {} };
        case 'conflict':
            return earlier();
        case 'uncertain':
            unsettled = result.enquiry;
            return stay('uncertain');
        case 'invalid':
            unsettled = null;
            return Object.keys(delivery.errors).length > 0 ? stay('invalid', delivery.errors) : stay('failed');
        default:
            return stay(delivery.outcome);
    }
}
