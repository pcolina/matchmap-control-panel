import { describe, expect, it } from 'vitest';
import { graphQLErrorClassification, graphQLErrorCode } from './graphql-error';

describe('graphQLErrorCode', () => {
  it('returns the code from the first GraphQL error extensions', () => {
    const error = { graphQLErrors: [{ extensions: { code: 'DUPLICATE_WORD' } }] };
    expect(graphQLErrorCode(error)).toBe('DUPLICATE_WORD');
  });

  it('returns undefined for any other error', () => {
    expect(graphQLErrorCode(new Error('boom'))).toBeUndefined();
    expect(graphQLErrorCode({ graphQLErrors: [{}] })).toBeUndefined();
    expect(graphQLErrorCode(null)).toBeUndefined();
  });
});

describe('graphQLErrorClassification', () => {
  it('returns the classification from the first GraphQL error extensions', () => {
    const error = { graphQLErrors: [{ extensions: { classification: 'FORBIDDEN' } }] };
    expect(graphQLErrorClassification(error)).toBe('FORBIDDEN');
  });

  it('returns undefined when the error has no classification', () => {
    expect(graphQLErrorClassification(new Error('boom'))).toBeUndefined();
  });
});
