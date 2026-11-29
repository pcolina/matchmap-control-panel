import { gql } from '@apollo/client/core';
import { UserRecord, UserRole } from '../users.model';

export const CREATE_USER_MUTATION = gql`
  mutation CreateUser($input: CreateUserInput!) {
    createUser(input: $input) {
      user {
        id
        email
        username
        role
        status
        createdAt
      }
      temporaryPassword
    }
  }
`;

export interface CreateUserInput {
  readonly email: string;
  readonly role: UserRole;
}

export interface CreateUserData {
  readonly createUser: {
    readonly user: UserRecord;
    readonly temporaryPassword: string;
  };
}
