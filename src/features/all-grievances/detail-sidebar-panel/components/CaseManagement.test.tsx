// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import messages from '../../../../../messages/en.json';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { CaseManagement } from './CaseManagement';
import { useGrievanceOptions } from '@/features/metadata/hooks/useMetadata';
import { metadataReducer, type MetadataState } from '@/features/metadata/store/metadataSlice';
import type { GrievanceTimelineData } from '../../types';

vi.mock('@/features/metadata/hooks/useMetadata', () => ({
  useRoleLevelNames: vi.fn().mockReturnValue(
    new Map([
      ['nodal_officer', 'Kebele Nodal Officer'],
      ['senior_nodal_officer', 'Woreda Nodal Officer'],
    ])
  ),
  useGrievanceOptions: vi.fn().mockReturnValue({
    data: {
      departments: [],
      officers: [],
      grievance_types: [],
      statuses: [],
      service_categories: [],
    },
    isLoading: false,
    error: null,
    refetch: vi.fn(),
  }),
}));

afterEach(cleanup);

const mockTimelineData: GrievanceTimelineData = {
  ticket_number: 'ET14IN000012026',
  status: 'In Progress',
  escalated: false,
  service_category: 'Seeds',
  assignment: {
    department: 'Inputs Supply & Distribution Agency',
    assigned_to: 'Tigist Alemu',
    assigned_to_name: 'Tigist Alemu',
  },
};

const mockCategories = [
  { category_name: 'Seeds' },
  { category_name: 'Credit' },
  { category_name: 'Market Access' },
] as unknown as NonNullable<MetadataState['grievanceOptions']>['service_categories'];

function renderWithStore(ui: React.ReactElement, categories = mockCategories, user: object | null = null) {
  const initialMetadataState: MetadataState = {
    submitterOptions: null,
    submitterOptionsStatus: 'idle',
    submitterOptionsError: null,
    grievanceOptions: {
      departments: [],
      submission_channels: [],
      service_categories: categories,
      grievance_types: [],
      statuses: [],
    },
    grievanceOptionsStatus: 'succeeded',
    grievanceOptionsError: null,
  };

  const store = configureStore({
    reducer: {
      metadata: metadataReducer,
      auth: (state: { user: object | null } = { user }) => state,
    },
    preloadedState: {
      metadata: initialMetadataState,
    },
  });
  // `wrapper` (not wrapping `ui` inline) so a test's rerender() keeps the Provider.
  return render(ui, { wrapper: ({ children }) => (
      <NextIntlClientProvider locale="en" messages={messages}>
        <Provider store={store}>{children}</Provider>
      </NextIntlClientProvider>
    ) });
}

describe('CaseManagement', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
    // jsdom doesn't implement scrollIntoView, which AnimatedSelect calls on the highlighted option.
    Element.prototype.scrollIntoView = vi.fn();
  });

  it('renders nothing when canManageCase is false', () => {
    const { container } = renderWithStore(
      <CaseManagement
        canManageCase={false}
        timelineData={mockTimelineData}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it('renders category and case management header', () => {
    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={mockTimelineData}
      />
    );

    expect(screen.getByText('Case Management')).toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('Seeds');
  });

  it('scopes officer options to the current ticket number', async () => {
    const { useGrievanceOptions } = await import('@/features/metadata/hooks/useMetadata');
    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={mockTimelineData}
      />
    );

    expect(useGrievanceOptions).toHaveBeenCalledWith(
      { service_category: 'Seeds', ticket_number: 'ET14IN000012026' },
      { skip: false }
    );
  });

  it('shows each officer with their designation', () => {
    const officer = (user_id: string, full_name: string, role_level: string) => ({
      user_id,
      full_name,
      role_level,
      is_primary: true,
    });
    const options = {
      departments: [],
      submission_channels: [],
      grievance_types: [],
      statuses: [],
      service_categories: [],
      officers: [
        officer('abebe@moa.gov.et', 'Abebe Kebede', 'nodal_officer'),
        officer('kaleb@moa.gov.et', 'Kaleb Tola', 'senior_nodal_officer'),
        officer('sara@moa.gov.et', 'Sara Bekele', 'unknown_level'),
      ],
    };
    vi.mocked(useGrievanceOptions).mockReturnValue({
      data: options,
      isLoading: false,
      error: null,
      refetch: vi.fn(),
    });

    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={{
          ...mockTimelineData,
          assignment: { ...mockTimelineData.assignment, level_name: 'Zonal Head' },
        }}
      />
    );
    fireEvent.click(screen.getByRole('combobox', { name: /Officer/ }));

    expect(screen.getByRole('option', { name: 'Tigist Alemu (Zonal Head)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Abebe Kebede (Kebele Nodal Officer)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Kaleb Tola (Woreda Nodal Officer)' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Sara Bekele' })).toBeInTheDocument();
  });

  it('shows message when saving without changes', async () => {
    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={mockTimelineData}
        onReassign={vi.fn()}
      />
    );

    const saveBtn = screen.getByRole('button', { name: /Save Changes/i });
    fireEvent.click(saveBtn);

    await waitFor(() => {
      expect(screen.getByText(/No changes to save/i)).toBeInTheDocument();
    });
  });

  it('shows justification and calls onReassign when category is modified', async () => {
    const onReassign = vi.fn().mockResolvedValue({
      ticket_number: 'ET14IN000012026',
      status: 'Assigned',
      change_request: {
        status: 'Pending',
      },
    });

    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={mockTimelineData}
        onReassign={onReassign}
      />
    );

    // Open Category combobox from the keyboard, then pick Credit
    const combobox = screen.getByRole('combobox', { name: 'Category' });
    combobox.focus();
    fireEvent.keyDown(combobox, { key: 'ArrowDown' });
    fireEvent.click(screen.getByRole('option', { name: 'Credit' }));

    // Reassignment justification box should appear
    expect(screen.getByText('Reassignment Justification')).toBeInTheDocument();
    expect(
      screen.getByText(/Junior officer reassignment requests will be routed to your supervisor/i)
    ).toBeInTheDocument();

    const reasonInput = screen.getByPlaceholderText(/Provide justification for routing to this category/i);
    fireEvent.change(reasonInput, { target: { value: 'Dispute relates to farmer credit facility' } });

    // Click Submit Reassignment Request button
    const submitBtn = screen.getByRole('button', { name: /Submit Reassignment Request/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(onReassign).toHaveBeenCalledWith({
        target_category: 'Credit',
        reason: 'Dispute relates to farmer credit facility',
      });
      expect(
        screen.getByText(/Reassignment request submitted \(pending supervisor approval\)/i)
      ).toBeInTheDocument();
    });
  });

  describe('link and PIN sent to the submitter (STG-528)', () => {
    const guestLinkSent = messages.caseDetail.guestLinkSent;

    const reassignToCredit = async (guest_access_issued?: boolean) => {
      const onReassign = vi.fn().mockResolvedValue({
        ticket_number: 'ET14IN000012026',
        status: 'Assigned',
        change_request: { status: 'Approved' },
        guest_access_issued,
      });
      renderWithStore(
        <CaseManagement canManageCase={true} timelineData={mockTimelineData} onReassign={onReassign} />
      );
      const combobox = screen.getByRole('combobox', { name: 'Category' });
      combobox.focus();
      fireEvent.keyDown(combobox, { key: 'ArrowDown' });
      fireEvent.click(screen.getByRole('option', { name: 'Credit' }));
      fireEvent.click(screen.getByRole('button', { name: /Submit Reassignment Request/i }));
      await waitFor(() => expect(screen.getByText(/Case reassigned to Credit/i)).toBeInTheDocument());
    };

    it('tells the officer when the reassignment sent the submitter a link and PIN', async () => {
      await reassignToCredit(true);
      expect(screen.getByText(new RegExp(guestLinkSent))).toBeInTheDocument();
    });

    it('says nothing about a link when none was sent', async () => {
      await reassignToCredit(false);
      expect(screen.queryByText(new RegExp(guestLinkSent))).not.toBeInTheDocument();
    });

    it('says nothing about a link when the answer does not carry the field', async () => {
      await reassignToCredit(undefined);
      expect(screen.queryByText(new RegExp(guestLinkSent))).not.toBeInTheDocument();
    });

    it('tells the approver when approving the request sent the link and PIN', async () => {
      const timeline: GrievanceTimelineData = {
        ...mockTimelineData,
        assignment: {
          ...mockTimelineData.assignment,
          active_reassignment_request: {
            name: 'GR-CHG-00092',
            ticket_number: 'ET14IN000012026',
            subject: 'Reassignment',
            status: 'Pending',
            requested_by: 'Abebe Kebede',
            pending_with: 'Kaleb Tola',
            pending_with_id: 'kaleb@iam.internal',
            changes: [],
            trail: [],
          },
        },
      };
      const onDecideReassignment = vi.fn().mockResolvedValue({ guest_access_issued: true });
      renderWithStore(
        <CaseManagement
          canManageCase={true}
          timelineData={timeline}
          onDecideReassignment={onDecideReassignment}
        />,
        mockCategories,
        { user_id: 'kaleb@iam.internal' },
      );
      fireEvent.click(screen.getByRole('button', { name: 'Review Request' }));
      fireEvent.click(screen.getByRole('button', { name: messages.reviewPopups.approve }));
      await waitFor(() => expect(screen.getByText(guestLinkSent)).toBeInTheDocument());
      expect(onDecideReassignment).toHaveBeenCalledWith('GR-CHG-00092', 'Approved', '');
    });
  });

  it('renders read-only category and officer without edit controls when status is terminal', () => {
    const closedTimeline: GrievanceTimelineData = {
      ...mockTimelineData,
      status: 'Closed',
    };

    renderWithStore(
      <CaseManagement
        canManageCase={true}
        timelineData={closedTimeline}
      />
    );

    expect(screen.getByText('Case Management')).toBeInTheDocument();
    expect(screen.getByText('Seeds')).toBeInTheDocument();
    expect(screen.getByText('Tigist Alemu')).toBeInTheDocument();
    expect(screen.getByText(/cannot be reassigned/i)).toBeInTheDocument();
    expect(screen.queryByRole('combobox', { name: 'Category' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Save Changes/i })).not.toBeInTheDocument();
  });

  describe('pending reassignment approver', () => {
    const withRequest = (pending_with_id?: string | null): GrievanceTimelineData => ({
      ...mockTimelineData,
      assignment: {
        ...mockTimelineData.assignment,
        active_reassignment_request: {
          name: 'GR-CHG-00091',
          ticket_number: 'ET14IN000012026',
          subject: 'Reassignment',
          status: 'Pending',
          requested_by: 'Abebe Kebede',
          pending_with: 'Kaleb Tola',
          pending_with_id,
          changes: [],
          trail: [],
        },
      },
    });
    // The login email differs from the account id, as it does for officers with a login address.
    const officer = { email: 'kaleb.tola@moa.gov.et', user_id: 'kaleb@iam.internal' };

    it('offers review when pending_with_id matches the account id, not the login email', () => {
      renderWithStore(
        <CaseManagement canManageCase={true} timelineData={withRequest('kaleb@iam.internal')} />,
        mockCategories,
        officer,
      );
      expect(screen.getByRole('button', { name: 'Review Request' })).toBeInTheDocument();
    });

    it('offers view only when the request is pending with someone else', () => {
      renderWithStore(
        <CaseManagement canManageCase={true} timelineData={withRequest('someone@iam.internal')} />,
        mockCategories,
        officer,
      );
      expect(screen.getByRole('button', { name: 'View Request' })).toBeInTheDocument();
    });

    it('offers view only when the user has no account id, even if pending_with_id is also missing', () => {
      renderWithStore(
        <CaseManagement canManageCase={true} timelineData={withRequest(undefined)} />,
        mockCategories,
        { email: 'kaleb.tola@moa.gov.et' },
      );
      expect(screen.getByRole('button', { name: 'View Request' })).toBeInTheDocument();
    });
  });
});
