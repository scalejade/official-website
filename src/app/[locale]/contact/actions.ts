'use server';

import { headers } from 'next/headers';

import { serverEnv } from '@/lib/env';
import { createRateLimit } from '@/lib/enquiry/rate-limit';
import { readReceiverConfig } from '@/lib/enquiry/receiver';
import { submitEnquiry, type EnquiryState } from '@/lib/enquiry/submit';

const allow = createRateLimit({ max: 8, windowMs: 10 * 60 * 1000 });

export async function sendEnquiry(previous: EnquiryState, form: FormData): Promise<EnquiryState> {
    const requestHeaders = await headers();
    const address = requestHeaders.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
    return submitEnquiry(previous, Object.fromEntries(form), {
        config: readReceiverConfig(serverEnv),
        allow: () => allow(address),
        log: (reason) => console.error(`Enquiry delivery failed: ${reason}`),
    });
}
