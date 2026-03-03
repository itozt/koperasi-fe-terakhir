'use client';

/**
 * Mock Data Context
 * React Context for global mock data configuration with DI support
 */

import React, { createContext, ReactNode, useContext, useMemo } from 'react';

import {
  ApiProviderConfig,
  createApiDataProvider,
  createMockDataProvider,
} from './data-provider';
import type { BaseEntity, DataProvider, MockDataConfig } from './types';

// ============================================================================
// CONTEXT
// ============================================================================

interface MockDataContextValue {
  config: MockDataConfig;
  /** Check if mock mode is enabled for a specific collection */
  isMockEnabled: (collectionKey: string) => boolean;
}

const MockDataContext = createContext<MockDataContextValue | null>(null);

// ============================================================================
// PROVIDER COMPONENT
// ============================================================================

interface MockDataProviderProps {
  children: ReactNode;
  config?: Partial<MockDataConfig>;
}

/**
 * Provider component to wrap app with mock data configuration
 *
 * @example
 * ```tsx
 * <MockDataProvider config={{ enabled: true }}>
 *   <App />
 * </MockDataProvider>
 * ```
 */
export function MockDataProvider({
  children,
  config: userConfig,
}: MockDataProviderProps) {
  const config: MockDataConfig = useMemo(
    () => ({
      enabled: userConfig?.enabled ?? false,
      collections: userConfig?.collections ?? {},
      delay: userConfig?.delay ?? 100,
      storagePrefix: userConfig?.storagePrefix ?? 'mock_data_',
    }),
    [userConfig],
  );

  const isMockEnabled = useMemo(
    () =>
      (collectionKey: string): boolean => {
        // Check per-collection override first
        if (config.collections && collectionKey in config.collections) {
          return config.collections[collectionKey];
        }
        // Fall back to global setting
        return config.enabled;
      },
    [config],
  );

  const contextValue: MockDataContextValue = useMemo(
    () => ({
      config,
      isMockEnabled,
    }),
    [config, isMockEnabled],
  );

  return (
    <MockDataContext.Provider value={contextValue}>
      {children}
    </MockDataContext.Provider>
  );
}

// ============================================================================
// HOOKS
// ============================================================================

/**
 * Hook to access mock data config
 */
export function useMockDataConfig(): MockDataContextValue {
  const context = useContext(MockDataContext);

  if (!context) {
    // Return default config if provider not present (graceful fallback)
    return {
      config: {
        enabled: false,
        collections: {},
        delay: 100,
        storagePrefix: 'mock_data_',
      },
      isMockEnabled: () => false,
    };
  }

  return context;
}

// ============================================================================
// DATA PROVIDER HOOK (DI)
// ============================================================================

export interface UseDataProviderOptions<T extends BaseEntity> {
  /** Collection key for mock storage */
  collectionKey: string;
  /** API configuration (used when mock is disabled) */
  apiConfig: ApiProviderConfig;
  /** Force mock mode regardless of global config */
  forceMock?: boolean;
  /** Initial seed data for mock mode */
  seedData?: T[];
  /** Optional: simulated delay in ms */
  delay?: number;
}

/**
 * Hook to get a DataProvider instance based on mock configuration
 *
 * This is the main DI hook - it returns either a mock or API provider
 * based on global config or per-call override.
 *
 * @example
 * ```tsx
 * const provider = useDataProvider<AccountType>({
 *   collectionKey: 'accountTypes',
 *   apiConfig: { client: api.generalLedger, endpoint: '/accounttype' },
 * });
 *
 * // Use in useQuery
 * const { data } = useQuery({
 *   queryKey: ['accountTypes', filters],
 *   queryFn: () => provider.getAll(filters),
 * });
 * ```
 */
export function useDataProvider<T extends BaseEntity>(
  options: UseDataProviderOptions<T>,
): DataProvider<T> {
  const { collectionKey, apiConfig, forceMock, seedData, delay } = options;
  const { isMockEnabled, config } = useMockDataConfig();

  const useMock = forceMock ?? isMockEnabled(collectionKey);

  const provider = useMemo(() => {
    if (useMock) {
      return createMockDataProvider<T>(collectionKey, {
        delay: delay ?? config.delay,
        seedData,
      });
    }
    return createApiDataProvider<T>(apiConfig);
  }, [useMock, collectionKey, apiConfig, delay, config.delay, seedData]);

  return provider;
}

/**
 * Standalone function to create provider (for use outside React components)
 */
export function getDataProvider<T extends BaseEntity>(
  options: UseDataProviderOptions<T> & { useMock: boolean },
): DataProvider<T> {
  const { collectionKey, apiConfig, useMock, seedData, delay } = options;

  if (useMock) {
    return createMockDataProvider<T>(collectionKey, {
      delay: delay ?? 100,
      seedData,
    });
  }

  return createApiDataProvider<T>(apiConfig);
}
