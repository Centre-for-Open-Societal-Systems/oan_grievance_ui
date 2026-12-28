// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { dateLocale } from './dateLocale';

afterEach(() => {
  vi.unstubAllGlobals();
  document.documentElement.lang = '';
});

describe('dateLocale', () => {
  it("follows the page's language", () => {
    document.documentElement.lang = 'am';
    expect(dateLocale()).toBe('am');
  });

  it("keeps the caller's English region", () => {
    document.documentElement.lang = 'en';
    expect(dateLocale('en-GB')).toBe('en-GB');
  });

  it('answers English where there is no page', () => {
    vi.stubGlobal('document', undefined);
    expect(dateLocale()).toBe('en-US');
  });
});
