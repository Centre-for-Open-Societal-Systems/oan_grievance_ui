// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import messages from '../../../../../messages/en.json';
import type { ChangeRequestData } from '../../types';
import { ReviewDeferralPopup } from './ReviewDeferralPopup';

const renderWithIntl = (ui: ReactElement) =>
  render(ui, { wrapper: ({ children }) => <NextIntlClientProvider locale="en" messages={messages}>{children}</NextIntlClientProvider> });

afterEach(cleanup);

const request = {
  name: 'CR-0001',
  requested_by: 'officer@example.com',
  reason: 'Waiting on the lab results before we can respond.',
  subject: 'Defer SLA by 7 days',
  requested_at: '2026-11-20T09:00:00Z',
} as ChangeRequestData;

describe('ReviewDeferralPopup', () => {
  it('keeps Reject off until the comment is long enough, and says how much is needed', () => {
    renderWithIntl(<ReviewDeferralPopup request={request} timelineData={null} onClose={vi.fn()} onDecide={vi.fn()} />);

    const reject = screen.getByRole('button', { name: /Reject/i });
    expect(reject).toBeDisabled();

    fireEvent.change(screen.getByLabelText(/Your comments/i), { target: { value: 'too short' } });
    expect(reject).toBeDisabled();
    expect(screen.getByText(/at least 20 characters/i)).toBeInTheDocument();
  });

  it('rejects with the comment once it is long enough', async () => {
    const onDecide = vi.fn().mockResolvedValue(undefined);
    renderWithIntl(<ReviewDeferralPopup request={request} timelineData={null} onClose={vi.fn()} onDecide={onDecide} />);

    fireEvent.change(screen.getByLabelText(/Your comments/i), {
      target: { value: 'Please respond within the original deadline.' },
    });
    const reject = screen.getByRole('button', { name: /Reject/i });
    expect(reject).toBeEnabled();
    fireEvent.click(reject);

    await waitFor(() => expect(onDecide).toHaveBeenCalledWith('Rejected', 'Please respond within the original deadline.'));
  });

  it('shows the error and lets the approver try again when the rejection fails', async () => {
    const onDecide = vi.fn().mockRejectedValue(new Error('Approval Not Permitted'));
    renderWithIntl(<ReviewDeferralPopup request={request} timelineData={null} onClose={vi.fn()} onDecide={onDecide} />);

    fireEvent.change(screen.getByLabelText(/Your comments/i), {
      target: { value: 'Please respond within the original deadline.' },
    });
    fireEvent.click(screen.getByRole('button', { name: /Reject/i }));

    expect(await screen.findByText('Approval Not Permitted')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Reject/i })).toBeEnabled();
  });
});
