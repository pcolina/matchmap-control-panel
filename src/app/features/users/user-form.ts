import { graphQLErrorClassification, graphQLErrorCode } from '../../core/graphql/graphql-error';
import { USER_ROLES } from './users.model';

export type UserEmailError = 'required' | 'invalid' | 'length';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const validateUserEmail = (email: string): UserEmailError | null => {
  const value = email.trim();
  if (value === '') {
    return 'required';
  }
  if (value.length > 254) {
    return 'length';
  }
  return EMAIL_PATTERN.test(value) ? null : 'invalid';
};

export const USER_EMAIL_ERROR_KEYS: Record<UserEmailError, string> = {
  required: 'users.error.emailRequired',
  invalid: 'users.error.emailInvalid',
  length: 'users.error.emailLength',
};

export const ROLE_OPTIONS = [...USER_ROLES];

export const userErrorKey = (error: unknown): string => {
  if (
    graphQLErrorClassification(error) === 'FORBIDDEN' ||
    graphQLErrorCode(error) === 'FORBIDDEN'
  ) {
    return 'users.error.forbidden';
  }
  switch (graphQLErrorCode(error)) {
    case 'EMAIL_TAKEN':
      return 'users.error.emailTaken';
    case 'VALIDATION_FAILED':
      return 'users.error.validation';
    case 'SELF_CHANGE_NOT_ALLOWED':
      return 'users.error.selfChange';
    case 'NOT_FOUND':
      return 'users.error.notFound';
    default:
      return 'users.error.generic';
  }
};
