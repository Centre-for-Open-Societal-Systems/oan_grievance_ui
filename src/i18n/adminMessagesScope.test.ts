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

describe('admin messages scope', () => {
  it('is only read by the Administration screen', () => {
    const offenders = sourceFiles(SRC)
      .filter((file) => !ALLOWED.some((prefix) => relative(SRC, file).startsWith(prefix)))
      .filter((file) => /\bt[A-Za-z]*\(\s*["'`]admin\.|useTranslations\(\s*["'`]admin\b/.test(readFileSync(file, 'utf8')))
      .map((file) => relative(SRC, file));
    expect(offenders).toEqual([]);
  });
});
