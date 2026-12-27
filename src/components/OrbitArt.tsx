// The Orbit artwork in the homepage hero: 152 ellipses turned around one centre,
// with perimeter ticks and crosshairs. Decorative and drawn on the server.
//
// The rings are a layer of their own, so the page can turn them without redrawing
// them: see .orbitRings in home.module.css. The frame behind them stays still.
//
// The numbers are the approved drawing. Changing one changes the artwork.
const RINGS = 152;
const TICKS = 120;
const RAD = Math.PI / 180;

/** Two decimals of a 560-unit drawing: no visible difference, much less markup. */
const r2 = (n: number) => Math.round(n * 100) / 100;

const ring = (i: number) => {
    const turn = (i * 360) / RINGS;
    const a = RAD * turn;
    const [cx, cy] = [r2(146 * Math.cos(a)), r2(146 * Math.sin(a))];
    return {
        cx,
        cy,
        rx: r2(78 + 16 * Math.sin(3 * a + 0.8)),
        ry: r2(107 + 20 * Math.sin(3 * a - 0.6)),
        transform: `rotate(${r2(turn + 31 * Math.sin(3 * a + 0.4) + 30)} ${cx} ${cy})`,
        stroke: `hsl(${r2(164 + 8 * Math.cos(a))},75%,${r2(28 + 8 * Math.cos(a - 2))}%)`,
    };
};

const LAYER = { viewBox: '-280 -280 560 560', fill: 'none', 'aria-hidden': true, focusable: false } as const;

export function OrbitArt({ className, ringsClassName }: { className?: string; ringsClassName?: string }) {
    return (
        <div className={className} aria-hidden="true">
            <svg {...LAYER} className="absolute inset-0">
                <g stroke="currentColor" strokeWidth=".6" opacity=".34">
                    <circle r="223" strokeDasharray="2 6" />
                    <path d="M-275 0H275M0 -275V275" />
                    <circle r="140" strokeDasharray="3 6" />
                    <circle r="52" />
                </g>
                <g stroke="currentColor" strokeWidth=".8" strokeOpacity=".4">
                    {Array.from({ length: TICKS }, (_, i) => (
                        <path key={i} transform={`rotate(${i * 3})`} d={`M0 -240v${i % 10 === 0 ? 11 : 4}`} />
                    ))}
                </g>
            </svg>
            <svg {...LAYER} className={`absolute inset-0 ${ringsClassName ?? ''}`}>
                <g strokeWidth="1.04" strokeOpacity=".77">
                    {Array.from({ length: RINGS }, (_, i) => <ellipse key={i} {...ring(i)} />)}
                </g>
                <g fill="currentColor">
                    <circle r="3" />
                    <circle cx="222" r="3" />
                    <circle cy="-224" r="3" />
                </g>
            </svg>
        </div>
    );
}
