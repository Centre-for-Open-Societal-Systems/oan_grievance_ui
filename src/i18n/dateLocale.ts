/**
 * The locale to format a date in, outside React: the page's own language, which
 * the root layout puts on `<html lang>`. English keeps the region each caller
 * already formatted in.
 */
export function dateLocale(english: 'en-US' | 'en-GB' = 'en-US'): string {
  const lang = typeof document === 'undefined' ? '' : document.documentElement.lang;
  return lang && lang !== 'en' ? lang : english;
}
