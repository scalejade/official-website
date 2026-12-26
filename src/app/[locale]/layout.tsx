import { DM_Sans } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import { notFound } from 'next/navigation';
import { Navigation } from '@/components/Navigation';
import { Footer } from '@/components/Footer';
import '@/app/globals.css';
import { Metadata, Viewport } from 'next';

import { CORE_SECTORS, SECTOR_NAMES_EN } from '@/data/sectors';
import { getServices } from '@/data/services';
import { CONTACT_EMAIL, DESCRIPTION, LEGAL_ENTITY, LINKEDIN_URL, OFFICES, TAGLINE } from '@/lib/company';
import { SITE_URL as BASE, localizedUrl, toLocale } from '@/lib/locale-url';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
});

const locales = ['en', 'id'];

// Namespaces used by "use client" components (Navigation).
// Add to this list when a client component starts calling useTranslations.
const CLIENT_NAMESPACES = ['Nav'] as const;

const DEFAULT_TITLE = 'Enterprise Systems, AI & API Integration | ScaleJade';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0f1a13' },
  ],
  width: 'device-width',
  initialScale: 1,
};

export const metadata: Metadata = {
  metadataBase: new URL(BASE),
  title: {
    default: DEFAULT_TITLE,
    template: '%s | ScaleJade',
  },
  description: DESCRIPTION.en,
  authors: [{ name: 'ScaleJade', url: BASE }],
  creator: 'ScaleJade',
  publisher: 'ScaleJade',
  formatDetection: { email: false, address: false, telephone: false },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: BASE,
    siteName: 'ScaleJade',
    title: DEFAULT_TITLE,
    description: DESCRIPTION.en,
    images: [
      {
        url: `${BASE}/opengraph-image`,
        width: 1200,
        height: 630,
        alt: `ScaleJade. ${TAGLINE.en}`,
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: DEFAULT_TITLE,
    description: DESCRIPTION.en,
    images: [`${BASE}/opengraph-image`],
  },
  // Canonical + hreflang are set per-page via generateMetadata (localeAlternates),
  // so each route is self-referential. No static fallback here — inheriting a
  // homepage canonical on a sub-page that forgot its own would be an SEO bug.
  category: 'Technology',
  classification: 'Engineering Services',
  referrer: 'origin-when-cross-origin',
};

export default async function RootLayout({
  children,
  params
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>; // Typed as a Promise for Next.js 15
}) {
  const { locale } = await params;

  if (!locales.includes(locale)) notFound();
  const lang = toLocale(locale);

  // Only the namespaces client components read. Server components get their
  // messages from the request config, so shipping the whole catalogue would
  // only put every string — drafts included — into each page's source.
  const allMessages = await getMessages();
  const messages = Object.fromEntries(
    CLIENT_NAMESPACES.map((ns) => [ns, allMessages[ns]])
  );

  return (
    <html lang={locale} className={`${dmSans.variable} antialiased scroll-smooth`}>
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@graph': [
                // The one Organization declaration. Other pages refer to its @id.
                {
                  '@type': 'Organization',
                  '@id': `${BASE}/#organization`,
                  name: 'ScaleJade',
                  legalName: LEGAL_ENTITY,
                  url: BASE,
                  logo: `${BASE}/scalejade-green-withtext.svg`,
                  description: DESCRIPTION[lang],
                  slogan: TAGLINE[lang],
                  // Two places of one organization. `address` is left out: it reads
                  // as the registered address, which these are not claimed to be.
                  location: OFFICES.map((office) => ({
                    '@type': 'Place',
                    name: `ScaleJade ${office.city[lang]}`,
                    address: { '@type': 'PostalAddress', ...office.postal },
                  })),
                  knowsAbout: [
                    'Enterprise systems',
                    'Applied AI for document review',
                    'Systems integration',
                    'Data reconciliation',
                    'Workflow automation',
                    ...CORE_SECTORS.map((sector) => SECTOR_NAMES_EN[sector.slug]),
                  ],
                  hasOfferCatalog: {
                    '@type': 'OfferCatalog',
                    name: lang === 'id' ? 'Layanan ScaleJade' : 'ScaleJade services',
                    itemListElement: getServices(lang).map((service) => ({
                      '@type': 'Offer',
                      itemOffered: {
                        '@type': 'Service',
                        name: service.name,
                        description: service.summary,
                        url: localizedUrl(lang, service.href),
                      },
                    })),
                  },
                  sameAs: [LINKEDIN_URL],
                  contactPoint: {
                    '@type': 'ContactPoint',
                    contactType: 'sales',
                    email: CONTACT_EMAIL,
                    availableLanguage: ['English', 'Indonesian'],
                    url: localizedUrl(lang, '/contact'),
                  },
                },
                {
                  '@type': 'WebSite',
                  '@id': `${BASE}/#website`,
                  url: BASE,
                  name: 'ScaleJade',
                  publisher: { '@id': `${BASE}/#organization` },
                  inLanguage: ['en', 'id'],
                },
              ],
            }),
          }}
        />
      </head>
      <body className="flex flex-col min-h-screen bg-canvas text-slate-900 font-sans">
        <NextIntlClientProvider locale={locale} messages={messages}>
          
          <Navigation locale={locale} />
          
          <main id="main" className="flex-grow flex flex-col">
            {children}
          </main>
          
          <Footer locale={locale} />
          
        </NextIntlClientProvider>
      </body>
    </html>
  );
}