import { OFFICES, OFFICES_ANCHOR } from '@/lib/company';
import type { Locale } from '@/lib/locale-url';

/** Both offices with their full addresses, side by side from `sm` up. */
export function Offices({ title, locale }: { title: string; locale: Locale }) {
    return (
        <section id={OFFICES_ANCHOR} className="border-t border-line bg-paper px-6 py-16 md:py-24" aria-labelledby="offices-heading">
            <div className="mx-auto max-w-7xl">
                <h2 id="offices-heading" className="text-3xl font-semibold leading-[1.1] tracking-tight md:text-5xl">{title}</h2>
                <ul className="mt-10 grid grid-cols-1 gap-x-16 gap-y-10 sm:grid-cols-2 md:mt-14 lg:gap-x-20">
                    {OFFICES.map((office) => (
                        <li key={office.id} className="border-t border-ink-950/15 pt-6">
                            <h3 className="text-xl font-semibold tracking-tight md:text-2xl">{office.name[locale]}</h3>
                            <address className="mt-4 text-base not-italic leading-relaxed text-ink-700 md:text-lg">
                                {office.lines.map((line) => <span key={line} className="block text-pretty">{line}</span>)}
                            </address>
                        </li>
                    ))}
                </ul>
            </div>
        </section>
    );
}
