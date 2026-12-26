import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

import { SERVICE_SLUGS, getServicePage, getServices } from '../src/data/services.ts';

const load = (locale: string) => JSON.parse(readFileSync(new URL(`../src/messages/${locale}.json`, import.meta.url), 'utf8'));

function paths(value: unknown, prefix = ''): string[] {
    if (value === null || typeof value !== 'object') return [prefix];
    return Object.entries(value).flatMap(([key, child]) => paths(child, `${prefix}.${key}`));
}

test('both message catalogs have the same keys and no placeholders', () => {
    const [en, id] = [load('en'), load('id')];
    assert.deepEqual(paths(id).sort(), paths(en).sort());
    for (const catalog of [en, id]) assert.doesNotMatch(JSON.stringify(catalog), /\[(N|Founder|description|deskripsi|number|nomor)\]/);
});

test('withdrawn claims stay out of the public copy', () => {
    const files = ['../src/messages/en.json', '../src/messages/id.json', '../src/data/services.ts', '../src/lib/company.ts', '../src/data/legal.ts'];
    for (const file of files) {
        const text = readFileSync(new URL(file, import.meta.url), 'utf8');
        assert.doesNotMatch(text, /Pte\. Ltd|Raffles|three million|tiga juta|50 milli|50 mili|reportable event/i, file);
    }
});

test('four services, each with matching pages in both languages', () => {
    assert.deepEqual(getServices('en').map((s) => s.name), [
        'Enterprise Systems', 'Applied AI & Automation', 'Data & Systems Integration', 'Engineering Partnerships',
    ]);
    assert.deepEqual(getServices('en').map((s) => [s.key, s.href]), [
        ['enterprise_systems', '/services/software-engineering'], ['applied_ai', '/services/artificial-intelligence'],
        ['data_integration', '/services/data-analytics'], ['engineering_partnerships', '/partners'],
    ]);
    assert.equal(getServicePage('blockchain', 'en')!.key, undefined);
    assert.deepEqual(getServices('id').map((s) => s.href), getServices('en').map((s) => s.href));
    for (const slug of SERVICE_SLUGS) {
        const [en, id] = [getServicePage(slug, 'en')!, getServicePage(slug, 'id')!];
        assert.equal(en.example.steps.length, id.example.steps.length);
        assert.equal(en.delivers.length, id.delivers.length);
    }
});
