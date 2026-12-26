// A small per-address limit against scripted submissions. It lives in memory,
// so each server instance counts separately; add a rule at the host's firewall
// if the form attracts sustained abuse.
export function createRateLimit({ max, windowMs, now = Date.now }: { max: number; windowMs: number; now?: () => number }) {
    const hits = new Map<string, number[]>();
    return function allow(key: string): boolean {
        const time = now();
        if (hits.size > 5000) {
            for (const [k, times] of hits) if (times.every((t) => time - t >= windowMs)) hits.delete(k);
        }
        const recent = (hits.get(key) ?? []).filter((t) => time - t < windowMs);
        if (recent.length >= max) {
            hits.set(key, recent);
            return false;
        }
        recent.push(time);
        hits.set(key, recent);
        return true;
    };
}
