import type { Metadata } from 'next';
import { TAGLINE } from '@/lib/company';
import { BOTH_LANGUAGES, SITE_URL, contentLocale, localeAlternates } from '@/lib/locale-url';

/**
 * Canonical, hreflang and social tags for a public page. `path` is locale-free.
 * `languages` lists the languages the main content exists in. `index: false`
 * keeps a page reachable but out of search, for lists with nothing in them.
 */
export function pageMetadata({
    locale,
    path,
    title,
    description,
    languages = BOTH_LANGUAGES,
    index = true,
}: {
    locale: string;
    path: string;
    title: string;
    description: string;
    languages?: typeof BOTH_LANGUAGES;
    index?: boolean;
}): Metadata {
    const lang = contentLocale(locale, languages);
    const image = `${SITE_URL}/opengraph-image`;
    const alternates = localeAlternates(locale, path, languages);
    return {
        metadataBase: new URL(SITE_URL),
        title: { absolute: title },
        description,
        alternates,
        ...(index ? {} : { robots: { index: false, follow: true } }),
        openGraph: {
            type: 'website',
            url: alternates.canonical,
            title,
            description,
            siteName: 'ScaleJade',
            locale: lang === 'id' ? 'id_ID' : 'en_US',
            ...(languages.length > 1 ? { alternateLocale: lang === 'id' ? 'en_US' : 'id_ID' } : {}),
            // The card itself is set in English, so its description is too.
            images: [{ url: image, width: 1200, height: 630, alt: `ScaleJade. ${TAGLINE.en}` }],
        },
        twitter: { card: 'summary_large_image', title, description, images: [image] },
    };
}

/** Path of a list page for metadata: '?page=2' only when that page exists. */
export function listPath(path: string, page: string | undefined, totalPages: number): string {
    const n = Number(page);
    return Number.isInteger(n) && n > 1 && n <= totalPages ? `${path}?page=${n}` : path;
}
