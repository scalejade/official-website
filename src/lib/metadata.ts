import type { Metadata } from 'next';
import { TAGLINE } from '@/lib/company';
import { SITE_URL, localeAlternates, localizedUrl, toLocale } from '@/lib/locale-url';

/** Canonical, hreflang and social tags for a public page. `path` is locale-free. */
export function pageMetadata({
    locale,
    path,
    title,
    description,
}: {
    locale: string;
    path: string;
    title: string;
    description: string;
}): Metadata {
    const lang = toLocale(locale);
    const image = `${SITE_URL}/opengraph-image`;
    return {
        metadataBase: new URL(SITE_URL),
        title: { absolute: title },
        description,
        alternates: localeAlternates(locale, path),
        openGraph: {
            type: 'website',
            url: localizedUrl(locale, path),
            title,
            description,
            siteName: 'ScaleJade',
            locale: lang === 'id' ? 'id_ID' : 'en_US',
            alternateLocale: lang === 'id' ? 'en_US' : 'id_ID',
            // The card itself is set in English, so its description is too.
            images: [{ url: image, width: 1200, height: 630, alt: `ScaleJade. ${TAGLINE.en}` }],
        },
        twitter: { card: 'summary_large_image', title, description, images: [image] },
    };
}
