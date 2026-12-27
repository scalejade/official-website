// The curved lines from the LinkedIn covers, drawn as live SVG. Decorative, so
// hidden from assistive technology. Used once, behind the homepage figures.
const curve = (line: number) => {
    const t = line * 8;
    return `M ${-120 + t * 0.45} 260 C ${190 + t * 0.8} ${54 + t * 0.68} ${360 + t * 0.5} ${320 - t * 0.5} ${620 + t * 0.38} -52`;
};

export function LineMotif({ className }: { className?: string }) {
    return (
        <svg viewBox="0 0 700 200" preserveAspectRatio="none" fill="none" stroke="#8ce1b8" strokeOpacity=".145" className={className} aria-hidden="true" focusable="false">
            {Array.from({ length: 21 }, (_, i) => <path key={i} d={curve(i)} />)}
        </svg>
    );
}
