import { useTranslations } from 'next-intl';
import { useCallback } from 'react';
import { isLatinText, textKey, toNumberTemplate, type TextValues } from './textKey';

/**
 * Translates a piece of English UI copy that reaches the screen as a value: an
 * option label held in a list, a validation or error message held in state, a
 * status the backend sends. The `text` namespace of the message catalogs is
 * keyed by the English sentence itself (see `textKey`).
 *
 * Text with no entry is returned unchanged, so backend-owned values stay as sent.
 */
export function useText(): (english: string, values?: TextValues) => string {
  const t = useTranslations('text');
  return useCallback(
    (english: string, values?: TextValues): string => {
      if (!isLatinText(english)) return english;
      const key = textKey(english);
      if (t.has(key)) return t(key, values);
      // "At least 8 characters" is stored as "At least {n0} characters".
      const numbered = toNumberTemplate(english);
      if (numbered && t.has(textKey(numbered.template))) return t(textKey(numbered.template), { ...numbered.values, ...values });
      return values
        ? english.replace(/\{(\w+)\}/g, (match, name: string) => String(values[name] ?? match))
        : english;
    },
    [t]
  );
}
