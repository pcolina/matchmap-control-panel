import { describe, expect, it } from 'vitest';
import { ProhibitedWordRecord } from './data/prohibited-words.query';
import {
  findDuplicate,
  graphQLErrorCode,
  normalizeForCompare,
  validateProhibitedWord,
} from './prohibited-word-form';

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

  it('skips the excluded id, so a row is not a duplicate of itself', () => {
    expect(findDuplicate(words, 'Ejemplo', 'es', 'Ejemplo')).toBeUndefined();
  });
});

describe('validateProhibitedWord', () => {
  it('returns wordRequired for a blank word', () => {
    expect(validateProhibitedWord({ word: '  ', category: 'HATE', language: 'es' }, words)).toBe(
      'wordRequired',
    );
  });

  it('returns required when the category or the language is missing', () => {
    expect(validateProhibitedWord({ word: 'x', category: null, language: 'es' }, words)).toBe(
      'required',
    );
    expect(validateProhibitedWord({ word: 'x', category: 'HATE', language: null }, words)).toBe(
      'required',
    );
  });

  it('returns duplicate for the same word in the same language', () => {
    expect(
      validateProhibitedWord({ word: ' ejemplo', category: 'HATE', language: 'es' }, words),
    ).toBe('duplicate');
  });

  it('returns null for the same word in another language', () => {
    expect(
      validateProhibitedWord({ word: 'Ejemplo', category: 'HATE', language: 'en' }, words),
    ).toBeNull();
  });

  it('ignores the excluded row when checking duplicates', () => {
    expect(
      validateProhibitedWord(
        { word: 'Ejemplo', category: 'HATE', language: 'es' },
        words,
        'Ejemplo',
      ),
    ).toBeNull();
  });
});

describe('graphQLErrorCode', () => {
  it('returns the code from the first GraphQL error extensions', () => {
    const error = { graphQLErrors: [{ extensions: { code: 'DUPLICATE_WORD' } }] };
    expect(graphQLErrorCode(error)).toBe('DUPLICATE_WORD');
  });

  it('returns undefined for any other error', () => {
    expect(graphQLErrorCode(new Error('boom'))).toBeUndefined();
    expect(graphQLErrorCode({ graphQLErrors: [{}] })).toBeUndefined();
    expect(graphQLErrorCode(null)).toBeUndefined();
  });
});
