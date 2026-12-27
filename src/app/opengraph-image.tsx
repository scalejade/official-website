import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { ImageResponse } from 'next/og';

import { TAGLINE } from '@/lib/company';
import en from '@/messages/en.json';

export const alt = `ScaleJade. ${TAGLINE.en}`;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const curve = (offset: number) =>
    `M ${-10 + offset * 6} ${640 + offset * 3} C ${170 + offset * 8} ${560 - offset * 2}, ${210 + offset * 7} ${270 + offset * 8}, ${380 + offset * 2} ${240 + offset * 5} S 560 120, 640 -40`;

export default async function Image() {
    const logo = await readFile(join(process.cwd(), 'public/scalejade-white-withtext.svg'), 'base64');

    return new ImageResponse(
        (
            <div
                style={{
                    background: '#0f2f27',
                    color: '#ffffff',
                    width: '100%',
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    padding: '72px 80px',
                }}
            >
                <svg width="620" height="630" viewBox="0 0 620 630" fill="none" style={{ position: 'absolute', right: 0, top: 0 }}>
                    {Array.from({ length: 16 }, (_, i) => (
                        <path key={i} d={curve(i)} stroke="#6ee7b7" strokeWidth="1" opacity={0.3 - i * 0.014} />
                    ))}
                    <path d={curve(5)} stroke="#6ee7b7" strokeWidth="3" />
                </svg>
                <img src={`data:image/svg+xml;base64,${logo}`} alt="" width={262} height={48} />
                <div style={{ display: 'flex', fontSize: 68, lineHeight: 1.12, letterSpacing: '-2px', maxWidth: 800 }}>
                    {TAGLINE.en}
                </div>
                <div style={{ display: 'flex', fontSize: 26, color: '#d1fae5' }}>
                    {/* The same line as the homepage hero. */}
                    {`${en.Hero.badge} · ${en.Hero.region}`}
                </div>
            </div>
        ),
        size
    );
}
