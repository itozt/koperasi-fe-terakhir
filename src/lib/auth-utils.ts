/**
 * Authentication Utilities (Portal-Driven)
 *
 * ERP-FE does NOT handle login/register/select-tenant UI.
 * It relies on portal-fe for authentication and stores only tenant token in cookies.
 */

import { z } from 'zod';

import { getServiceUrl } from '@/lib/api/service-registry';
import { STORAGE_KEYS, StorageClient } from '@/lib/storage-client';

// ============================================================================
// TYPES
// ============================================================================

/**
 * Result of a login attempt (ERP-FE delegates login to portal-fe)
 */
export type LoginResult =
  | { success: true; user: null }
  | { success: false; error: string };

/**
 * Session data cached in cookie (optional)
 */
export interface SessionData {
  session_type: 'portal' | 'tenant';
  user_id: number;
  user_uuid?: string;
  email: string;
  name: string;
  tenant_id?: number;
  tenant_slug?: string;
  roles?: string[];
  permissions?: string[];
  iat: number;
  exp: number;
}
// ============================================================================
// TOKEN EXPIRY HELPERS
// ============================================================================

/**
 * Get token expiry timestamp in milliseconds
 * @returns Expiry timestamp or null if not available
 */
export function getTokenExpiresAt(): number | null {
  const expiresAtStr = StorageClient.getString(
    'TENANT_TOKEN_EXPIRES_AT',
    'localStorage',
  );
  if (!expiresAtStr) return null;
  const timestamp = parseInt(expiresAtStr, 10);
  return isNaN(timestamp) ? null : timestamp;
}

/**
 * Check if token is expired
 * @returns true if token is expired or expiry info not available
 */
export function isTokenExpired(): boolean {
  const expiresAt = getTokenExpiresAt();
  if (!expiresAt) return false; // No expiry info, assume valid
  return Date.now() >= expiresAt;
}

/**
 * Check if token will expire soon
 * @param thresholdMs - Time threshold in milliseconds (default: 5 minutes)
 * @returns true if token will expire within threshold
 */
export function willTokenExpireSoon(
  thresholdMs: number = 5 * 60 * 1000,
): boolean {
  const expiresAt = getTokenExpiresAt();
  if (!expiresAt) return false; // No expiry info, assume valid
  const timeUntilExpiry = expiresAt - Date.now();
  return timeUntilExpiry > 0 && timeUntilExpiry <= thresholdMs;
}

// ============================================================================
// TOKEN MANAGEMENT (PORTAL-FE COOKIES)
// ============================================================================

/**
 * Validates if token is a valid non-empty string
 * Prevents corrupted cookies with "undefined", "null", or empty strings
 */
function isValidToken(token: string | null | undefined): token is string {
  if (!token) return false;
  if (typeof token !== 'string') return false;
  if (token.trim().length === 0) return false;

  // Check for string literals of undefined/null
  const lower = token.toLowerCase();
  if (lower === 'undefined' || lower === 'null') {
    // eslint-disable-next-line no-console
    console.warn('[auth-utils] Detected corrupted token value:', token);
    return false;
  }

  return true;
}

/**
 * Creates Authorization header with Bearer token
 * Returns null if token is invalid to prevent sending "Bearer undefined"
 * @param token - Token to use (if not provided, gets from getTenantToken)
 * @returns Authorization header value or null
 */
export function createAuthorizationHeader(
  token?: string | null,
): string | null {
  const authToken = token || getTenantToken();

  if (!authToken || !isValidToken(authToken)) {
    // eslint-disable-next-line no-console
    console.warn(
      '[auth-utils] Cannot create Authorization header: invalid token',
    );
    return null;
  }

  return `Bearer ${authToken}`;
}

export function getTenantToken(): string | null {
  const tenantToken = StorageClient.getString(
    STORAGE_KEYS.TENANT_TOKEN,
    'cookie',
  );

  // Validate token - clear if corrupted
  if (tenantToken && !isValidToken(tenantToken)) {
    // eslint-disable-next-line no-console
    console.warn('[debug erp] Corrupted tenant token detected, clearing...');
    StorageClient.remove(STORAGE_KEYS.TENANT_TOKEN, 'cookie');
    return null;
  }

  // eslint-disable-next-line no-console
  if (tenantToken) console.log('[debug erp] Found tenant token in cookies');
  return tenantToken;
}

export function getPortalToken(): string | null {
  const token = StorageClient.getString(STORAGE_KEYS.PORTAL_TOKEN, 'cookie');

  // Validate token - clear if corrupted
  if (token && !isValidToken(token)) {
    // eslint-disable-next-line no-console
    console.warn('[debug erp] Corrupted portal token detected, clearing...');
    StorageClient.remove(STORAGE_KEYS.PORTAL_TOKEN, 'cookie');
    return null;
  }

  // eslint-disable-next-line no-console
  console.log('[debug erp] Checking portal token:', {
    [STORAGE_KEYS.PORTAL_TOKEN]: !!token,
  });
  // eslint-disable-next-line no-console
  if (token) console.log('[debug erp] Found portal token in cookies');
  return token;
}

export function getRefreshToken(): string | null {
  return StorageClient.getString(STORAGE_KEYS.REFRESH_TOKEN, 'cookie');
}

export function isAuthenticated(): boolean {
  return !!getTenantToken();
}

export function getSelectedTenantId(): number | null {
  const tenantId = StorageClient.getString(
    STORAGE_KEYS.SELECTED_TENANT,
    'cookie',
  );
  return tenantId ? parseInt(tenantId, 10) : null;
}

// Only portal_token and tenant_token are used

export function clearTokens(): void {
  // Clear tenant token only (portal token stays for select-tenant flow)
  StorageClient.remove(STORAGE_KEYS.TENANT_TOKEN, 'cookie');
  StorageClient.remove(STORAGE_KEYS.SELECTED_TENANT, 'cookie');
  StorageClient.remove(STORAGE_KEYS.SESSION_DATA, 'cookie');
  StorageClient.remove(STORAGE_KEYS.SESSION_DATA, 'localStorage');
}

// Use storeTenantToken or storePortalToken instead

export function storeRefreshToken(refreshToken: string): void {
  StorageClient.set(STORAGE_KEYS.REFRESH_TOKEN, refreshToken, 'cookie');
}

/**
 * Store tenant token in cookie with expiry information
 * @param token - Tenant access token from portal-fe
 * @param expiresIn - Token lifetime in seconds (optional)
 * @param expiresAt - Token expiry timestamp (optional)
 */
export function storeTenantToken(
  token: string,
  expiresIn?: number,
  expiresAt?: string | number,
): void {
  // CRITICAL: Validate token before storing to prevent corruption
  if (!token || !isValidToken(token)) {
    // eslint-disable-next-line no-console
    console.error(
      '[storeTenantToken] Attempted to store invalid token, rejecting',
    );
    return;
  }

  // Calculate cookie expiry
  let cookieExpiry: Date | undefined;
  if (expiresAt) {
    // expiresAt is ISO string or Unix timestamp
    const isISODate = typeof expiresAt === 'string' && expiresAt.includes('-');
    const timestamp = isISODate
      ? new Date(expiresAt).getTime()
      : typeof expiresAt === 'number'
        ? expiresAt * 1000
        : parseInt(expiresAt, 10) * 1000;
    cookieExpiry = new Date(timestamp);
  } else if (expiresIn) {
    cookieExpiry = new Date(Date.now() + expiresIn * 1000);
  }

  const cookieOptions = cookieExpiry ? { expires: cookieExpiry } : undefined;

  // Store tenant token with expiry
  StorageClient.set(STORAGE_KEYS.TENANT_TOKEN, token, 'cookie', cookieOptions);

  // Store expiry timestamp in localStorage for refresh logic
  if (cookieExpiry) {
    StorageClient.set(
      'TENANT_TOKEN_EXPIRES_AT',
      cookieExpiry.getTime().toString(),
      'localStorage',
    );
  }

  // eslint-disable-next-line no-console
  console.log('[storeTenantToken] Token stored successfully');
}

export function processLoginResponse(): LoginResult {
  return {
    success: false,
    error: 'Login is handled by portal-fe. Please login via portal-fe.',
  };
}

// ============================================================================
// REFRESH TOKEN WITH RACE CONDITION PROTECTION
// ============================================================================

let refreshPromise: Promise<string | null> | null = null;
let lastRefreshAttempt = 0;
const REFRESH_COOLDOWN_MS = 2000; // Prevent rapid-fire refresh attempts

export async function refreshTenantToken(): Promise<string | null> {
  // If a refresh is already in progress, return the same promise
  if (refreshPromise) {
    // eslint-disable-next-line no-console
    console.log('[debug erp] Refresh already in progress, waiting...');
    return refreshPromise;
  }

  // Prevent rapid refresh attempts (cooldown period)
  const timeSinceLastAttempt = Date.now() - lastRefreshAttempt;
  if (timeSinceLastAttempt < REFRESH_COOLDOWN_MS) {
    // eslint-disable-next-line no-console
    console.log('[debug erp] Refresh cooldown active, skipping...');
    return null;
  }

  lastRefreshAttempt = Date.now();

  // eslint-disable-next-line no-console
  console.log('[debug erp] Attempting to refresh tenant token...');
  const token = getTenantToken();
  const portalToken = getPortalToken();

  // STRICT: Validate token before using it
  if (!token || !isValidToken(token)) {
    // eslint-disable-next-line no-console
    console.warn('[refreshTenantToken] No valid tenant token found');
    // Clear potentially corrupted token
    if (token) {
      StorageClient.remove(STORAGE_KEYS.TENANT_TOKEN, 'cookie');
    }
    return null;
  }

  // Use same endpoint as portal-fe: userManagement service with auth/refresh
  const baseUrl = getServiceUrl('userManagement');

  // Create the refresh promise
  refreshPromise = (async () => {
    try {
      // Double-check token is still valid before sending request
      if (!token || !isValidToken(token)) {
        // eslint-disable-next-line no-console
        console.error(
          '[refreshTenantToken] Token became invalid before request',
        );
        return null;
      }

      // Include portal token in request body so portal-be can extend it too
      const requestBody: { portal_token?: string } = {};
      if (portalToken && isValidToken(portalToken)) {
        requestBody.portal_token = portalToken;
      }

      const response = await fetch(`${baseUrl}/auth/refresh`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body:
          Object.keys(requestBody).length > 0
            ? JSON.stringify(requestBody)
            : undefined,
      });

      if (!response.ok) {
        // eslint-disable-next-line no-console
        console.error(
          '[refreshTenantToken] Refresh failed with status:',
          response.status,
        );
        return null;
      }

      const result = await response.json();

      // Portal refresh endpoint extends the same token's TTL
      // It may return the same token or a new one with new expires_in/expires_at
      const refreshedToken = result.data?.token || token;
      const expiresIn = result.data?.expires_in;
      const expiresAt = result.data?.expires_at;
      const refreshedPortalToken = result.data?.portal_token; // Portal-be should return extended portal token

      if (expiresIn || expiresAt) {
        // Update tenant token storage with new expiry
        storeTenantToken(refreshedToken, expiresIn, expiresAt);

        // IMPORTANT: If portal token was extended by portal-be, store the updated one
        if (refreshedPortalToken && isValidToken(refreshedPortalToken)) {
          const portalExpiresIn = result.data?.portal_expires_in;
          const portalExpiresAt = result.data?.portal_expires_at;

          // Store portal token with extended expiry
          if (portalExpiresAt || portalExpiresIn) {
            let portalCookieExpiry: Date | undefined;
            if (portalExpiresAt) {
              const isISODate =
                typeof portalExpiresAt === 'string' &&
                portalExpiresAt.includes('-');
              const timestamp = isISODate
                ? new Date(portalExpiresAt).getTime()
                : typeof portalExpiresAt === 'number'
                  ? portalExpiresAt * 1000
                  : parseInt(portalExpiresAt, 10) * 1000;
              portalCookieExpiry = new Date(timestamp);
            } else if (portalExpiresIn) {
              portalCookieExpiry = new Date(
                Date.now() + portalExpiresIn * 1000,
              );
            }

            const portalCookieOptions = portalCookieExpiry
              ? { expires: portalCookieExpiry }
              : undefined;
            StorageClient.set(
              STORAGE_KEYS.PORTAL_TOKEN,
              refreshedPortalToken,
              'cookie',
              portalCookieOptions,
            );

            // eslint-disable-next-line no-console
            console.log(
              '[refreshTenantToken] Portal token also extended, new portal_expires_in:',
              portalExpiresIn,
            );
          }
        }

        // eslint-disable-next-line no-console
        console.log(
          '[refreshTenantToken] Token refreshed successfully, new expires_in:',
          expiresIn,
        );

        return refreshedToken;
      }
      // eslint-disable-next-line no-console
      console.warn('[refreshTenantToken] No expiry info in refresh response');

      return null;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[refreshTenantToken] Failed to refresh token:', error);
      return null;
    } finally {
      // Clear the promise after completion
      refreshPromise = null;
    }
  })();

  return refreshPromise;
}

// ============================================================================
// SESSION DATA PERSISTENCE (SHARED WITH PORTAL-FE VIA COOKIES)
// ============================================================================

export function storeSessionData(session: SessionData): void {
  StorageClient.set(STORAGE_KEYS.SESSION_DATA, session, 'cookie');
}

export function getCachedSessionData(): SessionData | null {
  try {
    const cookieData = StorageClient.get(
      STORAGE_KEYS.SESSION_DATA,
      z.any(),
      'cookie',
    );

    if (cookieData) {
      return cookieData as SessionData;
    }

    // ERP-FE should rely on cookies shared from Portal.
    // LocalStorage fallback might cause stale data issues if portal only clears cookies.
    // Commenting out localStorage fallback to enforce cookie source of truth.
    /*
    const rawData =
      typeof window !== 'undefined'
        ? window.localStorage.getItem(STORAGE_KEYS.SESSION_DATA)
        : null;

    if (!rawData) return null;

    const parsed: SessionData = JSON.parse(rawData);
    return parsed;
    */
    return null;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.error('Failed to retrieve session data:', error);
    return null;
  }
}

/**
 * Clear cached session data
 */
export function clearSessionData(): void {
  StorageClient.remove(STORAGE_KEYS.SESSION_DATA, 'cookie');
  StorageClient.remove(STORAGE_KEYS.SESSION_DATA, 'localStorage');
}

// ============================================================================
// SESSION VALIDATION (NOT USED IN MOCK)
// ============================================================================

/**
 * Validate session (not used in mock)
 * @deprecated Not used in mock authentication - always returns true if session exists
 * @returns true if session exists
 */
export async function validateSession(): Promise<boolean> {
  return isAuthenticated();
}

// ============================================================================
// PERMISSION HELPERS
// ============================================================================

/**
 * Check if current user has a specific permission
 * @param permission - Permission string to check
 * @returns true if user has permission
 */
export function hasPermission(permission: string): boolean {
  const sessionData = getCachedSessionData();
  if (!sessionData?.permissions) return false;
  if (sessionData.permissions.includes('*')) return true;
  return sessionData.permissions.includes(permission);
}

/**
 * Check if current user has any of the permissions
 * @param permissions - Array of permission strings
 * @returns true if user has any permission
 */
export function hasAnyPermission(permissions: string[]): boolean {
  const sessionData = getCachedSessionData();
  if (!sessionData?.permissions) return false;
  if (sessionData.permissions.includes('*')) return true;
  return permissions.some(p => sessionData.permissions?.includes(p));
}

/**
 * Check if current user has all permissions
 * @param permissions - Array of permission strings
 * @returns true if user has all permissions
 */
export function hasAllPermissions(permissions: string[]): boolean {
  const sessionData = getCachedSessionData();
  if (!sessionData?.permissions) return false;
  if (sessionData.permissions.includes('*')) return true;
  return permissions.every(p => sessionData.permissions?.includes(p));
}
