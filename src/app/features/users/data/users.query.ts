import { gql } from '@apollo/client/core';
import { UserPageRecord } from '../users.model';

export const USERS_QUERY = gql`
  query Users($page: Int!, $pageSize: Int!) {
    users(page: $page, pageSize: $pageSize) {
      items {
        id
        email
        username
        role
        status
        createdAt
      }
      page
      pageSize
      totalItems
      totalPages
    }
  }
`;

export interface UsersData {
  readonly users: UserPageRecord;
}

export interface UsersVariables {
  readonly page: number;
  readonly pageSize: number;
}
