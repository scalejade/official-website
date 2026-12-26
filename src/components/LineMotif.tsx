// The curved lines from the LinkedIn covers, drawn as live SVG. Decorative, so
// hidden from assistive technology. Used once, in the homepage hero.
const LINES = Array.from({ length: 18 }, (_, i) => i);

const curve = (offset: number) => {
    const spread = offset * 9;
    return `M ${-20 + spread * 0.5} ${470 + spread * 0.35} C ${150 + spread} ${430 - spread * 0.2}, ${190 + spread * 0.9} ${190 + spread * 0.9}, ${360 + spread * 0.25} ${170 + spread * 0.55} S 520 90, 600 -30`;
};

export function LineMotif({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 580 460" fill="none" className={className} aria-hidden="true" focusable="false">
            {LINES.map((i) => (
                <path key={i} d={curve(i)} stroke="var(--color-scalejade-700)" strokeWidth="1" opacity={0.34 - i * 0.015} />
            ))}
            <path d={curve(6)} stroke="var(--color-scalejade-600)" strokeWidth="2.5" />
        </svg>
    );
}
