/** @vitest-environment jsdom */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Provider } from 'react-redux';
import en from '../../../../messages/en.json';
import { makeStore } from '@/store';
import { EditNodalOfficerModal } from './EditNodalOfficerModal';
import { fetchOfficers, updateOfficer } from '../api/officerApi';
import { fetchAdministrativeAreas } from '@/features/metadata/api/metadataApi';
import type { Officer } from '../data/officers';

vi.mock('../api/officerApi', () => ({
  updateOfficer: vi.fn().mockResolvedValue({ officer: { name: 'tigist@example.et' } }),
  resetTemporaryPassword: vi.fn(),
  fetchOfficers: vi.fn().mockResolvedValue({ officers: [], pagination: { total_count: 0 } }),
  fetchServiceCategoryNames: vi.fn().mockResolvedValue(['Inputs', 'Markets']),
  fetchGrievanceTypeNames: vi.fn().mockResolvedValue(['Seed quality']),
}));

vi.mock('../api/positionApi', () => ({
  fetchPositions: vi.fn().mockResolvedValue({
    positions: [{ position_id: 'P1', position_title: 'Crop DA', designation: 'Crop DA', active: true, holders: 0 }],
    total: 1,
  }),
}));

vi.mock('@/features/metadata/api/metadataApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/metadata/api/metadataApi')>()),
  fetchAdministrativeAreas: vi.fn().mockResolvedValue({ areas: [], count: 0, level_name: 'Kebele', parent: null }),
}));

const OFFICER: Officer = {
  id: 'tigist@example.et',
  name: 'Tigist Alemu',
  status: 'Active',
  roleTitle: 'Kebele Nodal Officer',
  department: '-',
  email: 'tigist@example.et',
  phone: '+251911000000',
  region: 'Kebele 01',
  regionId: 'kebele-1',
  tags: ['Inputs'],
  assigned: 0,
  resolved: 0,
  avgTimeDays: 0,
  resolutionRate: 0,
  avatarInitials: 'TA',
  avatarBg: '',
  avatarColor: '',
  mustChangePassword: false,
  reportsTo: null,
  reportsToName: null,
  designation: null,
};

function renderModal(props: Partial<Parameters<typeof EditNodalOfficerModal>[0]> = {}) {
  const onSaved = vi.fn();
  const onClose = vi.fn();
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <Provider store={makeStore()}>
        <EditNodalOfficerModal
          isOpen
          onClose={onClose}
          onSaved={onSaved}
          officer={OFFICER}
          role="Officer"
          level="nodal_officer"
          areaLevel="Kebele"
          tabLabel="Kebele Nodal Officer"
          {...props}
        />
      </Provider>
    </NextIntlClientProvider>
  );
  return { onSaved, onClose };
}

describe('EditNodalOfficerModal', () => {
  afterEach(() => vi.clearAllMocks());

  it('shows the account read-only, with no name, email or phone to type', () => {
    renderModal();
    expect(screen.getByText('Tigist Alemu')).toBeInTheDocument();
    expect(screen.getByText(/tigist@example.et/)).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('Enter Full Name')).toBeNull();
    expect(screen.queryByPlaceholderText('Enter Phone Number')).toBeNull();
  });

  it('offers the designations and the officer\'s own level of area, seeded with where they sit', async () => {
    renderModal();
    expect(await screen.findByText('Designation')).toBeInTheDocument();
    expect(screen.getByText('Kebele')).toBeInTheDocument();
    expect(screen.queryByText('Region')).toBeNull();
  });

  it('saves the change without re-sending the account\'s own details', async () => {
    const { onSaved, onClose } = renderModal();
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(updateOfficer).toHaveBeenCalled());
    const payload = vi.mocked(updateOfficer).mock.calls[0]?.[1];
    expect(payload).toMatchObject({ status: 'Active', service_categories: ['Inputs'] });
    expect(payload).not.toHaveProperty('full_name');
    expect(payload).not.toHaveProperty('phone');
    expect(payload).not.toHaveProperty('region');
    expect(onSaved).toHaveBeenCalled();
    expect(onClose).toHaveBeenCalled();
  });

  it('will not save with every category cleared', async () => {
    renderModal();
    fireEvent.click(await screen.findByRole('button', { name: 'Remove Inputs' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Select at least one service category.')).toBeInTheDocument();
    expect(updateOfficer).not.toHaveBeenCalled();
  });

  it('does not save while a chosen category has not been added with +', async () => {
    renderModal();
    fireEvent.click(await screen.findByRole('button', { name: 'Service Category' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Markets' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(await screen.findByText('Press + to add the chosen category.')).toBeInTheDocument();
    expect(updateOfficer).not.toHaveBeenCalled();
  });

  it('adds a category from the dropdowns and saves it with the existing ones', async () => {
    renderModal();
    fireEvent.click(await screen.findByRole('button', { name: 'Service Category' }));
    fireEvent.click(await screen.findByRole('option', { name: 'Markets' }));
    fireEvent.click(screen.getByRole('button', { name: 'Add this category' }));
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }));

    await waitFor(() => expect(updateOfficer).toHaveBeenCalled());
    expect(vi.mocked(updateOfficer).mock.calls[0]?.[1]).toMatchObject({ service_categories: ['Inputs', 'Markets'] });
  });

  describe('Reports To', () => {
    const KEBELE_LIST = {
      areas: [{ area_id: 'K1', area_name: 'Dibi Cherie', code: 'K1', path_code: 'ET.ET04.ET0401.K1', level_name: 'Kebele', parent_administrative_area: 'ET0401', is_group: 0, depth: 5 }],
      count: 1,
      level_name: 'Kebele',
      parent: null,
    };
    const NO_OFFICERS = { officers: [], pagination: { total_count: 0 } } as unknown as Awaited<ReturnType<typeof fetchOfficers>>;
    const ONE_OFFICER = {
      officers: [{ name: 'woreda@example.et', full_name: 'Birtukan Desta' }],
      pagination: { total_count: 1 },
    } as unknown as Awaited<ReturnType<typeof fetchOfficers>>;
    const SUPERVISED = { supervisorLevel: 'senior_nodal_officer', supervisorLabel: 'Woreda Nodal Officer' } as const;
    const reportsToButton = () => screen.getByRole('button', { name: 'Reports To (Woreda Nodal Officer)' });

    afterEach(() => {
      vi.mocked(fetchAdministrativeAreas).mockResolvedValue({ areas: [], count: 0, level_name: 'Kebele', parent: null });
      vi.mocked(fetchOfficers).mockResolvedValue(NO_OFFICERS);
    });

    it('keeps the current supervisor, disabled, until another location is picked, then says when nobody covers it', async () => {
      vi.mocked(fetchAdministrativeAreas).mockResolvedValue(KEBELE_LIST);
      renderModal(SUPERVISED);

      expect(reportsToButton()).toBeDisabled();
      expect(reportsToButton()).toHaveTextContent('Keep current supervisor');

      fireEvent.click(await screen.findByRole('option', { name: 'Dibi Cherie' }));
      await waitFor(() => expect(reportsToButton()).toHaveTextContent('No Woreda Nodal Officer covers this location and these categories'));
      expect(reportsToButton()).toBeDisabled();
      expect(fetchOfficers).toHaveBeenCalledWith(
        expect.objectContaining({ level: 'senior_nodal_officer', region: 'ET.ET04.ET0401', service_category: 'Inputs' }),
        expect.anything()
      );
    });

    it('asks for a category first, and does not list supervisors for none', async () => {
      vi.mocked(fetchAdministrativeAreas).mockResolvedValue(KEBELE_LIST);
      vi.mocked(fetchOfficers).mockResolvedValue(ONE_OFFICER);
      renderModal(SUPERVISED);

      fireEvent.click(await screen.findByRole('button', { name: 'Remove Inputs' }));
      fireEvent.click(await screen.findByRole('option', { name: 'Dibi Cherie' }));

      await waitFor(() => expect(reportsToButton()).toHaveTextContent('Add a service category first'));
      expect(reportsToButton()).toBeDisabled();
      expect(fetchOfficers).not.toHaveBeenCalled();
    });

    it('enables the field once an officer of the rung above covers the location and categories', async () => {
      vi.mocked(fetchAdministrativeAreas).mockResolvedValue(KEBELE_LIST);
      vi.mocked(fetchOfficers).mockResolvedValue(ONE_OFFICER);
      renderModal(SUPERVISED);

      fireEvent.click(await screen.findByRole('option', { name: 'Dibi Cherie' }));

      await waitFor(() => expect(reportsToButton()).toBeEnabled());
      expect(reportsToButton()).toHaveTextContent('Optional — officers in this area');
      fireEvent.click(reportsToButton());
      expect(screen.getByRole('option', { name: 'Birtukan Desta' })).toBeInTheDocument();
    });

    it('says the officers could not be loaded, rather than that there are none, and loads them again on Try again', async () => {
      vi.mocked(fetchAdministrativeAreas).mockResolvedValue(KEBELE_LIST);
      vi.mocked(fetchOfficers).mockRejectedValueOnce(new Error('network down'));
      vi.mocked(fetchOfficers).mockResolvedValueOnce(ONE_OFFICER);
      renderModal(SUPERVISED);

      fireEvent.click(await screen.findByRole('option', { name: 'Dibi Cherie' }));

      await waitFor(() => expect(reportsToButton()).toHaveTextContent('Could not load officers'));
      expect(reportsToButton()).toBeDisabled();

      fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
      await waitFor(() => expect(reportsToButton()).toBeEnabled());
      expect(screen.queryByRole('button', { name: 'Try again' })).not.toBeInTheDocument();
    });
  });
});
