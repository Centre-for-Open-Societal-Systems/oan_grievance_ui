/** @vitest-environment jsdom */
import { describe, expect, it } from 'vitest';
import { render, within } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import en from '../../../../messages/en.json';
import { TopHeader } from './TopHeader';

function renderHeader(ui: React.ReactElement) {
  return render(
    <NextIntlClientProvider locale="en" messages={en}>
      {ui}
    </NextIntlClientProvider>
  );
}

describe('TopHeader', () => {
  it('shows a loading badge instead of a zero total while the summary is in flight', () => {
    const { container } = renderHeader(<TopHeader totalCount={0} summaryLoading />);
    const view = within(container);

    expect(view.getByRole('status')).toHaveTextContent('Loading');
    expect(view.queryByText('0 Total')).toBeNull();
  });

  it('shows the total once the summary has loaded', () => {
    const { container } = renderHeader(<TopHeader totalCount={42} />);
    expect(within(container).getByText('42 Total')).toBeTruthy();
  });
});
