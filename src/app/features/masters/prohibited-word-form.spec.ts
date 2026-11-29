import { describe, expect, it } from 'vitest';
import { ProhibitedWordRecord } from './data/prohibited-words.query';
import { findDuplicate, normalizeForCompare } from './prohibited-word-form';

const word = (value: string, language: string, category = 'HATE'): ProhibitedWordRecord => ({
  id: value,
  word: value,
  category,
  language,
  active: true,
});

const words = [word('Ejemplo', 'es'), word('Other', 'en', 'VIOLENCE')];

describe('normalizeForCompare', () => {
  it('trims spaces and lower-cases the value', () => {
    expect(normalizeForCompare('  Ejemplo ')).toBe('ejemplo');
  });
});

describe('findDuplicate', () => {
  it('matches the same word in the same language regardless of case and spaces', () => {
    expect(findDuplicate(words, ' ejemplo ', 'es')).toEqual(words[0]);
  });

  it('does not match the same word in another language', () => {
    expect(findDuplicate(words, 'Ejemplo', 'en')).toBeUndefined();
  });

  it('does not match a different word', () => {
    expect(findDuplicate(words, 'otra', 'es')).toBeUndefined();
  });

  it('does not depend on the category', () => {
    expect(findDuplicate(words, 'other', 'en')).toEqual(words[1]);
    expect(findDuplicate(words, 'Other', 'en')).toEqual(words[1]);
  });
});
