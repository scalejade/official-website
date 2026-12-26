import Link from 'next/link';

/** Marks a link on an Indonesian page that leads to English content. */
export function EnglishLabel({ show }: { show: boolean }) {
    return show ? <span lang="id" className="text-sm font-normal text-ink-500"> (dalam bahasa Inggris)</span> : null;
}

/** Shown above English content that was opened at its /id address. */
export function EnglishOriginal({ show, path }: { show: boolean; path: string }) {
    if (!show) return null;
    return (
        <p lang="id" className="border-b border-line bg-paper px-6 py-3 text-center text-sm text-ink-700">
            Halaman ini hanya tersedia dalam bahasa Inggris.{' '}
            <Link href={path} hrefLang="en" className="font-medium text-scalejade-800 underline underline-offset-4 hover:text-scalejade-600">
                Buka versi aslinya
            </Link>
        </p>
    );
}
