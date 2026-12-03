import { gql } from '@apollo/client/core';
import { UserRecord, UserRole, UserStatus } from '../users.model';

export const UPDATE_USER_MUTATION = gql`
  mutation UpdateUser($id: ID!, $input: UpdateUserInput!) {
    updateUser(id: $id, input: $input) {
      id
      email
      username
      role
      status
      createdAt
    }
  }
`;

export interface UpdateUserInput {
  readonly role?: UserRole;
  readonly status?: UserStatus;
}

export interface UpdateUserVariables {
  readonly id: string;
  readonly input: UpdateUserInput;
}

export interface UpdateUserData {
  readonly updateUser: UserRecord;
}
