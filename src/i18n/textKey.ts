export type TextValues = Record<string, string | number>;

/**
 * The key an English sentence is filed under in the `text` namespace. Trailing
 * punctuation is kept apart so "Password" and "Password?" do not collide.
 */
export function textKey(english: string): string {
  const slug = english.replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
  const end = english.trim().slice(-1);
  const suffix = end === '?' ? '_q' : end === '…' ? '_more' : end === ':' ? '_colon' : '';
  return `${slug}${suffix}`;
}

/**
 * Whether a string is English copy at all. An already-translated Amharic sentence
 * must not be looked up: its key would be built from the few Latin words in it
 * ("NGO", "SLA"), and the whole sentence would be replaced by that entry.
 */
export function isLatinText(text: string): boolean {
  return !/(?![\p{Script=Latin}])\p{Letter}/u.test(text);
}

/** The same sentence with each number replaced by a placeholder, or null when it has none. */
export function toNumberTemplate(english: string): { template: string; values: TextValues } | null {
  const values: TextValues = {};
  let count = 0;
  const template = english.replace(/\d+/g, (number) => {
    const name = `n${count++}`;
    values[name] = number;
    return `{${name}}`;
  });
  return count ? { template, values } : null;
}
