// Lets a test render a real page component in Node: compiles TSX, resolves the
// `@/` alias and replaces the few modules that need a running Next.js server.
// Pages see the real catalogs, data and components.
import { existsSync, readFileSync } from 'node:fs';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const ROOT = new URL('../', import.meta.url);
const js = (source) => ({ format: 'module', shortCircuit: true, source });

/** What the content database returns: rows, or an error. Set by the test. */
globalThis.__projects = { data: [], error: null };
/** Published posts and papers. Set by the test. */
globalThis.__content = { blog_posts: [], papers: [] };

const STUBS = {
    'server-only': 'export {}',
    'next/server': 'export const NextResponse = {}, NextRequest = {};',
    'next/link': `import { createElement } from 'react';
        export default ({ href, scroll, prefetch, ...props }) => createElement('a', { href, ...props });`,
    'next/image': `import { createElement } from 'react';
        export default ({ priority, fill, unoptimized, ...props }) => createElement('img', props);`,
    'next-intl/server': `import { readFileSync } from 'node:fs';
        const load = (l) => JSON.parse(readFileSync(new URL('src/messages/' + l + '.json', ${JSON.stringify(ROOT.href)}), 'utf8'));
        const at = (o, path) => path.split('.').reduce((v, k) => v?.[k], o);
        export async function getTranslations({ locale, namespace }) {
            const messages = at(load(locale), namespace);
            const raw = (key) => { const v = at(messages, key); if (v === undefined) throw new Error('Missing message ' + locale + ' ' + namespace + '.' + key); return v; };
            const t = (key, values = {}) => raw(key).replace(/\\{(\\w+)\\}/g, (_, k) => values[k]);
            return Object.assign(t, { raw, rich: (key) => raw(key).replace(/<[^>]+>/g, '') });
        }`,
    '@/lib/supabase-admin': `export const MEDIA_BUCKET = 'media';
        export const supabaseAdmin = () => {
            if (globalThis.__projects.offline) throw new Error('Missing SUPABASE_URL');
            const { error, data } = globalThis.__projects;
            let rows = data;
            const query = {
                select: () => query, order: () => query,
                eq: (key, value) => { rows = rows?.filter((row) => row[key] === value) ?? null; return query; },
                then: (done) => done({ data: rows, error }),
            };
            return { from: () => query };
        };`,
    '@/lib/supabase': `export const publicDb = () => ({ from: (table) => {
            let rows = globalThis.__content[table] ?? [];
            const query = {
                select: () => query, order: () => query,
                eq: (key, value) => { rows = rows.filter((row) => row[key] === value); return query; },
                maybeSingle: async () => ({ data: rows[0] ?? null, error: null }),
                then: (done) => done({ data: rows, error: null }),
            };
            return query;
        } });`,
    'next/navigation': `export const notFound = () => { throw new Error('NOT_FOUND'); };
        export const usePathname = () => '/', useRouter = () => ({}), useSearchParams = () => new URLSearchParams();`,
    './EnquiryForm': 'export const EnquiryForm = () => null;',
};

registerHooks({
    resolve(specifier, context, next) {
        if (specifier in STUBS) return { url: `stub:${specifier}`, shortCircuit: true };
        if (specifier.startsWith('@/')) {
            const base = new URL(`src/${specifier.slice(2)}`, ROOT).href;
            const url = ['', '.ts', '.tsx'].map((ext) => base + ext).find((u) => /\.\w+$/.test(u) && existsSync(fileURLToPath(u)));
            if (url) return { url, shortCircuit: true };
        }
        return next(specifier, context.parentURL?.startsWith('stub:') ? { ...context, parentURL: import.meta.url } : context);
    },
    load(url, context, next) {
        if (url.startsWith('stub:')) return js(STUBS[url.slice(5)]);
        if (url.startsWith('file:') && url.endsWith('.json') && !url.includes('/node_modules/')) {
            return js(`export default ${readFileSync(fileURLToPath(url), 'utf8')}`);
        }
        // CSS modules: every class name stands for itself.
        if (url.endsWith('.module.css')) return js('export default new Proxy({}, { get: (_, name) => name });');
        if (url.endsWith('.tsx')) {
            return js(ts.transpileModule(readFileSync(fileURLToPath(url), 'utf8'), {
                compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
            }).outputText);
        }
        return next(url, context);
    },
});
