import { gql } from '@apollo/client/core';

export const DELETE_PROHIBITED_WORD_MUTATION = gql`
  mutation DeleteProhibitedWord($id: ID!) {
    deleteProhibitedWord(id: $id)
  }
`;

export interface DeleteProhibitedWordInput {
  readonly id: string;
}

export interface DeleteProhibitedWordData {
  readonly deleteProhibitedWord: boolean;
}
