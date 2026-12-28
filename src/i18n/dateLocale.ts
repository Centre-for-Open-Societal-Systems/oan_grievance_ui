/**
 * The locale to format a date in, outside React: the page's own language, which
 * the root layout puts on `<html lang>`. English keeps the region each caller
 * already formatted in.
 *
 * Call it only from code that runs in the browser (dates of data fetched after
 * load). During a server render there is no page to read, and it answers English.
 */
export function dateLocale(english: 'en-US' | 'en-GB' = 'en-US'): string {
  const lang = typeof document === 'undefined' ? '' : document.documentElement.lang;
  return lang && lang !== 'en' ? lang : english;
}
