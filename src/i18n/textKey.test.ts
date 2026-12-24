import { describe, expect, it } from 'vitest';
import en from '../../messages/en.json';
import { isLatinText, textKey, toNumberTemplate } from './textKey';

describe('textKey', () => {
  // A mistyped key would never be found, and the sentence would stay in English.
  it('files every `text` entry under the key of its English sentence', () => {
    const wrong = Object.entries(en.text).filter(([key, english]) => textKey(english) !== key);
    expect(wrong).toEqual([]);
  });

  it('never looks up text that is already in another script', () => {
    expect(isLatinText('ለNGOዎች')).toBe(false);
    expect(isLatinText('Saving…')).toBe(true);
    expect(isLatinText('Jecha darbii’n — 8')).toBe(true);
  });

  it('keeps trailing punctuation apart', () => {
    expect(textKey('Password?')).not.toBe(textKey('Password'));
  });

  it('turns numbers into placeholders', () => {
    expect(toNumberTemplate('At least 8 characters')).toEqual({
      template: 'At least {n0} characters',
      values: { n0: '8' },
    });
    expect(toNumberTemplate('A letter')).toBeNull();
  });
});
