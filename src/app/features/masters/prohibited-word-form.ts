import { ProhibitedWordRecord } from './data/prohibited-words.query';

export const normalizeForCompare = (value: string): string => value.trim().toLowerCase();

export const findDuplicate = (
  words: readonly ProhibitedWordRecord[],
  word: string,
  language: string,
): ProhibitedWordRecord | undefined => {
  const wanted = normalizeForCompare(word);
  return words.find(
    (existing) => existing.language === language && normalizeForCompare(existing.word) === wanted,
  );
};
