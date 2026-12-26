import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const TONES = {
    primary: 'bg-jade-deep text-white hover:bg-ink-900 focus-visible:outline-scalejade-600',
    outline: 'border border-ink-950/25 text-ink-950 hover:border-ink-950/60 focus-visible:outline-scalejade-600',
    light: 'bg-white text-ink-900 hover:bg-scalejade-50 focus-visible:outline-scalejade-300',
} as const;

const BASE =
    'group inline-flex items-center justify-center gap-2 rounded-[3px] px-6 py-3.5 text-[0.9375rem] font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2';

/** The site's one button shape, as a link. In-page anchors use a plain <a>. */
export function ButtonLink({
    href,
    tone = 'primary',
    arrow = true,
    children,
}: {
    href: string;
    tone?: keyof typeof TONES;
    arrow?: boolean;
    children: React.ReactNode;
}) {
    const className = `${BASE} ${TONES[tone]}`;
    const content = (
        <>
            {children}
            {arrow && <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />}
        </>
    );
    return href.startsWith('#') ? (
        <a href={href} className={className}>{content}</a>
    ) : (
        <Link href={href} className={className}>{content}</Link>
    );
}

/** A quieter text link with the same arrow. */
export function ArrowLink({ href, tone = 'dark', children }: { href: string; tone?: 'dark' | 'light'; children: React.ReactNode }) {
    return (
        <Link
            href={href}
            className={`group inline-flex items-center gap-2 text-[0.9375rem] font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 ${
                tone === 'light'
                    ? 'text-scalejade-200 focus-visible:outline-scalejade-300'
                    : 'text-scalejade-800 focus-visible:outline-scalejade-600'
            }`}
        >
            {children}
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </Link>
    );
}
