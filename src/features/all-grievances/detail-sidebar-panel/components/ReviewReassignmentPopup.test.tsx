// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { NextIntlClientProvider } from 'next-intl';
import type { ReactElement } from 'react';
import messages from '../../../../../messages/en.json';
import type { ChangeRequestData } from '../../types';
import { ReviewReassignmentPopup } from './ReviewReassignmentPopup';
import { ReviewDeferralPopup } from './ReviewDeferralPopup';

const renderWithIntl = (ui: ReactElement) =>
  render(ui, {
    wrapper: ({ children }) => (
      <NextIntlClientProvider locale="en" messages={messages}>
        {children}
      </NextIntlClientProvider>
    ),
  });

const request = { name: 'CR-1', reason: 'Wrong department', requested_by: 'officer@example.com' } as ChangeRequestData;

afterEach(cleanup);

describe.each([
  ['ReviewReassignmentPopup', (onDecide: () => Promise<void>) => (
    <ReviewReassignmentPopup request={request} onClose={vi.fn()} onDecide={onDecide} />
  )],
  ['ReviewDeferralPopup', (onDecide: () => Promise<void>) => (
    <ReviewDeferralPopup request={request} timelineData={null} onClose={vi.fn()} onDecide={onDecide} />
  )],
])('%s rejection', (_name, build) => {
  it('explains the 20-character rule instead of staying inert, and does not submit', () => {
    const onDecide = vi.fn().mockResolvedValue(undefined);
    renderWithIntl(build(onDecide));

    const reject = screen.getByRole('button', { name: /Reject/i });
    expect(reject).toBeEnabled();
    fireEvent.click(reject);

    expect(screen.getByText(messages.reviewPopups.rejectNeedsReason)).toBeInTheDocument();
    expect(onDecide).not.toHaveBeenCalled();
  });

  it('submits a rejection once the comment is long enough', async () => {
    const onDecide = vi.fn().mockResolvedValue(undefined);
    renderWithIntl(build(onDecide));

    fireEvent.change(screen.getByRole('textbox'), { target: { value: 'This should stay with the current department.' } });
    fireEvent.click(screen.getByRole('button', { name: /Reject/i }));

    await waitFor(() => expect(onDecide).toHaveBeenCalledWith('Rejected', 'This should stay with the current department.'));
  });
});
