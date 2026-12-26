// Reads a server setting, forgiving the usual copy-paste damage: surrounding
// whitespace or line breaks, and a value wrapped in quotes. Returns undefined
// for a missing or empty setting. Falls back to the NEXT_PUBLIC_-prefixed name
// (e.g. NEXT_PUBLIC_SUPABASE_URL), the form Supabase's dashboard snippets use.
export function env(name: string): string | undefined {
    return read(name) ?? read(`NEXT_PUBLIC_${name}`);
}

/** The same, without the NEXT_PUBLIC_ fallback: for secrets that must never have a public name. */
export function serverEnv(name: string): string | undefined {
    return read(name);
}

function read(name: string): string | undefined {
    const raw = process.env[name];
    if (raw === undefined) return undefined;
    const value = raw.trim().replace(/^(['"`])([\s\S]*)\1$/, '$2').trim();
    return value === '' ? undefined : value;
}
