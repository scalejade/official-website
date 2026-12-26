// Decides whether a project may appear in public, and in which languages.
//
// "Published" only says that someone finished editing. A project is public when
// it is published AND its review is recorded:
//   - attribution = 'corporate'  ScaleJade delivered it under its own agreement.
//     Work done in an earlier job or as independent research is not a ScaleJade
//     project, and removing the client's name does not make it one;
//   - evidence_cleared           scope, results, images and permission were checked.
// The client is named only when, in addition, client_cleared is set and the
// project is not confidential. Missing columns and unknown values count as "no".

import type { Project } from './projects';

export const ATTRIBUTIONS = ['unreviewed', 'corporate', 'individual', 'research'] as const;
export type Attribution = (typeof ATTRIBUTIONS)[number];

/** The Indonesian text of a project. Same shape as the fields it replaces. */
export type ProjectTranslation = Partial<
    Pick<Project, 'title' | 'summary' | 'clientClassification' | 'challenge' | 'role' | 'team' | 'duration' | 'built' | 'constraints' | 'highlights' | 'outcomes'>
> & { quote?: { text: string; role: string } };

const TEXT = ['title', 'summary', 'clientClassification', 'challenge', 'role', 'team', 'duration'] as const;
const LISTS = ['built', 'constraints', 'highlights', 'outcomes'] as const;

export const hidesClient = (project: Project) => project.isConfidential || !project.clientCleared;

/** 'Bank Example (BEX)' is looked for as 'Bank Example' and as 'BEX'. */
function hiddenNames(project: Project): string[] {
    const names = [project.clientName, project.quote?.name];
    return names.flatMap((name) => name?.split(/[()]/) ?? []).map((name) => name.trim()).filter((name) => name.length > 1);
}

function mentions(text: string, name: string): boolean {
    const plain = (s: string) => s.replace(/[-_\s]+/g, ' ');
    const escaped = plain(name).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'iu').test(plain(text));
}

/** Everything a visitor could read, apart from the fields that are removed anyway. */
function visibleText(project: Project): string {
    const { slug, title, summary, clientClassification, challenge, role, team, duration, built, constraints, highlights, outcomes, techStack, quote, translations } = project;
    const images = project.images.filter((image) => !image.isConfidential).map(({ url, alt, caption }) => [url, alt, caption]);
    const shown = [slug, title, summary, clientClassification, challenge, role, team, duration, built, constraints, highlights, outcomes, techStack, quote?.text, quote?.role, translations, images];
    return JSON.stringify(shown);
}

/** Why a project is kept off the site. Shown in the admin; empty means it may be public. */
export function publicationIssues(project: Project): string[] {
    const issues: string[] = [];
    if (project.attribution === 'unreviewed') issues.push('Record who delivered this work.');
    else if (project.attribution !== 'corporate') issues.push('Not delivered by ScaleJade, so it is not shown as company work.');
    if (!project.evidenceCleared) issues.push('Confirm the scope, results, images and permission to publish.');
    if (hidesClient(project) && hiddenNames(project).some((name) => mentions(visibleText(project), name))) {
        issues.push('The hidden client or contact is still named in the text, an image description or the URL.');
    }
    return issues;
}

export const isPublic = (project: Project) => project.isPublished && publicationIssues(project).length === 0;

/** True when every visible field has its own Indonesian text. A partial translation does not count. */
export function hasIndonesian(project: Project): boolean {
    const id = project.translations?.id;
    if (!id) return false;
    const filled = (value: unknown): boolean =>
        typeof value === 'string' ? value.trim() !== '' : Boolean(value) && typeof value === 'object' && 'value' in value! && filled(value.value);
    const text = TEXT.every((key) => !project[key] || filled(id[key]));
    const lists = LISTS.every((key) => project[key].length === 0 || (id[key]?.length === project[key].length && id[key]!.every(filled)));
    // English text pasted into the Indonesian fields is not a translation.
    return text && lists && id.summary !== project.summary;
}

/** The project with its Indonesian text in place. Call only when hasIndonesian() is true. */
export function inIndonesian(project: Project): Project {
    const id = project.translations!.id!;
    const copy: Project = { ...project };
    for (const key of [...TEXT, ...LISTS]) if (id[key] !== undefined) Object.assign(copy, { [key]: id[key] });
    // A quotation and image captions stay out unless they were translated too.
    copy.quote = project.quote && id.quote ? { ...project.quote, ...id.quote } : null;
    copy.images = project.images.map((image) => ({ ...image, alt: copy.title, caption: null }));
    return copy;
}

const CLIENT_COLUMNS = ['client_name', 'client_logo_url', 'quote', 'is_confidential'];
const NOT_CONTENT = ['is_published', 'is_featured', 'sort_order', 'attribution', 'evidence_cleared', 'client_cleared'];

/**
 * For writes through the API: changed content has not been reviewed, so its
 * clearance is withdrawn unless the same request states it.
 */
export function withdrawClearance(row: Record<string, unknown>): Record<string, unknown> {
    const changed = Object.keys(row).filter((column) => !NOT_CONTENT.includes(column));
    return {
        ...row,
        ...(changed.length > 0 && row.evidence_cleared === undefined ? { evidence_cleared: false } : {}),
        ...(changed.some((column) => CLIENT_COLUMNS.includes(column)) && row.client_cleared === undefined ? { client_cleared: false } : {}),
    };
}
