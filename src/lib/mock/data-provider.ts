/**
 * Data Provider Factory
 * Creates DataProvider instances for mock or API data sources
 */

import type { AxiosRequestConfig } from 'axios';

import { mockDataStore } from './mock-data-store';
import type {
  BaseEntity,
  DataProvider,
  PaginatedResponse,
  QueryOptions,
} from './types';

// ============================================================================
// MOCK DATA PROVIDER
// ============================================================================

/**
 * Creates a DataProvider that uses MockDataStore (localStorage) as backend
 */
export function createMockDataProvider<T extends BaseEntity>(
  collectionKey: string,
  options?: {
    delay?: number;
    seedData?: T[];
  },
): DataProvider<T> {
  const delay = options?.delay ?? 100;

  // Seed initial data if provided
  if (options?.seedData) {
    mockDataStore.seedCollection(collectionKey, options.seedData);
  }

  // Helper to simulate network delay
  const withDelay = <R>(fn: () => R): Promise<R> => {
    return new Promise(resolve => {
      setTimeout(() => {
        resolve(fn());
      }, delay);
    });
  };

  return {
    async getAll(filters?: QueryOptions): Promise<PaginatedResponse<T>> {
      return withDelay(() => mockDataStore.query<T>(collectionKey, filters));
    },

    async getById(id: string | number): Promise<T | null> {
      return withDelay(
        () => mockDataStore.getById<T>(collectionKey, id) ?? null,
      );
    },

    async create(
      data: Omit<T, 'id' | 'created_at' | 'updated_at'>,
    ): Promise<T> {
      return withDelay(() => mockDataStore.create<T>(collectionKey, data));
    },

    async update(id: string | number, data: Partial<T>): Promise<T> {
      return withDelay(() => {
        const result = mockDataStore.update<T>(collectionKey, id, data);
        if (!result) {
          throw new Error(`Item with id ${id} not found`);
        }
        return result;
      });
    },

    async delete(id: string | number): Promise<void> {
      return withDelay(() => {
        mockDataStore.softDelete(collectionKey, id);
      });
    },

    async hardDelete(id: string | number): Promise<void> {
      return withDelay(() => {
        const success = mockDataStore.hardDelete(collectionKey, id);
        if (!success) {
          throw new Error(`Item with id ${id} not found`);
        }
      });
    },

    async restore(id: string | number): Promise<T> {
      return withDelay(() => {
        const result = mockDataStore.restore<T>(collectionKey, id);
        if (!result) {
          throw new Error(`Item with id ${id} not found`);
        }
        return result;
      });
    },
  };
}

// ============================================================================
// API DATA PROVIDER
// ============================================================================

/**
 * API Client interface (matches ServiceClientClass from @/lib/api/client)
 */
interface ApiClient {
  get<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  post<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T>;
  put<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T>;
  patch<T, D = unknown>(
    url: string,
    data?: D,
    config?: AxiosRequestConfig,
  ): Promise<T>;
  delete<T>(url: string, config?: AxiosRequestConfig): Promise<T>;
  raw<T>(config: AxiosRequestConfig): Promise<{ data: T }>;
}

export interface ApiProviderConfig {
  /** API client instance (e.g., api.generalLedger) */
  client: ApiClient;
  /** Base endpoint (e.g., '/accounttype') */
  endpoint: string;
  /** Optional: use raw() method to get full response with meta */
  useRaw?: boolean;
}

/**
 * Creates a DataProvider that uses real API as backend
 */
export function createApiDataProvider<T extends BaseEntity>(
  config: ApiProviderConfig,
): DataProvider<T> {
  const { client, endpoint, useRaw = true } = config;

  // Helper to build URL with ID
  const withId = (id: string | number) =>
    `${endpoint}/${encodeURIComponent(id)}`;

  return {
    async getAll(filters?: QueryOptions): Promise<PaginatedResponse<T>> {
      if (useRaw) {
        const response = await client.raw<PaginatedResponse<T>>({
          url: endpoint,
          method: 'GET',
          params: filters,
        });
        return response.data;
      }
      // Fallback: assume client.get returns data directly
      const data = await client.get<T[]>(endpoint, { params: filters });
      return {
        data,
        meta: {
          page: 1,
          per_page: data.length,
          total: data.length,
          total_pages: 1,
        },
      };
    },

    async getById(id: string | number): Promise<T | null> {
      try {
        return await client.get<T>(withId(id));
      } catch {
        return null;
      }
    },

    async create(
      data: Omit<T, 'id' | 'created_at' | 'updated_at'>,
    ): Promise<T> {
      return client.post<T>(endpoint, data);
    },

    async update(id: string | number, data: Partial<T>): Promise<T> {
      return client.put<T>(withId(id), data);
    },

    async delete(id: string | number): Promise<void> {
      await client.delete(withId(id));
    },

    async hardDelete(id: string | number): Promise<void> {
      await client.delete(`${withId(id)}?hard=true`);
    },

    async restore(id: string | number): Promise<T> {
      return client.patch<T>(`${withId(id)}/restore`, {});
    },
  };
}
