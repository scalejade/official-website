// Builds absolute URLs that respect next-intl's `as-needed` locale prefix:
// the default locale (en) is served without a prefix (/blog), other locales
// are prefixed (/id/blog). Keep canonical + hreflang consistent with routing.

export const SITE_URL = 'https://www.scalejade.com';

export type Locale = 'en' | 'id';

export const DEFAULT_LOCALE: Locale = 'en';

/** Narrows a route param to a supported locale; anything else reads as English. */
export function toLocale(locale: string): Locale {
    return locale === 'id' ? 'id' : 'en';
}

/** Internal link for a locale-free path: '/services' -> '/id/services'. */
export function localePath(locale: string, path = '/'): string {
    if (locale === DEFAULT_LOCALE) return path || '/';
    return path === '/' || path === '' ? `/${locale}` : `/${locale}${path}`;
}

/** `path` must start with '/' (or be '' for the home page). */
export function localizedUrl(locale: string, path = ''): string {
    const prefix = locale === DEFAULT_LOCALE ? '' : `/${locale}`;
    return `${SITE_URL}${prefix}${path}`;
}

/** Pages whose text exists in both languages, and pages written in English only. */
export const BOTH_LANGUAGES: readonly Locale[] = ['en', 'id'];
export const ENGLISH_ONLY: readonly Locale[] = ['en'];

/** The language a page's content is really in when it is opened under `locale`. */
export function contentLocale(locale: string, languages = BOTH_LANGUAGES): Locale {
    const lang = toLocale(locale);
    return languages.includes(lang) ? lang : DEFAULT_LOCALE;
}

/** hreflang entries: only languages the content exists in. */
export function languageUrls(path = '', languages = BOTH_LANGUAGES): Record<string, string> {
    return Object.fromEntries([...languages.map((lang) => [lang, localizedUrl(lang, path)]), ['x-default', localizedUrl(DEFAULT_LOCALE, path)]]);
}

/**
 * Canonical + hreflang alternates for a path, per Metadata.alternates. Opened
 * in a language it was not written in, a page points to the English original.
 */
export function localeAlternates(locale: string, path = '', languages = BOTH_LANGUAGES) {
    return { canonical: localizedUrl(contentLocale(locale, languages), path), languages: languageUrls(path, languages) };
}

/** Internal link to content, straight to the original when it is not translated. */
export function contentPath(locale: string, path: string, languages = BOTH_LANGUAGES): string {
    return localePath(contentLocale(locale, languages), path);
}
