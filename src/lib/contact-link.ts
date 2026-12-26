// Links to /contact that carry where the visitor came from and what they were
// reading. Only known values go into the address, never anything typed.
import { isOriginPath, isServiceKey, type ServiceKey } from './enquiry/validate.ts';
import { localePath } from './locale-url.ts';

type Context = { intent?: string | null; service?: string | null; from?: string | null };

/** '?intent=partner&service=…&from=/partners', or '' when there is nothing to carry. */
export function contactQuery({ intent, service, from }: Context): string {
    const parts: string[] = [];
    // Project is what the form assumes when no intent is given.
    if (intent === 'partner') parts.push('intent=partner');
    if (isServiceKey(service)) parts.push(`service=${service}`);
    if (isOriginPath(from)) parts.push(`from=${from}`);
    return parts.length > 0 ? `?${parts.join('&')}` : '';
}

/** `from` is the locale-free path of the page that holds the link. */
export function contactHref(locale: string, context: { intent?: 'partner'; service?: ServiceKey; from: string }): string {
    return localePath(locale, `/contact${contactQuery(context)}`);
}
