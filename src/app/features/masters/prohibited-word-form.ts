import { ProhibitedWordRecord } from './data/prohibited-words.query';

export type ProhibitedWordError = 'wordRequired' | 'required' | 'duplicate';

export interface ProhibitedWordDraft {
  readonly word: string;
  readonly category: string | null;
  readonly language: string | null;
}

export const PROHIBITED_WORD_ERROR_KEYS: Readonly<Record<ProhibitedWordError, string>> = {
  wordRequired: 'masters.create.error.wordRequired',
  required: 'masters.create.error.required',
  duplicate: 'masters.create.error.duplicate',
};

export const normalizeForCompare = (value: string): string => value.trim().toLowerCase();

export const findDuplicate = (
  words: readonly ProhibitedWordRecord[],
  word: string,
  language: string,
  excludedId?: string,
): ProhibitedWordRecord | undefined => {
  const wanted = normalizeForCompare(word);
  return words.find(
    (existing) =>
      existing.id !== excludedId &&
      existing.language === language &&
      normalizeForCompare(existing.word) === wanted,
  );
};

export const validateProhibitedWord = (
  draft: ProhibitedWordDraft,
  words: readonly ProhibitedWordRecord[],
  excludedId?: string,
): ProhibitedWordError | null => {
  if (draft.word.trim() === '') {
    return 'wordRequired';
  }
  if (!draft.category || !draft.language) {
    return 'required';
  }
  return findDuplicate(words, draft.word, draft.language, excludedId) ? 'duplicate' : null;
};

interface GraphQLErrorLike {
  readonly graphQLErrors?: readonly { readonly extensions?: Readonly<Record<string, unknown>> }[];
}

export const graphQLErrorCode = (error: unknown): string | undefined => {
  const code = (error as GraphQLErrorLike | null)?.graphQLErrors?.[0]?.extensions?.['code'];
  return typeof code === 'string' ? code : undefined;
};
