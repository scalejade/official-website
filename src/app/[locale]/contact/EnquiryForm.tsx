'use client';

import { useActionState, useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from 'react';

import { CONTACT_EMAIL } from '@/lib/company';
import { contactQuery } from '@/lib/contact-link';
import type { EnquiryState } from '@/lib/enquiry/submit';
import { CURRENCIES, INTENTS, LIMITS, type EnquiryField, type ErrorCode, type Intent, type ServiceKey } from '@/lib/enquiry/validate';
import { sendEnquiry } from './actions';

export type FormLabels = Record<
    | 'title' | 'required' | 'optional' | 'intent' | 'intent_project' | 'intent_partner' | 'service' | 'service_none' | 'email' | 'email_hint'
    | 'name' | 'organization' | 'description' | 'description_hint' | 'budget' | 'budget_hint' | 'currency'
    | 'currency_none' | 'timeline' | 'timeline_hint' | 'submit' | 'pending' | 'invalid_title' | 'failed_title'
    | 'failed_body' | 'unavailable_title' | 'unavailable_body' | 'uncertain_title' | 'uncertain_body'
    | 'earlier_title' | 'earlier_body' | 'submit_new' | 'limited_title' | 'limited_body' | 'success_title' | 'success_body' | 'another',
    string
> & { errors: Record<ErrorCode, string> };

const INITIAL: EnquiryState = { status: 'idle', errors: {} };
const CONTROL =
    'mt-2 w-full rounded-[3px] border bg-white px-4 py-3 text-ink-950 focus:outline-2 focus:outline-offset-1 focus:outline-scalejade-600';

export function EnquiryForm({
    labels,
    intent,
    service,
    services,
    locale,
    originPath,
    submissionId,
    privacy,
    contactPath,
}: {
    labels: FormLabels;
    intent: Intent;
    service: ServiceKey | '';
    services: { key: ServiceKey; name: string }[];
    locale: 'en' | 'id';
    /** The page that led here, or ''. */
    originPath: string;
    /** Created with the page, so every retry of this form is the same enquiry. */
    submissionId: string;
    privacy: ReactNode;
    contactPath: string;
}) {
    // Without JavaScript the browser posts the form and the server renders the
    // answer (`posted`). With it, the answer is kept here, so a lost connection
    // is one more answer to show and not a crash that takes the text with it.
    const [posted, action] = useActionState(sendEnquiry, INITIAL);
    const [answer, setAnswer] = useState<EnquiryState | null>(null);
    const [pending, startTransition] = useTransition();
    const state = answer ?? posted;
    // The page may render again with a new id. This form keeps its first one.
    const [firstId] = useState(submissionId);
    const currentId = state.submissionId ?? firstId;
    const formRef = useRef<HTMLFormElement>(null);
    const noticeRef = useRef<HTMLDivElement>(null);

    // Move focus to what needs attention: the first wrong field, or the notice.
    useEffect(() => {
        if (state.status === 'idle') return;
        const invalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
        (invalid ?? noticeRef.current)?.focus();
    }, [state]);

    // Submitting by hand also keeps React from resetting the fields afterwards.
    const onSubmit = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (pending) return;
        const data = new FormData(event.currentTarget);
        startTransition(async () => {
            let next: EnquiryState;
            try {
                next = await sendEnquiry(state, data);
            } catch {
                // Offline, or the answer never came back. The server settles this
                // attempt before it accepts any edits.
                const sent = Object.fromEntries([...data].map(([name, value]) => [name, String(value)]));
                next = { status: 'uncertain', errors: {}, submissionId: currentId, unsettled: state.unsettled ?? sent };
            }
            startTransition(() => setAnswer(next));
        });
    };

    // Keep the address in step, so switching language keeps these choices.
    const onContextChange = () => {
        const data = new FormData(formRef.current!);
        const query = contactQuery({ intent: String(data.get('intent')), service: String(data.get('service')), from: originPath });
        window.history.replaceState(null, '', `${window.location.pathname}${query}`);
    };

    const withEmail = (text: string) => {
        const [before, after] = text.split('{email}');
        return (
            <>
                {before}
                <a href={`mailto:${CONTACT_EMAIL}`} className="font-medium underline underline-offset-4">{CONTACT_EMAIL}</a>
                {after}
            </>
        );
    };

    if (state.status === 'success') {
        return (
            <div ref={noticeRef} tabIndex={-1} role="status" className="rounded-lg bg-record-approved p-8 focus:outline-none md:p-10">
                <h2 className="text-2xl font-semibold tracking-tight">{labels.success_title}</h2>
                <p className="mt-3 leading-relaxed text-ink-700">{withEmail(labels.success_body)}</p>
                {/* A full page load, so the next enquiry gets its own id. */}
                <a href={contactPath} className="mt-6 inline-block font-medium text-scalejade-800 underline underline-offset-4">{labels.another}</a>
            </div>
        );
    }

    const values = state.values;
    const field = (name: EnquiryField, hint?: string) => {
        const error = state.errors[name];
        const describedBy = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');
        return {
            id: name,
            name,
            'aria-invalid': error ? true : undefined,
            'aria-describedby': describedBy || undefined,
            className: `${CONTROL} ${error ? 'border-red-700' : 'border-ink-950/40'}`,
        } as const;
    };
    const label = (name: EnquiryField, text: string, optional = true) => (
        <label htmlFor={name} className="font-medium">
            {text} {optional && <span className="font-normal text-ink-500">({labels.optional})</span>}
        </label>
    );
    const hint = (name: EnquiryField, text: string) => (
        <p id={`${name}-hint`} className="mt-1 text-sm leading-relaxed text-ink-700">{text}</p>
    );
    const error = (name: EnquiryField) => {
        const code = state.errors[name];
        return code ? <p id={`${name}-error`} className="mt-1.5 text-sm font-medium text-red-700">{labels.errors[code]}</p> : null;
    };

    const notice = {
        invalid: { title: labels.invalid_title, body: null },
        failed: { title: labels.failed_title, body: labels.failed_body },
        unavailable: { title: labels.unavailable_title, body: labels.unavailable_body },
        uncertain: { title: labels.uncertain_title, body: labels.uncertain_body },
        earlier: { title: labels.earlier_title, body: labels.earlier_body },
        limited: { title: labels.limited_title, body: labels.limited_body },
        idle: null,
    }[state.status];

    return (
        <form ref={formRef} action={action} onSubmit={onSubmit} noValidate aria-labelledby="enquiry-heading" className="space-y-6">
            <h2 id="enquiry-heading" className="text-2xl font-semibold tracking-tight">{labels.title}</h2>

            <div ref={noticeRef} tabIndex={-1} role="alert" className="focus:outline-none">
                {notice && (
                    <div className="rounded-[3px] border-l-4 border-red-700 bg-red-50 px-5 py-4">
                        <p className="font-semibold">{notice.title}</p>
                        {notice.body && <p className="mt-1 leading-relaxed text-ink-700">{withEmail(notice.body)}</p>}
                    </div>
                )}
            </div>

            <input type="hidden" name="submissionId" value={currentId} />
            <input type="hidden" name="locale" value={locale} />
            <input type="hidden" name="originPath" value={originPath} />
            <div className="absolute -left-[9999px]" aria-hidden="true">
                <label htmlFor="website">Website</label>
                <input id="website" name="website" type="text" tabIndex={-1} autoComplete="off" />
            </div>

            <div>
                {label('intent', labels.intent, false)}
                <select {...field('intent')} defaultValue={values?.intent || intent} onChange={onContextChange}>
                    {INTENTS.map((option) => <option key={option} value={option}>{labels[`intent_${option}`]}</option>)}
                </select>
                {error('intent')}
            </div>

            <div>
                {label('service', labels.service)}
                <select {...field('service')} defaultValue={values?.service ?? service} onChange={onContextChange}>
                    <option value="">{labels.service_none}</option>
                    {services.map(({ key, name }) => <option key={key} value={key}>{name}</option>)}
                </select>
                {error('service')}
            </div>

            <div>
                {label('email', labels.email, false)} <span className="text-sm text-ink-500">({labels.required})</span>
                {hint('email', labels.email_hint)}
                <input {...field('email', labels.email_hint)} type="email" autoComplete="email" required maxLength={LIMITS.email} defaultValue={values?.email} />
                {error('email')}
            </div>

            <div>
                {label('description', labels.description, false)} <span className="text-sm text-ink-500">({labels.required})</span>
                {hint('description', labels.description_hint)}
                <textarea {...field('description', labels.description_hint)} rows={6} required maxLength={LIMITS.description} defaultValue={values?.description} />
                {error('description')}
            </div>

            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
                <div>
                    {label('name', labels.name)}
                    <input {...field('name')} type="text" autoComplete="name" maxLength={LIMITS.name} defaultValue={values?.name} />
                    {error('name')}
                </div>
                <div>
                    {label('organization', labels.organization)}
                    <input {...field('organization')} type="text" autoComplete="organization" maxLength={LIMITS.organization} defaultValue={values?.organization} />
                    {error('organization')}
                </div>
            </div>

            <div>
                <div className="grid grid-cols-[minmax(0,1fr)_8.5rem] gap-4">
                    <div>
                        {label('budget', labels.budget)}
                        <input {...field('budget', labels.budget_hint)} type="text" inputMode="decimal" maxLength={LIMITS.budget} defaultValue={values?.budget} />
                    </div>
                    <div>
                        {label('currency', labels.currency, false)}
                        <select {...field('currency')} defaultValue={values?.currency ?? ''}>
                            <option value="">{labels.currency_none}</option>
                            {CURRENCIES.map((code) => <option key={code} value={code}>{code}</option>)}
                        </select>
                    </div>
                </div>
                {hint('budget', labels.budget_hint)}
                {error('budget')}
                {error('currency')}
            </div>

            <div>
                {label('timeline', labels.timeline)}
                {hint('timeline', labels.timeline_hint)}
                <input {...field('timeline', labels.timeline_hint)} type="text" maxLength={LIMITS.timeline} defaultValue={values?.timeline} />
                {error('timeline')}
            </div>

            <button
                type="submit"
                aria-disabled={pending}
                className="w-full rounded-[3px] bg-jade-deep px-6 py-4 font-medium text-white transition-colors hover:bg-ink-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scalejade-600 aria-disabled:cursor-wait aria-disabled:opacity-70 sm:w-auto sm:min-w-56"
            >
                {pending ? labels.pending : state.status === 'earlier' ? labels.submit_new : labels.submit}
            </button>
            <p className="text-sm leading-relaxed text-ink-700">{privacy}</p>
        </form>
    );
}
