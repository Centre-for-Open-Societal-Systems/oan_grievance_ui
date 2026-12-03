/** @vitest-environment jsdom */
import { describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Provider } from 'react-redux';
import en from '../../../../messages/en.json';
import { makeStore } from '@/store';
import { AreaSelect, byShownName } from './AreaSelect';

function kebele(area_id: string, area_name: string) {
  return { area_id, area_name, code: area_id, path_code: `ET.ET04.ET0401.${area_id}`, level_name: 'Kebele', parent_administrative_area: 'ET0401', is_group: 0, depth: 5 };
}

vi.mock('@/features/metadata/api/metadataApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/metadata/api/metadataApi')>()),
  // In the service's order: by the stored name, sort numbers first.
  fetchAdministrativeAreas: vi.fn().mockResolvedValue({
    areas: [kebele('K1', '01 Haleku'), kebele('K2', '02 Durka'), kebele('K3', '(eyela)'), kebele('K4', 'dibi Cherie'), kebele('K5', 'Kiregebeya')],
    count: 5,
    level_name: 'Kebele',
    parent: null,
  }),
}));

describe('byShownName', () => {
  it('sorts A-Z by the shown name, ignoring case and leading punctuation', () => {
    const labels = ['Kiregebeya', '(eyela)', 'Haleku', 'dibi Cherie', 'Durka'].map((label) => ({ label }));
    expect(labels.sort(byShownName('en')).map((option) => option.label)).toEqual(['dibi Cherie', 'Durka', '(eyela)', 'Haleku', 'Kiregebeya']);
  });

  it('puts number runs in numeric order', () => {
    const labels = ['Kebele 10', 'Kebele 2', 'Kebele 1'].map((label) => ({ label }));
    expect(labels.sort(byShownName('en')).map((option) => option.label)).toEqual(['Kebele 1', 'Kebele 2', 'Kebele 10']);
  });

  it('collates by the locale it is given, not the runtime default', () => {
    // Swedish sorts Ä after Z; English sorts it with the A's.
    const labels = () => ['Zeta', 'Äta'].map((label) => ({ label }));
    expect(labels().sort(byShownName('en')).map((option) => option.label)).toEqual(['Äta', 'Zeta']);
    expect(labels().sort(byShownName('sv')).map((option) => option.label)).toEqual(['Zeta', 'Äta']);
  });
});

describe('AreaSelect', () => {
  it('lists the areas A-Z by the name shown, not in the service order of the stored names', async () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <Provider store={makeStore()}>
          <AreaSelect id="kebele" level="Kebele" onChange={vi.fn()} />
        </Provider>
      </NextIntlClientProvider>
    );

    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(5));
    expect(screen.getAllByRole('option').map((option) => option.textContent?.trim())).toEqual([
      'dibi Cherie',
      'Durka',
      '(eyela)',
      'Haleku',
      'Kiregebeya',
    ]);
  });
});
