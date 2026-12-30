// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { NextIntlClientProvider } from 'next-intl';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import messages from '../../../messages/en.json';
import { SidebarProvider, useSidebar } from '@/contexts/SidebarContext';
import { Sidebar } from './Sidebar';

vi.mock('next/navigation', () => ({ usePathname: () => '/dashboard' }));
vi.mock('@/store/hooks', () => ({ useAppSelector: () => null }));
vi.mock('@/features/auth/permissions', () => ({ canAccessRoute: () => true }));

beforeEach(() => {
  // A narrow screen, where the menu button opens the drawer.
  window.matchMedia = vi.fn((query: string) => ({
    matches: query.includes('max-width'),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
  })) as unknown as typeof window.matchMedia;
});
afterEach(cleanup);

function MenuButton() {
  const { toggleSidebar } = useSidebar();
  return <button type="button" onClick={toggleSidebar}>Menu</button>;
}

function openDrawer() {
  render(
    <NextIntlClientProvider locale="en" messages={messages} timeZone="UTC">
      <SidebarProvider>
        <Sidebar />
        <MenuButton />
      </SidebarProvider>
    </NextIntlClientProvider>,
  );
  const menu = screen.getByRole('button', { name: 'Menu' });
  menu.focus();
  fireEvent.click(menu);
  return menu;
}

const closeButton = () => screen.getByRole('button', { name: messages.common.closeMenu });

describe('Sidebar drawer', () => {
  it('is a modal dialog that takes focus when it opens', () => {
    openDrawer();
    expect(screen.getByRole('dialog')).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('dialog')).toHaveFocus();
  });

  it('keeps Tab and Shift+Tab inside the drawer', () => {
    openDrawer();
    const links = screen.getAllByRole('link');
    const last = links[links.length - 1] as HTMLElement;

    fireEvent.keyDown(screen.getByRole('dialog'), { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();

    fireEvent.keyDown(last, { key: 'Tab' });
    expect(closeButton()).toHaveFocus();
  });

  it.each([
    ['Escape', () => fireEvent.keyDown(document, { key: 'Escape' })],
    ['the close button', () => fireEvent.click(closeButton())],
  ])('returns focus to the menu button when closed with %s', (_, close) => {
    const menu = openDrawer();
    close();
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(menu).toHaveFocus();
  });
});
