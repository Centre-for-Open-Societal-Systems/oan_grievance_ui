// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../messages/en.json';
import { LanguageSelector } from './LanguageSelector';

const refresh = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ refresh }) }));

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  refresh.mockReset();
});

function openMenu() {
  render(
    <NextIntlClientProvider locale="en" messages={messages}>
      <LanguageSelector />
    </NextIntlClientProvider>
  );
  fireEvent.click(screen.getByRole('button', { name: 'Language, English' }));
}

describe('LanguageSelector', () => {
  it('offers every language the app has messages for', () => {
    openMenu();
    expect(screen.getAllByRole('menuitemradio').map((item) => item.textContent)).toEqual([
      'English',
      'አማርኛ',
      'Afaan Oromoo',
    ]);
  });

  it('saves the chosen language and re-renders the page', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true });
    vi.stubGlobal('fetch', fetchMock);
    openMenu();

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'አማርኛ' }));

    await waitFor(() => expect(refresh).toHaveBeenCalledOnce());
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/locale',
      expect.objectContaining({ method: 'POST', body: JSON.stringify({ locale: 'am' }) })
    );
  });

  it('does not refresh when the server refuses the change', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: false });
    vi.stubGlobal('fetch', fetchMock);
    openMenu();

    fireEvent.click(screen.getByRole('menuitemradio', { name: 'Afaan Oromoo' }));

    await waitFor(() => expect(fetchMock).toHaveBeenCalledOnce());
    expect(refresh).not.toHaveBeenCalled();
  });
});
