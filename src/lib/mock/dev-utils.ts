/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-console */
/**
 * Development Utility - Clear Mock Data Cache
 *
 * This utility helps clear stale localStorage data during development.
 * Useful when seed data structure changes or bugs are fixed.
 */

import { mockDataStore } from './mock-data-store';

/**
 * Clear all mock data from localStorage
 * WARNING: This will remove ALL mock data! Use only in development.
 */
export function clearAllMockData(): void {
  if (typeof window === 'undefined') return;

  console.warn('🧹 Clearing all mock data from localStorage...');

  // Get all localStorage keys
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith('mock_data_')) {
      keysToRemove.push(key);
    }
  }

  // Remove mock data keys
  keysToRemove.forEach(key => {
    localStorage.removeItem(key);
    console.log(`  ✅ Removed: ${key}`);
  });

  // Clear memory cache
  mockDataStore.clearCollection('coa');
  mockDataStore.clearCollection('account_type');
  mockDataStore.clearCollection('currency');
  mockDataStore.clearCollection('period');
  // Add more collections as needed

  console.log(`✅ Cleared ${keysToRemove.length} mock data collections`);
}

/**
 * Clear specific collection from cache
 */
export function clearMockCollection(collectionKey: string): void {
  if (typeof window === 'undefined') return;

  console.log(`🧹 Clearing collection: ${collectionKey}`);
  mockDataStore.clearCollection(collectionKey);
  console.log(`✅ Cleared: ${collectionKey}`);
}

/**
 * Clear React Query cache (offline cache)
 */
export function clearReactQueryCache(): void {
  if (typeof window === 'undefined') return;

  console.log('🧹 Clearing React Query cache...');
  localStorage.removeItem('REACT_QUERY_OFFLINE_CACHE');
  console.log('✅ React Query cache cleared');
}

/**
 * Nuclear option: Clear everything and reload
 */
export function clearAllAndReload(): void {
  clearAllMockData();
  clearReactQueryCache();

  console.log('🔄 Reloading page in 1 second...');
  setTimeout(() => {
    window.location.reload();
  }, 1000);
}

/**
 * Development helper: Auto-clear on localhost
 * Add this to your main App component during development
 */
export function setupDevClearCache(options?: {
  /** Auto-clear on every page load (default: false) */
  autoClear?: boolean;
  /** Only clear on specific URL param (e.g., ?clearCache=true) */
  urlParam?: string;
}): void {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV !== 'development') return;

  const { autoClear = false, urlParam = 'clearCache' } = options || {};

  // Check URL parameter
  const url = new URL(window.location.href);
  const shouldClearFromUrl = url.searchParams.get(urlParam) === 'true';

  if (shouldClearFromUrl) {
    console.log('🔧 URL param detected, clearing cache...');
    clearAllAndReload();
    return;
  }

  // Auto-clear if enabled
  if (autoClear && window.location.hostname === 'localhost') {
    console.log('🔧 Development mode: Auto-clearing mock data cache');
    clearAllMockData();
    clearReactQueryCache();
  }

  // Expose to window for manual use
  if (window.location.hostname === 'localhost') {
    (window as any).clearMockData = clearAllMockData;
    (window as any).clearMockCollection = clearMockCollection;
    (window as any).clearReactQueryCache = clearReactQueryCache;
    (window as any).clearAllAndReload = clearAllAndReload;

    console.log(`
🔧 Development utilities available:
  • clearMockData() - Clear all mock data
  • clearMockCollection(key) - Clear specific collection
  • clearReactQueryCache() - Clear React Query cache
  • clearAllAndReload() - Clear all and reload page
  
  Or visit: ${window.location.origin}?clearCache=true
    `);
  }
}

// Export all utilities
export const devUtils = {
  clearAllMockData,
  clearMockCollection,
  clearReactQueryCache,
  clearAllAndReload,
  setupDevClearCache,
};
