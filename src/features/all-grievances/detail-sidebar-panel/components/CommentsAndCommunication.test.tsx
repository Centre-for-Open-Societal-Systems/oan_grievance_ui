// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../../../../messages/en.json';
import type { GrievanceTimelineAttachment, GrievanceTimelineData, TimelineEntry } from '../../types';
import { CommentsAndCommunication } from './CommentsAndCommunication';

const voice = (name: string, file_name: string): GrievanceTimelineAttachment => ({
  name,
  file_name,
  mime_type: 'audio/mpeg',
  scan_status: 'Clean',
});

const RESPONSE: TimelineEntry = {
  name: 'TL-2',
  entry_type: 'response',
  author_type: 'officer',
  is_internal: false,
  body: 'Seeds were replaced.',
  created_on: '2026-12-10 10:00:00',
  attachments: [voice('ATT-2', 'voice-response-1.mp3'), { name: 'ATT-3', file_name: 'receipt.pdf', mime_type: 'application/pdf' }],
};

const INTERNAL_NOTE: TimelineEntry = {
  name: 'TL-3',
  entry_type: 'note',
  author_type: 'officer',
  is_internal: true,
  body: 'Checked with the warehouse.',
  created_on: '2026-12-10 11:00:00',
  attachments: [voice('ATT-4', 'voice-internal.mp3')],
};

function renderTimeline(canManageCase: boolean, timeline: TimelineEntry[]) {
  const timelineData = { ticket_number: '3001002A0', status: 'Resolved', timeline } as unknown as GrievanceTimelineData;
  render(
    <NextIntlClientProvider locale="en" messages={en}>
      <CommentsAndCommunication canManageCase={canManageCase} timelineData={timelineData} />
    </NextIntlClientProvider>
  );
}

describe('CommentsAndCommunication — voice responses', () => {
  afterEach(cleanup);

  it("plays an officer's voice response inline instead of listing it as a file", () => {
    renderTimeline(true, [RESPONSE]);

    expect(screen.getByRole('button', { name: 'Play recording' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /voice-response-1\.mp3/ })).not.toBeInTheDocument();
    // Documents sent with the response stay file chips.
    expect(screen.getByRole('button', { name: /receipt\.pdf/ })).toBeInTheDocument();
  });

  it('lets the submitter play the voice response too', () => {
    renderTimeline(false, [RESPONSE]);

    expect(screen.getByText('Seeds were replaced.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Play recording' })).toBeInTheDocument();
  });

  it('never shows an internal entry, or its recording, to the submitter', () => {
    renderTimeline(false, [INTERNAL_NOTE]);

    expect(screen.queryByText('Checked with the warehouse.')).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Play recording' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /voice-internal\.mp3/ })).not.toBeInTheDocument();
  });

  it('keeps audio on an internal note a plain file for officers', () => {
    renderTimeline(true, [INTERNAL_NOTE]);

    expect(screen.getByText('Checked with the warehouse.')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Play recording' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /voice-internal\.mp3/ })).toBeInTheDocument();
  });
});
