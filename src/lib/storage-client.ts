import Cookies from 'js-cookie';
import { z, ZodSchema } from 'zod';

import { getSharedCookieDomain } from '@/lib/shared-storage-config';

// ============================================================================
// STORAGE CLIENT
// A secure, type-safe abstraction over browser storage mechanisms.
// ============================================================================

type StorageType = 'cookie' | 'localStorage' | 'sessionStorage';

interface CookieOptions {
  expires?: number | Date;
  path?: string;
  domain?: string;
  secure?: boolean;
  sameSite?: 'Strict' | 'Lax' | 'None';
}

/**
 * Gets default cookie options with shared domain for cross-subdomain sharing.
 * Must be a function (not constant) to evaluate domain at runtime.
 */
const getDefaultCookieOptions = (): CookieOptions => ({
  path: '/',
  domain: getSharedCookieDomain(),
  secure:
    typeof window !== 'undefined' && window.location.protocol === 'https:',
  sameSite: 'Lax',
});

/**
 * StorageClient provides a unified, type-safe interface for client-side storage.
 *
 * Security Features:
 * - Zod schema validation on read to prevent injection attacks
 * - Secure cookie defaults (SameSite, Secure flags)
 * - Centralized error handling for corrupted data
 *
 * @example
 * ```ts
 * // Store a value
 * StorageClient.set('user_preferences', { theme: 'dark' }, 'localStorage');
 *
 * // Retrieve with validation
 * const prefs = StorageClient.get('user_preferences', PreferencesSchema, 'localStorage');
 * ```
 */
export class StorageClient {
  /**
   * Retrieves a value from storage and validates it against a Zod schema.
   * Returns null if the key doesn't exist, data is corrupted, or validation fails.
   *
   * @param key - Storage key
   * @param schema - Zod schema for validation
   * @param type - Storage type (default: cookie)
   */
  static get<T>(
    key: string,
    schema: ZodSchema<T>,
    type: StorageType = 'cookie',
  ): T | null {
    try {
      let raw: string | null | undefined;

      switch (type) {
        case 'cookie':
          raw = Cookies.get(key);
          break;
        case 'localStorage':
          if (typeof window !== 'undefined') {
            raw = window.localStorage.getItem(key);
          }
          break;
        case 'sessionStorage':
          if (typeof window !== 'undefined') {
            raw = window.sessionStorage.getItem(key);
          }
          break;
      }

      if (raw === null || raw === undefined) {
        return null;
      }

      // Try parsing as JSON; if it fails, treat as plain string
      let parsed: unknown;
      try {
        parsed = JSON.parse(raw);
      } catch {
        parsed = raw;
      }

      // Validate against schema
      const result = schema.safeParse(parsed);
      if (!result.success) {
        // eslint-disable-next-line no-console
        console.warn(
          `[StorageClient] Validation failed for key "${key}":`,
          result.error,
        );
        return null;
      }

      return result.data;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`[StorageClient] Error reading key "${key}":`, error);
      return null;
    }
  }

  /**
   * Stores a value in the specified storage.
   * Objects are automatically JSON-stringified.
   *
   * @param key - Storage key
   * @param value - Value to store
   * @param type - Storage type (default: cookie)
   * @param options - Cookie-specific options (ignored for localStorage/sessionStorage)
   */
  static set<T>(
    key: string,
    value: T,
    type: StorageType = 'cookie',
    options?: CookieOptions,
  ): void {
    try {
      const serialized =
        typeof value === 'string' ? value : JSON.stringify(value);

      switch (type) {
        case 'cookie': {
          const cookieOptions: CookieOptions = {
            ...getDefaultCookieOptions(),
            ...options,
          };

          Cookies.set(key, serialized, cookieOptions);
          break;
        }
        case 'localStorage':
          if (typeof window !== 'undefined') {
            window.localStorage.setItem(key, serialized);
          }
          break;
        case 'sessionStorage':
          if (typeof window !== 'undefined') {
            window.sessionStorage.setItem(key, serialized);
          }
          break;
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`[StorageClient] Error writing key "${key}":`, error);
    }
  }

  /**
   * Removes a value from storage.
   *
   * @param key - Storage key
   * @param type - Storage type (default: cookie)
   * @param options - Cookie-specific options for removal
   */
  static remove(
    key: string,
    type: StorageType = 'cookie',
    options?: Pick<CookieOptions, 'path' | 'domain'>,
  ): void {
    try {
      switch (type) {
        case 'cookie': {
          const defaultOpts = getDefaultCookieOptions();
          const removeOptions = {
            path: defaultOpts.path,
            domain: defaultOpts.domain,
            ...options,
          };

          Cookies.remove(key, removeOptions);
          break;
        }
        case 'localStorage':
          if (typeof window !== 'undefined') {
            window.localStorage.removeItem(key);
          }
          break;
        case 'sessionStorage':
          if (typeof window !== 'undefined') {
            window.sessionStorage.removeItem(key);
          }
          break;
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`[StorageClient] Error removing key "${key}":`, error);
    }
  }

  /**
   * Gets a string value directly (without JSON parsing).
   * Useful for simple token retrieval.
   * Accepts both string and number values, coercing numbers to strings.
   */
  static getString(key: string, type: StorageType = 'cookie'): string | null {
    return this.get(key, z.coerce.string(), type);
  }

  /**
   * Clears all storage of a specific type.
   * Use with caution - this is destructive.
   */
  static clear(type: Exclude<StorageType, 'cookie'>): void {
    try {
      if (typeof window === 'undefined') return;

      switch (type) {
        case 'localStorage':
          window.localStorage.clear();
          break;
        case 'sessionStorage':
          window.sessionStorage.clear();
          break;
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(`[StorageClient] Error clearing ${type}:`, error);
    }
  }
}

// ============================================================================
// STORAGE KEYS
// Centralized key definitions to prevent typos and enable refactoring.
// ============================================================================

export const STORAGE_KEYS = {
  // Phantom Token Pattern - Two Tier Tokens
  PORTAL_TOKEN: 'portal_token', // Main user session token (ref_portal_)
  TENANT_TOKEN: 'tenant_token', // Tenant-scoped token (ref_tenant_)

  // Legacy (backward compat)
  REFRESH_TOKEN: 'refresh_token',

  // Context
  SELECTED_TENANT: 'selected_tenant',

  /** @deprecated Use PORTAL_TOKEN or TENANT_TOKEN instead */
  LOGIN_TOKEN: 'login_token',
  SESSION_DATA: 'session_data', // Cached session data
} as const;

export default StorageClient;
