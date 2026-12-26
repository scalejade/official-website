import type { MetadataRoute } from 'next';
import { SITE_URL } from '@/lib/locale-url';

// One rule for every crawler, search and AI alike. /_next/ stays open: it holds
// the CSS, JavaScript and images a crawler needs to render a page. The admin is
// protected by login and a noindex header (next.config.ts); it is not listed
// here, because this file is public and hides nothing.
export default function robots(): MetadataRoute.Robots {
    return {
        rules: [{ userAgent: '*', allow: '/', disallow: ['/api/'] }],
        sitemap: `${SITE_URL}/sitemap.xml`,
        host: SITE_URL,
    };
}
