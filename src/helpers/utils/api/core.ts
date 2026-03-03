// ============================================================================
// API RESPONSE TYPES
// ============================================================================

/**
 * Standard API response wrapper for Portal-BE_Kong.
 * All successful responses follow this structure.
 */
export interface ApiResponse<T> {
  message: string;
  data: T;
}

/**
 * Error response from Portal-BE_Kong.
 */
export interface ApiError {
  message: string;
  errors?: Record<string, string[]>;
  response?: {
    data: unknown;
    status: number;
    statusText: string;
  };
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
}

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
