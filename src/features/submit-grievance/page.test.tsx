// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { Provider } from 'react-redux';
import { afterEach, describe, expect, it, vi } from 'vitest';
import en from '../../../messages/en.json';
import { loginThunk, type User } from '@/features/auth/store/authSlice';
import SubmitGrievancePage from './page';
import { makeStore } from './testFixtures';

const { fetchAncestors } = vi.hoisted(() => ({ fetchAncestors: vi.fn() }));
vi.mock('@/features/metadata/api/metadataApi', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/metadata/api/metadataApi')>()),
  fetchAdministrativeAreaAncestors: fetchAncestors,
}));

const pushMock = vi.fn();
const replaceMock = vi.fn();
let currentSearch = '';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: pushMock,
    replace: replaceMock,
  }),
  usePathname: () => '/submit-grievance',
  useSearchParams: () => new URLSearchParams(currentSearch),
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  currentSearch = '';
});

const mockUser: User = {
  email: 'agent@example.com',
  roles: ['Grievance Submitter'],
  full_name: 'Tigist Agent',
  mobile_no: '+251911000000',
  fayda_id: 'ET-FAYDA-111',
  type: 'Individual Farmer',
};

// A phone number the backend would refuse keeps an individual farmer on Step 1; with a complete profile they file from one page.
const incompleteFarmer: User = { ...mockUser, mobile_no: '+251123' };

function renderPage(preloadedUser: User = mockUser) {
  const store = makeStore();
  store.dispatch({
    type: loginThunk.fulfilled.type,
    payload: preloadedUser,
  });

  return render(
    <Provider store={store}>
      <NextIntlClientProvider locale="en" messages={en}>
        <SubmitGrievancePage />
      </NextIntlClientProvider>
    </Provider>
  );
}

describe('SubmitGrievancePage URL step filter', () => {
  it('renders Step 1 by default when no step parameter is present', async () => {
    currentSearch = '';
    renderPage(incompleteFarmer);

    await waitFor(() => {
      expect(screen.getByText('Submitter Identity', { selector: 'h3' })).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Provide essential details about your grievance/).length).toBeGreaterThan(0);
  });

  it('renders Step 2 (Grievance Details) directly when URL has ?step=2', async () => {
    currentSearch = 'step=2';
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Grievance Details', { selector: 'h3' })).toBeInTheDocument();
    });
    expect(screen.getAllByText(/Provide essential details about your grievance/).length).toBeGreaterThan(0);
  });

  it('sends ?step=3 back to Step 2 when the grievance details are still empty', async () => {
    currentSearch = 'step=3';
    renderPage();

    await waitFor(() => {
      expect(screen.getByText('Grievance Details', { selector: 'h3' })).toBeInTheDocument();
    });
    expect(screen.queryByText('Review & Submit', { selector: 'h3' })).not.toBeInTheDocument();
    // A separate effect from the one that renders Step 2 is what calls replace() — waiting
    // for it independently (rather than assuming it already happened by the time the DOM
    // waitFor above resolved) is what makes this deterministic instead of a timing race.
    await waitFor(() => {
      expect(replaceMock).toHaveBeenCalledWith('/submit-grievance?step=2', { scroll: false });
    });
  });
});

describe('SubmitGrievancePage for an individual farmer with a complete profile', () => {
  const area = (area_id: string, level_name: string) => ({ area_id, area_name: level_name, level_name, path_code: area_id });

  it('files from one page once the profile location is in: no stepper, category and type locked, consent and Submit below', async () => {
    currentSearch = '';
    fetchAncestors.mockResolvedValue({
      current: area('W1', 'Woreda'),
      breadcrumbs: [area('R1', 'Region'), area('Z1', 'Zone')],
    });
    renderPage({ ...mockUser, administrative_area: 'W1' });

    expect(await screen.findByText('Grievance Details', { selector: 'h3' })).toBeInTheDocument();
    expect(screen.queryByText('Submitter Identity', { selector: 'h3' })).not.toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Progress' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Save & Continue/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Submit/i })).toBeInTheDocument();
    // The profile supplied the place, so the pickers are not asked for.
    await waitFor(() => expect(document.getElementById('grievance-region')).toBeNull());
  });

  it('files from one page for a farmer whose profile has no location, and does not ask for the place', async () => {
    currentSearch = '';
    renderPage();

    expect(await screen.findByText('Grievance Details', { selector: 'h3' })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Progress' })).not.toBeInTheDocument();
    expect(document.getElementById('grievance-region')).toBeNull();
    expect(screen.getByRole('button', { name: /Submit/i })).toBeInTheDocument();
  });
});

describe('SubmitGrievancePage for a registered NGO', () => {
  const ngoUser: User = {
    email: 'test_ngo@gmail.com',
    roles: ['Grievance Submitter'],
    full_name: 'Test NGO',
    mobile_no: '+251987654312',
    phone_number: '987654312',
    country_code: '+251',
    type: 'NGO',
    organisation: {
      id: 'ORG-02216',
      legalName: 'Test NGO Org',
      brandName: 'NGO Org',
      orgType: 'NGO',
      entityType: 'International NGO',
      registrationNumber: '1234567890',
      representativeName: 'Test NGO',
      status: 'In Review',
      statusReason: null,
      canFile: false,
    },
  };

  it("opens Step 1 as the organisation: its details filled in and the submitter type fixed to NGO", async () => {
    renderPage(ngoUser);

    expect(await screen.findByLabelText(/^Organisation Name/)).toHaveValue('Test NGO Org');
    expect(screen.getByLabelText(/^Registration Number/)).toHaveValue('1234567890');
    expect(screen.getByLabelText(/^Authorised Representative/)).toHaveValue('Test NGO');
    expect(screen.getByLabelText(/^Contact Email ID/)).toHaveValue('test_ngo@gmail.com');
    // The type comes from the verified registration, so it cannot be switched to another.
    expect(screen.getByRole('combobox', { name: /Submitter Type/ })).toBeDisabled();
  });

  it("also fills the representative's Fayda ID, which the account got at sign-up", async () => {
    renderPage({ ...ngoUser, fayda_id: '6557092147530500' });

    await screen.findByLabelText(/^Organisation Name/);
    expect(document.getElementById('si-representativeFaydaId')).toBeInTheDocument();
    // masked on screen by default, like every national-ID field (jsdom cannot mask with CSS, so it uses the safe password fallback)
    expect(document.getElementById('si-representativeFaydaId')).toHaveAttribute('type', 'password');
    expect(document.getElementById('si-representativeFaydaId')).toHaveValue('6557092147530500');
  });

  it('tells an organisation that is still In Review it cannot submit yet', async () => {
    renderPage(ngoUser);
    expect(await screen.findByText('Your organisation is awaiting verification')).toBeInTheDocument();
  });

  it('holds back an NGO or FPO account that has not registered its organisation, pointing it to the right screen', async () => {
    const { organisation: _registered, ...unregistered } = ngoUser;
    void _registered;
    const first = renderPage(unregistered);
    expect(await screen.findByText('Register your organisation first')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Register your organisation' })).toHaveAttribute('href', '/ngo');
    first.unmount();

    renderPage({ ...unregistered, type: 'FPO' });
    expect(await screen.findByRole('link', { name: 'Register your organisation' })).toHaveAttribute('href', '/fpo');
  });

  it('shows no such notice, and fixes the type and channel, for an individual farmer', async () => {
    renderPage(incompleteFarmer);
    await screen.findByText('Submitter Identity', { selector: 'h3' });
    expect(screen.queryByText('Your organisation is awaiting verification')).not.toBeInTheDocument();
    expect(screen.queryByText('Register your organisation first')).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /Submitter Type/ })).toBeDisabled();
    expect(screen.getByRole('combobox', { name: /Submission Channel/ })).toBeDisabled();
  });
});

describe('SubmitGrievancePage Step 1 prefill from /auth/me', () => {
  const channels = {
    submitterOptions: {
      submitter_types: [
        { type_name: 'Individual Farmer', code: 'IND', description: 'Farmer' },
        { type_name: 'Development Agent', code: 'DA', description: '' },
      ],
      submission_types: [
        { type_name: 'IVR Helpline', code: 'IVR', description: '' },
        { type_name: 'Web Portal', code: 'WEB', description: '' },
      ],
      preferred_languages: [],
      service_categories: [],
      grievance_types: [],
    },
  };

  function renderWithUser(user: User) {
    const store = makeStore(channels);
    store.dispatch({ type: loginThunk.fulfilled.type, payload: user });
    return render(
      <Provider store={store}>
        <NextIntlClientProvider locale="en" messages={en}>
          <SubmitGrievancePage />
        </NextIntlClientProvider>
      </Provider>
    );
  }

  const field = (id: string) => document.getElementById(id) as HTMLInputElement;

  it('shows the type and Fayda ID the account was registered with, on the web portal, with nothing in localStorage', async () => {
    localStorage.clear();
    renderWithUser({
      ...incompleteFarmer,
      fayda_id: '6557092147530500',
      submitter_type: 'Individual Farmer',
      submission_channel: 'IVR Helpline',
    });

    await waitFor(() => expect(field('submitter-type')).toHaveValue('Individual Farmer'));
    expect(field('submission-channel')).toHaveValue('Web Portal');
    expect(field('si-faydaId')).toHaveValue('6557092147530500');
  });

  it('falls back to Web Portal when the account has no channel, and leaves a missing Fayda ID editable', async () => {
    renderWithUser({ ...incompleteFarmer, fayda_id: undefined, submitter_type: 'Individual Farmer', submission_channel: undefined });

    await waitFor(() => expect(field('submission-channel')).toHaveValue('Web Portal'));
    expect(field('si-faydaId')).toHaveValue('');
    expect(field('si-faydaId')).toBeEnabled();

    fireEvent.change(field('si-faydaId'), { target: { value: '1234567890123456' } });
    expect(field('si-faydaId')).toHaveValue('1234567890123456');
  });

  it('makes the details the profile supplied read-only for an individual farmer, and leaves a missing one editable and required', async () => {
    renderWithUser({
      ...incompleteFarmer,
      email: 'tigist@example.com',
      fayda_id: undefined,
      submitter_type: 'Individual Farmer',
      submission_channel: 'Web Portal',
    });
    await waitFor(() => expect(field('si-fullName')).toHaveValue('Tigist Agent'));

    expect(field('si-fullName')).toHaveAttribute('readonly');
    expect(field('si-email')).toHaveAttribute('readonly');
    expect(screen.getByText('Full Name', { selector: 'label' }).textContent).not.toContain('*');

    expect(field('si-faydaId')).not.toHaveAttribute('readonly');
    expect(screen.getByText('Fayda ID', { selector: 'label' }).textContent).toContain('*');

    // Typing into the empty field does not turn it read-only part-way through.
    fireEvent.change(field('si-faydaId'), { target: { value: '1234567890123456' } });
    expect(field('si-faydaId')).not.toHaveAttribute('readonly');
  });

  it('leaves a profile value the backend would refuse editable, so the farmer can correct it', async () => {
    renderWithUser({
      ...mockUser,
      mobile_no: '+251123',
      submitter_type: 'Individual Farmer',
      submission_channel: 'Web Portal',
    });
    await waitFor(() => expect(field('si-fullName')).toHaveValue('Tigist Agent'));

    expect(field('si-fullName')).toHaveAttribute('readonly');
    expect(screen.getByLabelText(/Contact Number/)).toBeEnabled();
    expect(screen.getByText('Contact Number', { selector: 'label' }).textContent).toContain('*');
  });

  it('locks the channel to the web portal for an individual farmer', async () => {
    renderWithUser({ ...incompleteFarmer, submission_channel: 'Web Portal' });
    await waitFor(() => expect(field('submission-channel')).toHaveValue('Web Portal'));

    expect(screen.getByRole('combobox', { name: /Submission Channel/ })).toBeDisabled();
  });

  it("fixes a Development Agent's type and channel, and leaves the farmer's details to fill in", async () => {
    renderWithUser({
      ...mockUser,
      type: 'Development Agent',
      submitter_type: 'Development Agent',
      submission_channel: 'Development Agent Assisted',
    });
    await waitFor(() => expect(field('submitter-type')).toHaveValue('Development Agent'));

    expect(field('submission-channel')).toHaveValue('Web Portal');
    expect(screen.getByRole('combobox', { name: /Submitter Type/ })).toBeDisabled();
    expect(screen.getByRole('combobox', { name: /Submission Channel/ })).toBeDisabled();

    // The details are the farmer's, not the agent's own: blank and editable.
    expect(field('si-farmerName')).toHaveValue('');
    expect(field('si-farmerName')).not.toHaveAttribute('readonly');
    fireEvent.change(field('si-farmerName'), { target: { value: 'Abebe Kebede' } });
    expect(field('si-farmerName')).toHaveValue('Abebe Kebede');
  });
});
