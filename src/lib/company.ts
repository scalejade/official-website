import type { Locale } from '@/lib/locale-url';

// Company identity, in one place so the site never shows a second name.
//
// The legal entity and the offices are separate facts. ScaleJade operates from
// two offices, both confirmed by the founder; the one legal entity is
// Indonesian. A Singapore company is still being incorporated: name one here,
// in the legal pages and in the Organization JSON-LD only once it is registered.
export const LEGAL_ENTITY = 'PT Skala Kecerdasan Nusantara';

export type Office = {
    id: 'jakarta' | 'singapore';
    city: Record<Locale, string>;
    /** Heading above the address. */
    name: Record<Locale, string>;
    /** The address as the founder supplied it. Never translated or shortened. */
    lines: string[];
    /** The same address as schema.org PostalAddress fields. */
    postal: {
        streetAddress: string;
        addressLocality: string;
        addressRegion?: string;
        /** Text, because Singapore codes start with a zero. */
        postalCode?: string;
        addressCountry: string;
    };
};

// Operating locations. Neither is described as the main or the registered
// office. No Jakarta postal code or Singapore unit was supplied, so none is shown.
export const OFFICES: Office[] = [
    {
        id: 'jakarta',
        city: { en: 'Jakarta', id: 'Jakarta' },
        name: { en: 'Jakarta, Indonesia', id: 'Jakarta, Indonesia' },
        lines: ['Thamrin City Building, Lantai 7 – OS No. 19', 'Jalan Thamrin Boulevard', 'Jakarta Pusat, Jakarta, Indonesia'],
        postal: {
            streetAddress: 'Thamrin City Building, Lantai 7 – OS No. 19, Jalan Thamrin Boulevard',
            addressLocality: 'Jakarta Pusat',
            addressRegion: 'Jakarta',
            addressCountry: 'ID',
        },
    },
    {
        id: 'singapore',
        city: { en: 'Singapore', id: 'Singapura' },
        name: { en: 'Singapore', id: 'Singapura' },
        lines: ['Republic Plaza', '9 Raffles Place', 'Singapore 048619'],
        postal: {
            streetAddress: 'Republic Plaza, 9 Raffles Place',
            addressLocality: 'Singapore',
            postalCode: '048619',
            addressCountry: 'SG',
        },
    },
];

/** 'Jakarta & Singapore' */
export const officeCities = (locale: Locale) => OFFICES.map((office) => office.city[locale]).join(' & ');

/** Anchor of the office section on /contact. */
export const OFFICES_ANCHOR = 'offices';

/** Founders with an engineering background, confirmed by the founder. */
export const FOUNDING_ENGINEERS = 3;

export const CONTACT_EMAIL = 'teams@scalejade.com';

export const SCHEDULING_URL = 'https://calendly.com/connect-scalejade/30min';

export const LINKEDIN_URL = 'https://www.linkedin.com/company/scalejade';

/** The promise used on the website and LinkedIn. Keep the two identical. */
export const TAGLINE = {
    en: 'Engineering the systems behind critical business operations.',
    id: 'Merancang dan membangun sistem untuk proses bisnis yang paling menentukan.',
} as const;

/** Who we are and what we do, for metadata, structured data and llms.txt. */
export const DESCRIPTION = {
    en: 'ScaleJade is an independent engineering firm operating from Jakarta and Singapore. We build enterprise systems, apply AI to document review and connect data across platforms.',
    id: 'ScaleJade adalah firma rekayasa teknologi independen yang beroperasi dari Jakarta dan Singapura. Kami membangun sistem perusahaan, menerapkan AI untuk menelaah dokumen, dan menghubungkan data antarplatform.',
} as const;
