// The artwork on the industries page: a sheet of flowing lines that narrows into
// one strand, with a bold line for each of the three industries. "Different
// institutions, familiar problems." Decorative, static and drawn on the server.
const LINES = 64;
/** Which lines are bold, and their colours. */
const BOLD: Record<number, string> = { 12: '#0a6b52', 32: '#0f8a63', 52: '#12857a' };

const r1 = (n: number) => Math.round(n * 10) / 10;

/** `t` runs from 0, the outer edge of the sheet, to 1, the inner edge. */
const curve = (t: number) =>
    [
        `M${r1(60 + 520 * t)} 520`,
        `C${r1(230 + 420 * t)} ${r1(430 - 40 * t)} ${r1(330 + 210 * t)} ${r1(120 + 270 * t)} ${r1(560 + 70 * t)} ${r1(110 + 180 * t)}`,
        `S${r1(760 + 20 * t)} ${r1(190 - 60 * t)} 930 ${r1(40 - 100 * t + 120 * t * t)}`,
    ].join('');

export function ConvergeArt({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 900 500" preserveAspectRatio="none" fill="none" className={className} aria-hidden="true" focusable="false">
            <g strokeOpacity=".5">
                {Array.from({ length: LINES }, (_, i) => {
                    const t = i / (LINES - 1);
                    return BOLD[i] ? null : <path key={i} d={curve(t)} stroke={`hsl(${r1(154 + 22 * t)},70%,${r1(26 + 12 * t)}%)`} />;
                })}
            </g>
            <g strokeWidth="2.6">
                {Object.entries(BOLD).map(([i, color]) => <path key={i} d={curve(Number(i) / (LINES - 1))} stroke={color} />)}
            </g>
        </svg>
    );
}
