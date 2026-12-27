// One line drawing per main page, each about that page's headline. The homepage
// has OrbitArt and the industries page ConvergeArt. All are decorative, static
// and drawn on the server.
import type { ReactNode } from 'react';

const PAPER = 'var(--color-paper)';
const STRONG = 'var(--color-scalejade-800)';
const RAD = Math.PI / 180;

const r1 = (n: number) => Math.round(n * 10) / 10;
const times = <T,>(n: number, draw: (i: number) => T) => Array.from({ length: n }, (_, i) => draw(i));

/** Beside the text from lg up; below that, a faded corner. The section needs `relative isolate overflow-hidden`. */
function Art({ children }: { children: ReactNode }) {
    return (
        <svg
            viewBox="-280 -280 560 560"
            fill="none"
            aria-hidden="true"
            focusable="false"
            className="pointer-events-none absolute -right-14 -top-10 -z-10 w-48 opacity-80 mask-[linear-gradient(225deg,#000_22%,transparent_70%)] md:-right-16 md:-top-14 md:w-72 lg:right-[max(1.5rem,calc((100%-80rem)/2))] lg:top-1/2 lg:w-[34vw] lg:max-w-[27.5rem] lg:-translate-y-1/2 lg:opacity-100 lg:mask-none"
        >
            {children}
        </svg>
    );
}

/* Services: four layers that stack into one, each with its own texture. */
const WAVE_ROWS = times(24, (i) => r1(-96 + i * 8.4));
const LAYERS = [
    times(19, (i) => `M${i * 10 - 90} -100V100M-100 ${i * 10 - 90}H100`), // records in rows and columns
    times(16, (i) => `M${-6 - i * 6} 0a${6 + i * 6} ${6 + i * 6} 0 1 0 ${12 + i * 12} 0a${6 + i * 6} ${6 + i * 6} 0 1 0 ${-12 - i * 12} 0`), // a focus
    WAVE_ROWS.map((y) => `M-100 ${y}C-50 ${r1(y - 34)} -30 ${r1(y + 34)} 0 ${y}S50 ${r1(y - 34)} 100 ${y}`), // a flow
    times(23, (i) => r1(i * 8.4 - 92)).map((n) => `M-100 ${n}H${n}V-100`), // two halves that meet along one edge
].map((paths) => paths.join(''));

export function ServicesArt() {
    return (
        <Art>
            {[3, 2, 1, 0].map((layer) => (
                <g key={layer} transform={`matrix(1.12 .56 -1.12 .56 0 ${layer * 100 - 150})`} stroke={`hsl(${156 + layer * 6},75%,${26 + layer * 3}%)`}>
                    <clipPath id={`service-layer-${layer}`}>
                        <rect x="-100" y="-100" width="200" height="200" rx="14" />
                    </clipPath>
                    <rect x="-100" y="-100" width="200" height="200" rx="14" fill={PAPER} strokeWidth="2.2" />
                    <path d={LAYERS[layer]} clipPath={`url(#service-layer-${layer})`} strokeOpacity=".6" strokeWidth=".9" />
                </g>
            ))}
        </Art>
    );
}

/* Work: a file of sheets with one lifted out. */
const SHEETS = 24;
const SELECTED = 9;
const WRITING = [150, 178, 165, 120, 184, 172, 184, 140, 178, 160, 90].map((end, i) => `M20 ${26 + i * 6}H${end}`).join('');

export function WorkArt() {
    return (
        <Art>
            {times(SHEETS, (n) => {
                const i = SHEETS - 1 - n; // back to front
                const selected = i === SELECTED;
                return (
                    <g key={i} transform={`matrix(.86 .46 0 1 ${r1(i * 10.5 - 209)} ${r1(-28 - i * 5.6 - (selected ? 92 : 0))})`} stroke={selected ? STRONG : `hsl(${156 + i},70%,${r1(28 + i * 0.7)}%)`}>
                        <rect width="205" height="190" rx="9" fill={PAPER} strokeWidth={selected ? 2.6 : 1} strokeOpacity={selected ? 1 : 0.75} />
                        {(selected || i === 0) && <path d={WRITING} strokeOpacity={selected ? 0.7 : 0.35} />}
                    </g>
                );
            })}
        </Art>
    );
}

/* Partners: two strands woven into one knot, each going over and then under the other. */
const WIDTH = 43; // half the width of a strand
const ACROSS = times(19, (i) => WIDTH * Math.sin((i / 18 - 0.5) * Math.PI)); // closer together at the edges

/** The middle of a strand. The two strands are the same curve, a quarter turn apart. */
const strand = (which: number, angle: number) => {
    const radius = 156 + 60 * Math.cos(2 * angle + which * Math.PI);
    return [radius * Math.cos(angle + 0.5), radius * Math.sin(angle + 0.5)];
};

/** A line running along the strand, `offset` from its middle, through crossing number `crossing`. */
const along = (which: number, crossing: number, offset: number, reverse = false) => {
    const point = (angle: number) => {
        const [x, y] = strand(which, angle);
        const [x1, y1] = strand(which, angle - 1e-4);
        const [x2, y2] = strand(which, angle + 1e-4);
        const length = Math.hypot(x2 - x1, y2 - y1);
        return [x - (offset * (y2 - y1)) / length, y + (offset * (x2 - x1)) / length];
    };
    // Four smooth curves from one gap between crossings to the next.
    const step = ((reverse ? -1 : 1) * Math.PI) / 8;
    const start = (Math.PI / 4) * (1 + 2 * crossing) - 2 * step;
    const slope = (angle: number) => {
        const [[x1, y1], [x2, y2]] = [point(angle - 1e-3), point(angle + 1e-3)];
        return [((x2 - x1) / 2e-3) * (step / 3), ((y2 - y1) / 2e-3) * (step / 3)];
    };
    const [x0, y0] = point(start);
    return `${r1(x0)} ${r1(y0)}${times(4, (i) => {
        const [from, to] = [start + i * step, start + (i + 1) * step];
        const [[ax, ay], [bx, by], [ux, uy], [vx, vy]] = [point(from), point(to), slope(from), slope(to)];
        return `C${[ax + ux, ay + uy, bx - vx, by - vy, bx, by].map(r1).join(' ')}`;
    }).join('')}`;
};

// The knot is two pieces, each turned four ways: the part of a strand that goes
// under a crossing, drawn first, and the part that goes over.
const PIECES = [
    { id: 'weave-under', which: 1 },
    { id: 'weave-over', which: 0 },
].map(({ id, which }) => ({
    id,
    which,
    body: `M${along(which, 0, WIDTH + 3)}L${along(which, 0, -WIDTH - 3, true)}Z`,
    lines: ACROSS.map((offset) => `M${along(which, 0, offset)}`).join(''),
}));

export function PartnersArt() {
    return (
        <Art>
            <defs>
                {PIECES.map(({ id, body, lines }) => (
                    <g key={id} id={id}>
                        <path d={body} fill={PAPER} stroke="none" />
                        <path d={lines} strokeWidth="1.05" strokeOpacity=".8" />
                    </g>
                ))}
            </defs>
            {PIECES.flatMap(({ id, which }) =>
                // A quarter turn lands on the other strand.
                times(4, (turn) => (
                    <use key={`${id} ${turn}`} href={`#${id}`} transform={`rotate(${turn * 90})`} stroke={(which + turn) % 2 ? 'hsl(176,75%,29%)' : 'hsl(156,75%,25%)'} />
                ))
            )}
        </Art>
    );
}

/* About: a globe whose lines spiral in to Southeast Asia, where the offices are. */
const GLOBE = 236;
const TILT = 34 * RAD; // how far the region sits from the middle of the view
const TOWARDS = 40 * RAD; // and in which direction: right and down

/** A point `from` degrees away from the region, in the compass direction `bearing`. */
const onGlobe = (from: number, bearing: number) => {
    const [a, b] = [from * RAD, bearing * RAD - TOWARDS];
    const [along, across, depth] = [Math.sin(a) * Math.cos(b), Math.sin(a) * Math.sin(b), Math.cos(a)];
    const x = along * Math.cos(TILT) + depth * Math.sin(TILT);
    return {
        x: r1(GLOBE * (x * Math.cos(TOWARDS) - across * Math.sin(TOWARDS))),
        y: r1(GLOBE * (x * Math.sin(TOWARDS) + across * Math.cos(TOWARDS))),
        visible: depth * Math.cos(TILT) - along * Math.sin(TILT) >= 0,
    };
};

const trace = (points: ReturnType<typeof onGlobe>[]) =>
    points.map(({ x, y, visible }, i) => (visible ? `${points[i - 1]?.visible ? 'L' : 'M'}${x} ${y}` : '')).join('');

// Each line keeps a constant angle to the region, so it tightens as it gets near.
// The steps are finer there, where it turns fastest.
const STEPS = [5, 6.5, 8.5, 11, 14, 18, 22.5, 27.5, 33, ...times(17, (i) => 40 + i * 7)];
const spirals = (turn: number) =>
    times(32, (i) => trace(STEPS.map((from) => onGlobe(from, i * 11.25 + turn * Math.log(Math.tan((from * RAD) / 2)))))).join('');
const SPIRALS = [
    { hue: 156, d: spirals(62) },
    { hue: 172, d: spirals(-62) },
];

// Degrees from the midpoint of the two cities. North is up, so bearings run from east.
const CITIES = [
    { east: 1.5, south: 3.8 }, // Jakarta
    { east: -1.5, south: -3.8 }, // Singapore
].map(({ east, south }) => onGlobe(Math.hypot(east, south), Math.atan2(south, east) / RAD));

export function AboutArt() {
    return (
        <Art>
            <circle r={GLOBE} stroke="#0f7a5a" strokeWidth="1.6" />
            {SPIRALS.map(({ hue, d }) => <path key={hue} d={d} stroke={`hsl(${hue},75%,28%)`} strokeOpacity=".6" />)}
            {CITIES.map(({ x, y }) => <circle key={y} cx={x} cy={y} r="7" fill={STRONG} stroke={PAPER} strokeWidth="2.5" />)}
        </Art>
    );
}
