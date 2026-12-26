// The industry taxonomy: /sectors, /sectors/[slug], the sitemap and llms.txt.
//
// Three industries own a page each. Lists of named regulations used to live
// here, marked as unverified drafts; they were removed instead of published.
// Before naming a regulation on the site, confirm which project was built
// against it and which version of the text applied.
import clientData from '@/data/clients.json';

export const CORE_SECTOR_SLUGS = [
    'financial-institutions',
    'public-sector',
    'education-research',
] as const;

export type SectorSlug = (typeof CORE_SECTOR_SLUGS)[number];

export type CoreSector = {
    slug: SectorSlug;
    /** Key under the `Sectors` message namespace (localised display name). */
    messageKey: 'finance' | 'public' | 'education';
    /** ids from clients.json, filtered to this sector. */
    clientIds: string[];
    /** slugs from the papers table. */
    paperSlugs: string[];
};

export const CORE_SECTORS: CoreSector[] = [
    {
        slug: 'financial-institutions',
        messageKey: 'finance',
        clientIds: ['bank-indonesia', 'bni', 'finnova'],
        paperSlugs: ['ledgerproof', 'driftguard'],
    },
    {
        slug: 'public-sector',
        messageKey: 'public',
        clientIds: [],
        paperSlugs: [],
    },
    {
        slug: 'education-research',
        messageKey: 'education',
        clientIds: ['sbmitb', 'smu'],
        paperSlugs: ['tutorbench'],
    },
];

export function getCoreSector(slug: string): CoreSector | undefined {
    return CORE_SECTORS.find((s) => s.slug === slug);
}

/**
 * Clients of this industry whose name and logo they have agreed to let us
 * publish. `cleared` in clients.json starts false and is set per client, once
 * permission is in writing.
 */
export function clearedClients(sector: CoreSector) {
    return clientData.filter((client) => client.cleared && sector.clientIds.includes(client.id));
}

/** English names, for surfaces outside the message catalogs (llms.txt, JSON-LD). */
export const SECTOR_NAMES_EN: Record<SectorSlug, string> = {
    'financial-institutions': 'Financial services',
    'public-sector': 'Public sector',
    'education-research': 'Education & research',
};
