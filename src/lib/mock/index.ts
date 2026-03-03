/**
 * Mock Data Library
 * Barrel export for all mock data utilities
 */

// Types
export type {
  BaseEntity,
  DataProvider,
  MockDataConfig,
  PaginatedResponse,
  PaginationMeta,
  QueryOptions,
} from './types';
export { DEFAULT_MOCK_CONFIG } from './types';

// Mock Data Store
export { MockDataStore, mockDataStore } from './mock-data-store';

// Data Providers
export type { ApiProviderConfig } from './data-provider';
export { createApiDataProvider, createMockDataProvider } from './data-provider';

// React Context & Hooks
export type { UseDataProviderOptions } from './MockDataContext';
export {
  getDataProvider,
  MockDataProvider,
  useDataProvider,
  useMockDataConfig,
} from './MockDataContext';

// Hook Factories
export type {
  CRUDHooksConfig,
  GetByIdHookConfig,
  MutationHookConfig,
  QueryHookConfig,
} from './hook-factory';
export {
  createCRUDHooks,
  createGetByIdHook,
  createMutationHook,
  createQueryHook,
} from './hook-factory';

// Development Utilities
export {
  clearAllAndReload,
  clearAllMockData,
  clearMockCollection,
  clearReactQueryCache,
  devUtils,
  setupDevClearCache,
} from './dev-utils';
