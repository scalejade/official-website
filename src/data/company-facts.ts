// The "company at a glance" strip under the homepage hero: three verified facts.
//
// Counts come from the data they describe, so adding an office or a service
// updates the strip. To replace a fact, change its entry here and its copy under
// `Home.facts` in both catalogs. Publish only numbers someone can check.
import { FOUNDING_ENGINEERS, OFFICES, officeCities } from '../lib/company.ts';
import type { Locale } from '../lib/locale-url.ts';
import { getServices } from './services.ts';

export type CompanyFact = { key: 'offices' | 'capabilities' | 'founders'; value: number; detail?: string };

export const getCompanyFacts = (locale: Locale): CompanyFact[] => [
    { key: 'offices', value: OFFICES.length, detail: officeCities(locale) },
    { key: 'capabilities', value: getServices(locale).length },
    { key: 'founders', value: FOUNDING_ENGINEERS },
];
