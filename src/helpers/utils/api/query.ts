// ============================================================================
// QUERY & MUTATION TYPES
// ============================================================================

export interface QueryConfig<TResponse> {
  queryKey: readonly unknown[];
  enabled?: boolean;
  staleTime?: number;
  gcTime?: number;
  refetchOnWindowFocus?: boolean;
  retry?: number | boolean;
  select?: (data: TResponse) => unknown;
}

export interface MutationConfig<TResponse, TVariables> {
  mutationKey?: readonly unknown[];
  onSuccess?: (data: TResponse, variables: TVariables) => void;
  onError?: (error: Error, variables: TVariables) => void;
  retry?: number | boolean;
}
