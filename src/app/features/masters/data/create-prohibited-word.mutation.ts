import { gql } from '@apollo/client/core';
import { ProhibitedCategory } from '../masters.model';
import { ProhibitedWordRecord } from './prohibited-words.query';

export const CREATE_PROHIBITED_WORD_MUTATION = gql`
  mutation CreateProhibitedWord(
    $word: String!
    $category: ProhibitedCategory!
    $language: String!
  ) {
    createProhibitedWord(word: $word, category: $category, language: $language) {
      id
      word
      category
      language
      active
    }
  }
`;

export interface CreateProhibitedWordInput {
  readonly word: string;
  readonly category: ProhibitedCategory;
  readonly language: string;
}

export interface CreateProhibitedWordData {
  readonly createProhibitedWord: ProhibitedWordRecord;
}
