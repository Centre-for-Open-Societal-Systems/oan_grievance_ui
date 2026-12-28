import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { describe, expect, it } from 'vitest';

// src/app/layout.tsx leaves the `admin` messages out of every page except
// Administration (which supplies them itself). A component outside that screen
// reading an `admin.*` key would show the raw key instead of the word.
const SRC = join(process.cwd(), 'src');
const ALLOWED = [
  join('features', 'administration') + sep,
  join('app', '(dashboard)', 'administration') + sep,
];

function sourceFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return sourceFiles(path);
    return /\.(ts|tsx)$/.test(name) && !/\.test\.tsx?$/.test(name) ? [path] : [];
  });
}

// Anything that names the admin catalogue, however the call is shaped:
//  - a string or template literal starting "admin." (a literal key, one held in a
//    variable, `admin.${x}`, t.rich/t.raw, a call split over several lines);
//  - useTranslations/getTranslations (or a `namespace` option) scoped to "admin".
const NAMES_ADMIN = /["'`]admin\.|(?:useTranslations|getTranslations)\(\s*(?:\{[^}]*?namespace:\s*)?["'`]admin\b|namespace:\s*["'`]admin\b/;

describe('admin messages scope', () => {
  it('is only read by the Administration screen', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => !ALLOWED.some((prefix) => relative(SRC, file).startsWith(prefix)))
      .filter((file) => NAMES_ADMIN.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file));
    expect(offenders).toEqual([]);
  });

  it.each([
    ['a literal key', 't("admin.ui.x")'],
    ['a key held in a variable', 'const key = "admin.ui.x"; t(key)'],
    ['a template literal', 't(`admin.${section}.x`)'],
    ['t.rich', 't.rich("admin.ui.x", {})'],
    ['a namespaced hook', 'useTranslations("admin.ui")'],
    ['a hook call split over lines', 'useTranslations(\n  "admin"\n)'],
    ['a namespace option', 'getTranslations({ locale, namespace: "admin" })'],
  ])('detects %s', (_name, source) => {
    expect(NAMES_ADMIN.test(source)).toBe(true);
  });

  it('ignores unrelated uses of the word', () => {
    expect(NAMES_ADMIN.test("role === 'admin' && href='/admin/users'")).toBe(false);
  });
});
