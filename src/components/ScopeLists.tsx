// When a service fits, when it does not, and what to send for an estimate.
// Shared by the service pages and /partners. Plain lists in the initial HTML.

type List = { title: string; items: string[] };

export function ScopeLists({ fit, limits, estimate, note }: { fit?: List; limits: List; estimate: List; note: string }) {
    const lists = [fit, limits, estimate].filter((list): list is List => Boolean(list));
    return (
        <section className="border-t border-line bg-paper px-6 py-16 md:py-24">
            <div className={`mx-auto grid max-w-7xl grid-cols-1 gap-12 md:gap-14 ${lists.length === 3 ? 'lg:grid-cols-3' : 'md:grid-cols-2'}`}>
                {lists.map((list) => (
                    <div key={list.title}>
                        <h2 className="text-2xl font-semibold tracking-tight text-balance">{list.title}</h2>
                        <ul className="mt-6">
                            {list.items.map((item) => (
                                <li key={item} className="border-t border-ink-950/15 py-4 leading-relaxed text-ink-700">{item}</li>
                            ))}
                        </ul>
                        {list === estimate && <p className="mt-2 text-sm leading-relaxed text-ink-700">{note}</p>}
                    </div>
                ))}
            </div>
        </section>
    );
}
