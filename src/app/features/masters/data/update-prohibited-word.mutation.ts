import { gql } from '@apollo/client/core';
import { ProhibitedCategory } from '../masters.model';
import { ProhibitedWordRecord } from './prohibited-words.query';

export const UPDATE_PROHIBITED_WORD_MUTATION = gql`
  mutation UpdateProhibitedWord(
    $id: ID!
    $word: String!
    $category: ProhibitedCategory!
    $language: String!
    $active: Boolean!
  ) {
    updateProhibitedWord(
      id: $id
      word: $word
      category: $category
      language: $language
      active: $active
    ) {
      id
      word
      category
      language
      active
    }
  }
`;

export interface UpdateProhibitedWordInput {
  readonly id: string;
  readonly word: string;
  readonly category: ProhibitedCategory;
  readonly language: string;
  readonly active: boolean;
}

export interface UpdateProhibitedWordData {
  readonly updateProhibitedWord: ProhibitedWordRecord;
}
