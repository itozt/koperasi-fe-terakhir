/**
 * Portal-Driven Authentication Hook and Provider
 *
 * ERP-FE relies on portal-fe for authentication and uses tenant token cookies.
 */

'use client';

import { useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { api } from '@/lib/api/client';
import {
  clearTokens,
  getCachedSessionData,
  getPortalToken,
  getTenantToken,
  isAuthenticated as hasAuthToken,
  isTokenExpired,
  LoginResult,
  processLoginResponse,
  refreshTenantToken,
  SessionData,
  storeSessionData,
  willTokenExpireSoon,
} from '@/lib/auth-utils';
import {
  redirectToPortalLogin,
  redirectToPortalSelectTenant,
} from '@/lib/portal-redirect';

import usePermissionStore from '@/store/permission/usePermissionStore';

import { SessionResponse } from '@/helpers/utils/api/auth';

// ============================================================================
// AUTH CONTEXT
// ============================================================================

interface AuthContextValue {
  // State
  isAuthenticated: boolean;
  isLoading: boolean;
  user: { id: number; email: string; name: string } | null;
  sessionData: SessionData | null;
  currentTenant: { tenant_id: number; tenant_slug?: string } | null;
  availableTenants: Array<{ tenant_id: number; tenant_name?: string }>;

  // Actions
  login: (email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refreshProfile: () => Promise<void>;

  // Permissions
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

// ============================================================================
// AUTH PROVIDER
// ============================================================================

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const queryClient = useQueryClient();

  const [isLoading, setIsLoading] = useState(true);
  const [sessionData, setSessionData] = useState<ReturnType<
    typeof getCachedSessionData
  > | null>(null);

  // Derived state
  const isAuthenticated = sessionData !== null;
  const user = sessionData
    ? {
        id: sessionData.user_id,
        email: sessionData.email,
        name: sessionData.name,
      }
    : null;
  const currentTenant = sessionData?.tenant_id
    ? { tenant_id: sessionData.tenant_id, tenant_slug: sessionData.tenant_slug }
    : null;
  const availableTenants = sessionData?.tenant_id
    ? [{ tenant_id: sessionData.tenant_id }]
    : [];

  const currentPermissions = useMemo(
    () => sessionData?.permissions ?? [],
    [sessionData],
  );

  // --------------------------------------------------------------------------
  // Initialization
  // --------------------------------------------------------------------------

  useEffect(() => {
    const initializeAuth = async () => {
      let token = getTenantToken();
      const portalToken = getPortalToken();

      // eslint-disable-next-line no-console
      console.log('[debug erp] Initial token check:', {
        hasTenantToken: !!token,
        hasPortalToken: !!portalToken,
        isAuthenticated: hasAuthToken(),
      });

      // RESILIENCE: If we have a portal token but no tenant token yet,
      // wait briefly for cookie propagation (common on localhost/subdomains)
      if (!token && portalToken) {
        // eslint-disable-next-line no-console
        console.log(
          '[debug erp] Portal token found but no tenant token. Waiting for propagation...',
        );
        // Wait 150ms
        await new Promise(resolve => setTimeout(resolve, 150));
        token = getTenantToken();
        // eslint-disable-next-line no-console
        console.log('[debug erp] Re-checking tenant token after delay:', {
          hasTenantToken: !!token,
        });
      }

      if (!token || !hasAuthToken()) {
        // eslint-disable-next-line no-console
        console.log(
          '[debug erp] No token found or not authenticated, skipping initialization.',
        );
        setIsLoading(false);
        return;
      }

      try {
        const cachedSession = getCachedSessionData();
        // ERP-FE requires a tenant. If cached session has no tenant_id, it's invalid/stale.
        if (cachedSession && cachedSession.tenant_id) {
          // eslint-disable-next-line no-console
          console.log('[debug erp] Using cached session data (with tenant)');
          setSessionData(cachedSession);
        } else if (cachedSession) {
          // eslint-disable-next-line no-console
          console.log(
            '[debug erp] Ignoring cached session data (missing tenant_id)',
          );
          // We do NOT set sessionData, so isLoading remains true until API fetch
        }

        // eslint-disable-next-line no-console
        console.log('[debug erp] Fetching session from Portal API...');
        const sessionResponse =
          await api.portal.get<SessionResponse>('/auth/session');

        const session: SessionData = {
          email: sessionResponse.email,
          name: sessionResponse.name,
          user_id: (sessionResponse.user_id ??
            sessionResponse.uid ??
            0) as number,
          user_uuid: (sessionResponse.user_uuid ??
            sessionResponse.uuid ??
            '') as string,
          tenant_id: sessionResponse.tenant_id ?? sessionResponse.tid,
          tenant_slug: sessionResponse.tenant_slug,
          roles: sessionResponse.roles,
          permissions: sessionResponse.permissions,
          iat: sessionResponse.iat ?? 0,
          exp: sessionResponse.exp ?? 0,
          session_type:
            (sessionResponse.tenant_id ?? sessionResponse.tid)
              ? 'tenant'
              : 'portal',
        };

        // eslint-disable-next-line no-console
        console.log('[debug erp] Session successfully fetched and mapped:', {
          userId: session.user_id,
          tenantId: session.tenant_id,
          roles: session.roles,
        });

        setSessionData(session);
        storeSessionData(session);

        usePermissionStore.getState().setIntrospectData({
          active: true,
          exp: session.exp,
          permissions: session.permissions ?? [],
          role_id: 0,
          role_name: session.roles?.[0] ?? '',
          sub: session.email,
          tenant_id: session.tenant_id ?? 0,
          user_id: session.user_id,
        });

        // eslint-disable-next-line no-console
        console.log('[debug erp] AuthProvider initialization complete.');
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error(
          '[debug erp] [AuthProvider] Failed to initialize:',
          error,
        );
        clearTokens();
        setSessionData(null);
      } finally {
        setIsLoading(false);
      }
    };

    void initializeAuth();
  }, []);
  // --------------------------------------------------------------------------
  // Actions
  // --------------------------------------------------------------------------

  const login = useCallback(async (): Promise<LoginResult> => {
    redirectToPortalLogin();
    return processLoginResponse();
  }, []);

  const logout = useCallback(async (): Promise<void> => {
    try {
      // eslint-disable-next-line no-console
      console.log('[debug erp] Logging out...');
      clearTokens();
      setSessionData(null);
      usePermissionStore.getState().clearPermission();
      queryClient.clear();
      // eslint-disable-next-line no-console
      console.log(
        '[debug erp] Tokens cleared, redirecting to portal select-tenant.',
      );
      // redirectToPortalSelectTenant(undefined, true); sementara di comment agar bisa di handle di portal-fe, karena kalau di handle di sini malah jadi loop logout-login terus
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('[debug erp] [AuthProvider] Logout error:', error);
    }
  }, [queryClient]);

  const refreshProfile = useCallback(async (): Promise<void> => {
    try {
      // eslint-disable-next-line no-console
      console.log('[debug erp] Refreshing user profile...');
      const sessionResponse =
        await api.portal.get<SessionResponse>('/auth/session');

      const session: SessionData = {
        email: sessionResponse.email,
        name: sessionResponse.name,
        user_id: (sessionResponse.user_id ??
          sessionResponse.uid ??
          0) as number,
        user_uuid: (sessionResponse.user_uuid ??
          sessionResponse.uuid ??
          '') as string,
        tenant_id: sessionResponse.tenant_id ?? sessionResponse.tid,
        tenant_slug: sessionResponse.tenant_slug,
        roles: sessionResponse.roles,
        permissions: sessionResponse.permissions,
        iat: sessionResponse.iat ?? 0,
        exp: sessionResponse.exp ?? 0,
        session_type:
          (sessionResponse.tenant_id ?? sessionResponse.tid)
            ? 'tenant'
            : 'portal',
      };

      setSessionData(session);
      storeSessionData(session);
      usePermissionStore.getState().setIntrospectData({
        active: true,
        exp: session.exp,
        permissions: session.permissions ?? [],
        role_id: 0,
        role_name: session.roles?.[0] ?? '',
        sub: session.email,
        tenant_id: session.tenant_id ?? 0,
        user_id: session.user_id,
      });
      // eslint-disable-next-line no-console
      console.log('[debug erp] Profile refreshed successfully.');
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error(
        '[debug erp] [AuthProvider] Failed to refresh profile:',
        error,
      );
    }
  }, []);

  // --------------------------------------------------------------------------
  // Auto Token Refresh (Background)
  // --------------------------------------------------------------------------

  // Background refresh every 3 minutes (seamless, no user interaction needed)
  useEffect(() => {
    if (!isAuthenticated) return;

    const backgroundRefresh = async () => {
      try {
        const tenantToken = getTenantToken();
        const portalToken = getPortalToken();

        // eslint-disable-next-line no-console
        console.log('[debug erp] Background refresh check:', {
          hasTenantToken: !!tenantToken,
          hasPortalToken: !!portalToken,
        });

        if (!tenantToken) {
          // eslint-disable-next-line no-console
          console.warn('[debug erp] No tenant token for background refresh');

          // Silent failure - update session state instead of hard redirect
          if (isAuthenticated && !portalToken) {
            // eslint-disable-next-line no-console
            console.log(
              '[debug erp] Session likely lost, clearing local state.',
            );
            setSessionData(null);
          }
          return;
        }

        // eslint-disable-next-line no-console
        console.log('[debug erp] Attempting background token refresh...');
        const result = await refreshTenantToken();

        if (!result) {
          // eslint-disable-next-line no-console
          console.warn('[debug erp] Background refresh failed');

          // Silent failure - if we can't refresh, just let the next API call handle 401
          // or wait for the user to navigate/refresh manually.
        } else {
          // eslint-disable-next-line no-console
          console.log('[debug erp] Background refresh successful');
        }
      } catch (error) {
        // eslint-disable-next-line no-console
        console.error('[debug erp] Background refresh error:', error);
        // Silent failure in background
      }
    };

    // First refresh after 3 minutes
    const backgroundRefreshInterval = setInterval(
      backgroundRefresh,
      3 * 60 * 1000,
    );

    return () => {
      clearInterval(backgroundRefreshInterval);
    };
  }, [isAuthenticated]);

  // Emergency refresh on token expiry detection (5-minute threshold)
  useEffect(() => {
    if (!isAuthenticated) return;

    const emergencyRefresh = async () => {
      const tenantToken = getTenantToken();
      const portalToken = getPortalToken();

      if (!tenantToken) {
        // eslint-disable-next-line no-console
        console.warn('[debug erp] Emergency refresh: No tenant token');

        // Update session state instead of redirecting
        if (isAuthenticated && !portalToken) {
          setSessionData(null);
        }
        return;
      }

      // Check if token is expired or will expire soon (within 5 minutes)
      const expired = isTokenExpired();
      const expiringSoon = willTokenExpireSoon(5 * 60 * 1000); // 5 minutes

      if (expired || expiringSoon) {
        // eslint-disable-next-line no-console
        console.log('[debug erp] Emergency refresh triggered:', {
          expired,
          expiringSoon,
        });

        try {
          const result = await refreshTenantToken();
          if (!result) {
            // eslint-disable-next-line no-console
            console.warn('[debug erp] Emergency refresh failed');
            // wait logout(); // sementara di comment agar bisa di handle di portal-fe, karena kalau di handle di sini malah jadi loop logout-login terus
          }
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('[debug erp] Emergency refresh error:', error);
          // await logout(); // sementara di comment agar bisa di handle di portal-fe, karena kalau di handle di sini malah jadi loop logout-login terus
        }
      }
    };

    // Check every 30 seconds for emergency refresh
    const emergencyRefreshInterval = setInterval(emergencyRefresh, 30 * 1000);

    return () => {
      clearInterval(emergencyRefreshInterval);
    };
  }, [isAuthenticated, logout]);

  // --------------------------------------------------------------------------
  // Permission Helpers
  // --------------------------------------------------------------------------

  const hasPermission = useCallback(
    (permission: string): boolean => {
      // Check for wildcard (admin has all permissions)
      if (currentPermissions.includes('*')) {
        return true;
      }
      return currentPermissions.includes(permission);
    },
    [currentPermissions],
  );

  const hasAnyPermission = useCallback(
    (permissions: string[]): boolean => {
      // Check for wildcard
      if (currentPermissions.includes('*')) {
        return true;
      }
      return permissions.some(p => currentPermissions.includes(p));
    },
    [currentPermissions],
  );

  const hasAllPermissions = useCallback(
    (permissions: string[]): boolean => {
      // Check for wildcard
      if (currentPermissions.includes('*')) {
        return true;
      }
      return permissions.every(p => currentPermissions.includes(p));
    },
    [currentPermissions],
  );

  // --------------------------------------------------------------------------
  // Context Value
  // --------------------------------------------------------------------------

  const contextValue: AuthContextValue = {
    isAuthenticated,
    isLoading,
    user,
    sessionData,
    currentTenant,
    availableTenants,
    login,
    logout,
    refreshProfile,
    hasPermission,
    hasAnyPermission,
    hasAllPermissions,
  };

  return (
    <AuthContext.Provider value={contextValue}>{children}</AuthContext.Provider>
  );
}

// ============================================================================
// HOOK
// ============================================================================

/**
 * Hook to access mock authentication state and actions.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { user, isAuthenticated, logout, hasPermission } = useAuth();
 *
 *   if (!isAuthenticated) return <LoginPrompt />;
 *
 *   return (
 *     <div>
 *       <p>Welcome, {user?.name}</p>
 *       {hasPermission('admin:access') && <AdminPanel />}
 *       <button onClick={logout}>Logout</button>
 *     </div>
 *   );
 * }
 * ```
 */
export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}

export default AuthProvider;
