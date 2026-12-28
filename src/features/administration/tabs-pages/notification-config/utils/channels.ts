import type { NotificationTemplate } from '../components/types';

/** The channels to offer: the service's list, else the ones the loaded templates use. */
export function resolveChannels(fromService: string[], templates: NotificationTemplate[]): string[] {
  if (fromService.length > 0) return fromService;
  return [...new Set(templates.map((tpl) => tpl.channel).filter(Boolean))];
}

/** Badge colours: SMS and Email keep theirs, any other channel (System Notification, ...) gets a neutral one. */
export function channelBadgeClass(channel: string): string {
  if (channel === 'SMS') return 'bg-amber border-amber text-ink';
  if (channel === 'Email') return 'bg-info border-info text-ink';
  return 'bg-violet-50 border-icon-violet/25 text-icon-violet';
}

/** Every channel but SMS has a title/subject (an in-app notification's title, an email's subject). */
export function channelHasSubject(channel: string): boolean {
  return channel !== 'SMS';
}
