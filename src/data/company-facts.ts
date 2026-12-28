// The four figures under the homepage hero.
//
// Projects and clients are lower bounds confirmed by the founder, so they carry a
// plus sign. Raise them only when the founder confirms a higher number. Never
// count them from the public portfolio, and never use them as permission to name
// a client: that is decided per client in `clients.json` and the project review.
//
// The other two are counted from the lists they describe, so adding an office or
// a service updates them. Labels are under `Home.facts` in both catalogs.
import { OFFICES } from '../lib/company.ts';
import { getServices } from './services.ts';

export type CompanyFact = {
    key: 'projects' | 'clients' | 'capabilities' | 'offices';
    /** The figure as shown, without the plus sign. */
    value: string;
    /** True for a lower bound: "10+". */
    plus?: boolean;
};

const PROJECTS_DELIVERED = 10;
const CLIENTS_SERVED = 5;

const count = (list: unknown[]) => String(list.length).padStart(2, '0');

export const getCompanyFacts = (): CompanyFact[] => [
    { key: 'projects', value: String(PROJECTS_DELIVERED), plus: true },
    { key: 'clients', value: String(CLIENTS_SERVED), plus: true },
    { key: 'capabilities', value: count(getServices('en')) },
    { key: 'offices', value: count(OFFICES) },
];
