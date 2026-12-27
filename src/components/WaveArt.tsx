// The artwork on the work page: a bundle of lines that opens, draws together and
// opens again, with one line picked out. "Selected work." Decorative, static and
// drawn on the server.
const LINES = 46;
const SELECTED = 14;
const STEPS = 8;
const [FROM, TO] = [-20, 920];

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Height of a line at `x`. `offset` is its place in the bundle, from -0.5 to 0.5. */
const height = (x: number, offset: number) => {
    const s = x / 900;
    const middle = 330 - 190 * s + 46 * Math.sin(7.2 * s);
    return middle + offset * 300 * Math.cos(6.6 * s + 0.5) * (0.55 + 0.45 * s);
};

const line = (offset: number) => {
    const step = (TO - FROM) / STEPS;
    const slope = (x: number) => ((height(x + 0.5, offset) - height(x - 0.5, offset)) * step) / 3;
    const curves = Array.from({ length: STEPS }, (_, i) => {
        const [a, b] = [FROM + i * step, FROM + (i + 1) * step];
        return `C${[a + step / 3, height(a, offset) + slope(a), b - step / 3, height(b, offset) - slope(b), b, height(b, offset)].map(r1).join(' ')}`;
    });
    return `M${FROM} ${r1(height(FROM, offset))}${curves.join('')}`;
};

export function WaveArt({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 900 500" preserveAspectRatio="none" fill="none" className={className} aria-hidden="true" focusable="false">
            <g strokeWidth="1.05" strokeOpacity=".65">
                {Array.from({ length: LINES }, (_, i) => {
                    const t = i / (LINES - 1);
                    return i === SELECTED ? null : <path key={i} d={line(t - 0.5)} stroke={`hsl(${r1(154 + 22 * t)},75%,${r1(26 + 11 * t)}%)`} />;
                })}
            </g>
            <path d={line(SELECTED / (LINES - 1) - 0.5)} stroke="var(--color-scalejade-800)" strokeWidth="2.8" />
        </svg>
    );
}
