// The artwork in the homepage hero: three stacked layers joined by vertical links,
// one for each thing the introduction names. A reviewed document on top, the
// system that moves it through its steps, and the shared data underneath.
// Decorative, static and drawn on the server.
//
// Everything is drawn flat on an S by S plate, then projected. `z` is height.
const S = 230;
const GAP = 135;
const COS = Math.sqrt(3) / 2;

const r2 = (n: number) => Math.round(n * 100) / 100;
const project = (x: number, y: number, z: number) => [r2((x - y) * COS), r2((x + y) / 2 - z)] as const;
const plane = (z: number) => `matrix(${r2(COS * 1000) / 1000} .5 ${-r2(COS * 1000) / 1000} .5 0 ${-z})`;

type SlabProps = { x: number; y: number; w: number; h: number; z: number; depth: number; r: number; top: string; side: string; edge?: string };

/** A rounded slab whose upper face is at `z` + `depth`. */
function Slab({ x, y, w, h, z, depth, r, top, side, edge }: SlabProps) {
    // Where the outline turns at the left and right corners.
    const inset = r * (1 - Math.SQRT1_2);
    const left = [x + inset, y + h - inset] as const;
    const right = [x + w - inset, y + inset] as const;
    const wall = [
        project(...left, z + depth), project(...right, z + depth),
        project(...right, z), project(...left, z),
    ];
    const face = { x, y, width: w, height: h, rx: r };
    return (
        <>
            <rect {...face} transform={plane(z)} fill={side} />
            <path d={`M${wall.map((p) => p.join(' ')).join('L')}Z`} fill={side} />
            <rect {...face} transform={plane(z + depth)} fill={top} stroke={edge} />
        </>
    );
}

const DEPTH = 9;
const PLATE = { x: 0, y: 0, w: S, h: S, depth: DEPTH, r: 16 };

/** Vertical links, by position on the plate. Each is the centre of a step and of a record. */
const LINKS = [[177, 52], [177, 177], [52, 177]] as const;

function Links({ from }: { from: number }) {
    return (
        <g stroke="#0f8a63" strokeWidth="1.5" strokeDasharray="2 5" strokeLinecap="round">
            {LINKS.map(([x, y]) => {
                const [px, py] = project(x, y, from);
                return <path key={`${x}-${y}`} d={`M${px} ${py}v${-GAP}`} />;
            })}
        </g>
    );
}

/** The lines of the page on the top layer. The marked one is the finding. */
const TEXT = [104, 128, 92, 120, 128, 74];
const MARKED = 3;

const CELL = 22;
const CELLS = Array.from({ length: 64 }, (_, i) => ({ col: i % 8, row: Math.floor(i / 8) }))
    // Only the two front sides show under the layer above.
    .filter(({ col, row }) => col > 3 || row > 3);
const isLinked = (col: number, row: number) => LINKS.some(([x, y]) => Math.floor((x - 16) / 25) === col && Math.floor((y - 16) / 25) === row);

export function LayersArt({ className }: { className?: string }) {
    const [data, system, page] = [0, GAP, GAP * 2];
    return (
        <svg viewBox="-215 -285 430 525" fill="none" className={className} aria-hidden="true" focusable="false">
            {/* Data: one table of records. */}
            <Slab {...PLATE} z={data} top="#17332a" side="#0d211b" />
            <g transform={plane(data + DEPTH)}>
                {CELLS.map(({ col, row }) => (
                    <rect
                        key={`${col}-${row}`} x={16 + col * 25} y={16 + row * 25} width={CELL} height={CELL} rx="3"
                        fill={isLinked(col, row) ? '#8ce1b8' : '#2a5245'}
                    />
                ))}
            </g>
            <Links from={data + DEPTH} />

            {/* System: three steps in order, the last one complete. */}
            <Slab {...PLATE} z={system} top="#cfe6d8" side="#9cc7b0" />
            <path d="M177 52V177H52" transform={plane(system + DEPTH)} stroke="#0a6b52" strokeWidth="3" />
            {LINKS.map(([x, y], i) => (
                <Slab
                    key={i} x={x - 23} y={y - 23} w={46} h={46} z={system + DEPTH} depth={14} r={7}
                    top={i === 2 ? '#0a6b52' : '#faf9f5'} side={i === 2 ? '#064636' : '#7fb399'}
                />
            ))}
            <Links from={system + DEPTH + 14} />
            {/* Drawn upright: projected, a tick no longer reads as one. */}
            <path d="M-8 0l5.5 5L8-5" transform={`translate(${project(...LINKS[2], system + DEPTH + 14).join(' ')})`} stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />

            {/* Document: a page with one finding marked. */}
            <Slab {...PLATE} z={page} top="#fff" side="#c9cfc6" edge="#c9cfc6" />
            <g transform={plane(page + DEPTH)}>
                <rect x="30" y="28" width="78" height="11" rx="3" fill="#17332a" />
                <rect x="18" y={62 + MARKED * 25 - 8} width="194" height="25" rx="5" fill="#bfe8d1" />
                {TEXT.map((w, i) => (
                    <rect key={i} x="30" y={62 + i * 25} width={w} height="8" rx="3" fill={i === MARKED ? '#0a6b52' : '#ccd2ca'} />
                ))}
                <circle cx="193" cy={62 + MARKED * 25 + 4} r="8" fill="#0a6b52" />
            </g>
        </svg>
    );
}
