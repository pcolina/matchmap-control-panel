import { describe, expect, it } from 'vitest';
import { ROLE_OPTIONS, userErrorKey, validateUserEmail } from './user-form';

describe('validateUserEmail', () => {
  it('accepts a standard email and trims it', () => {
    expect(validateUserEmail('  ana@example.com ')).toBeNull();
  });

  it('refuses an empty email', () => {
    expect(validateUserEmail('   ')).toBe('required');
  });

  it('refuses an email without a standard format', () => {
    expect(validateUserEmail('not-an-email')).toBe('invalid');
    expect(validateUserEmail('a b@example.com')).toBe('invalid');
  });

  it('refuses an email longer than 254 characters', () => {
    const local = 'a'.repeat(250);
    expect(validateUserEmail(`${local}@x.io`)).toBe('length');
  });
});

describe('ROLE_OPTIONS', () => {
  it('lists the two contract roles', () => {
    expect(ROLE_OPTIONS).toEqual(['ADMIN', 'USER']);
  });
});

describe('userErrorKey', () => {
  const error = (code: string): unknown => ({ graphQLErrors: [{ extensions: { code } }] });

  it('maps each contract code to its message key', () => {
    expect(userErrorKey(error('EMAIL_TAKEN'))).toBe('users.error.emailTaken');
    expect(userErrorKey(error('VALIDATION_FAILED'))).toBe('users.error.validation');
    expect(userErrorKey(error('SELF_CHANGE_NOT_ALLOWED'))).toBe('users.error.selfChange');
    expect(userErrorKey(error('NOT_FOUND'))).toBe('users.error.notFound');
  });

  it('maps FORBIDDEN from the code or the classification', () => {
    expect(userErrorKey(error('FORBIDDEN'))).toBe('users.error.forbidden');
    const classified = { graphQLErrors: [{ extensions: { classification: 'FORBIDDEN' } }] };
    expect(userErrorKey(classified)).toBe('users.error.forbidden');
  });

  it('falls back to the generic message', () => {
    expect(userErrorKey(new Error('boom'))).toBe('users.error.generic');
  });
});
