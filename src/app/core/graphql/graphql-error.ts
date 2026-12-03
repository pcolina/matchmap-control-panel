interface GraphQLErrorLike {
  readonly graphQLErrors?: readonly { readonly extensions?: Readonly<Record<string, unknown>> }[];
}

const extension = (error: unknown, key: string): string | undefined => {
  const value = (error as GraphQLErrorLike | null)?.graphQLErrors?.[0]?.extensions?.[key];
  return typeof value === 'string' ? value : undefined;
};

export const graphQLErrorCode = (error: unknown): string | undefined => extension(error, 'code');

export const graphQLErrorClassification = (error: unknown): string | undefined =>
  extension(error, 'classification');
