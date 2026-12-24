// @vitest-environment jsdom
import { cleanup, renderHook } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactNode } from 'react';
import { afterEach, describe, expect, it } from 'vitest';
import am from '../../messages/am.json';
import { useText } from './useText';

afterEach(cleanup);

const amharic = () =>
  renderHook(() => useText(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <NextIntlClientProvider locale="am" messages={am}>
        {children}
      </NextIntlClientProvider>
    ),
  }).result.current;

describe('useText', () => {
  it('translates a sentence and fills in its values', () => {
    expect(amharic()('{count} Active', { count: 3 })).toBe('3 ንቁ');
  });

  it('leaves text without an entry, or already translated, as it is', () => {
    const tx = amharic();
    expect(tx('A value the backend made up')).toBe('A value the backend made up');
    expect(tx('ለNGOዎች')).toBe('ለNGOዎች');
  });

  it('keeps the values of a sentence it has no entry for', () => {
    expect(amharic()('Unknown {name} of 2', { name: 'thing' })).toBe('Unknown thing of 2');
  });
});
