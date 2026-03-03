/**
 * Portal-Driven Authentication Guard
 *
 * ERP-FE relies on portal-fe for auth. This guard redirects to portal
 * login or select-tenant based on available cookies.
 */

'use client';

import { usePathname, useRouter } from 'next/navigation';
import { ReactNode, useEffect, useState } from 'react';

import { getPortalToken, getTenantToken } from '@/lib/auth-utils';
import {
  redirectToPortalLogin,
  redirectToPortalSelectTenant,
} from '@/lib/portal-redirect';
import { useAuth } from '@/hooks/auth/useAuth';

import { Spinner } from '@/components/ui/spinner';

// ============================================================================
// AUTH GUARD TYPES
// ============================================================================

interface BaseAuthGuardProps {
  children: ReactNode;
  /** Component to show while checking authentication */
  loadingFallback?: ReactNode;
}

interface RouteAuthGuardProps extends BaseAuthGuardProps {
  /** Route to redirect to if not authenticated */
  loginPath?: string;
  /** Routes that don't require authentication */
  publicPaths?: string[];
  /** If true, shows fallback instead of redirecting */
  useFallback?: false;
  /** Component to show if not authenticated (when useFallback is true) */
  unauthorizedFallback?: never;
}

interface FallbackAuthGuardProps extends BaseAuthGuardProps {
  /** If true, shows fallback instead of redirecting */
  useFallback: true;
  /** Component to show if not authenticated */
  unauthorizedFallback?: ReactNode;
  /** Not used when useFallback is true */
  loginPath?: never;
  publicPaths?: never;
}

type AuthGuardProps = RouteAuthGuardProps | FallbackAuthGuardProps;

interface PermissionGuardProps {
  children: ReactNode;
  /** Required permission(s) to view content */
  requiredPermissions?: string | string[];
  /** If true, user needs ALL permissions. If false, needs ANY permission */
  requireAll?: boolean;
  /** Component to show while checking permissions */
  loadingFallback?: ReactNode;
  /** Component to show if permission denied */
  deniedFallback?: ReactNode;
  /** If true, hides content instead of showing fallback */
  hideIfDenied?: boolean;
}

// ============================================================================
// AUTH GUARD
// Simplified guard - checks localStorage only, no external redirects
// ============================================================================

/**
 * AuthGuard component that protects routes from unauthenticated access.
 * Simplified for mock authentication - checks localStorage only.
 *
 * @example
 * ```tsx
 * // In Layout - Full page protection with redirect
 * export default function RootLayout({ children }) {
 *   return (
 *     <AuthProvider>
 *       <AuthGuard publicPaths={['/auth/login']}>
 *         {children}
 *       </AuthGuard>
 *     </AuthProvider>
 *   );
 * }
 * ```
 */
export function AuthGuard(props: AuthGuardProps) {
  const { children, loadingFallback = <DefaultLoadingFallback /> } = props;

  const router = useRouter();

  const { isAuthenticated, isLoading, sessionData } = useAuth();
  const [isReady, setIsReady] = useState(false);

  // Normalize props for hook dependencies
  const useFallback = !!props.useFallback;
  const loginPath = (props as RouteAuthGuardProps).loginPath;
  const pathname = usePathname();
  const publicPaths = (props as RouteAuthGuardProps).publicPaths ?? [];

  const isPublicPath = publicPaths.some(
    path => pathname === path || pathname?.startsWith(`${path}/`),
  );

  useEffect(() => {
    // Skip redirect logic if using fallback mode
    if (useFallback) {
      return;
    }

    // Still loading auth state
    if (isLoading) {
      setIsReady(false);
      return;
    }

    // Public path - always allow
    if (isPublicPath) {
      setIsReady(true);
      return;
    }

    // Not authenticated - redirect to portal-fe login or select-tenant
    if (!isAuthenticated) {
      const tenantToken = getTenantToken();
      const portalToken = getPortalToken();

      if (loginPath) {
        const redirectUrl = pathname
          ? `${loginPath}?redirect=${encodeURIComponent(pathname)}`
          : loginPath;
        router.replace(redirectUrl);
        return;
      }

      if (!tenantToken && portalToken) {
        redirectToPortalSelectTenant();
        return;
      }

      redirectToPortalLogin();
      return;
    }

    // Authenticated and session data loaded - allow access
    if (sessionData) {
      setIsReady(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    isLoading,
    isAuthenticated,
    sessionData,
    isPublicPath,
    router,
    loginPath,
    useFallback,
  ]);

  // Handle fallback mode (no redirect)
  if (useFallback) {
    const { unauthorizedFallback = <DefaultUnauthorizedFallback /> } =
      props as FallbackAuthGuardProps;

    // Still checking authentication
    if (isLoading) {
      return <>{loadingFallback}</>;
    }

    // Not authenticated - show fallback
    if (!isAuthenticated) {
      return <>{unauthorizedFallback}</>;
    }

    // Authenticated - render children
    return <>{children}</>;
  }

  // Show loading state while checking or redirecting
  if (isLoading || !isReady || (isAuthenticated && !sessionData)) {
    return <>{loadingFallback}</>;
  }

  // Public path or authenticated - render children
  return <>{children}</>;
}

// ============================================================================
// PERMISSION GUARD
// Checks mock permissions from localStorage
// ============================================================================

/**
 * PermissionGuard component that conditionally renders content based on permissions.
 * Checks mock permissions from user session.
 *
 * @example
 * ```tsx
 * // Hide content if no permission
 * <PermissionGuard
 *   requiredPermissions="admin:access"
 *   hideIfDenied
 * >
 *   <AdminPanel />
 * </PermissionGuard>
 * ```
 */
export function PermissionGuard({
  children,
  requiredPermissions,
  requireAll = false,
  loadingFallback = <DefaultLoadingFallback isInline />,
  deniedFallback = <DefaultPermissionDeniedFallback />,
  hideIfDenied = false,
}: PermissionGuardProps) {
  const { isLoading, hasPermission, hasAllPermissions, hasAnyPermission } =
    useAuth();

  // Still checking authentication
  if (isLoading) {
    return <>{loadingFallback}</>;
  }

  // No permission required - always show
  if (!requiredPermissions) {
    return <>{children}</>;
  }

  // Check permissions
  const permissions = Array.isArray(requiredPermissions)
    ? requiredPermissions
    : [requiredPermissions];

  let hasAccess = false;

  if (permissions.length === 1) {
    hasAccess = hasPermission(permissions[0]);
  } else if (requireAll) {
    hasAccess = hasAllPermissions(permissions);
  } else {
    hasAccess = hasAnyPermission(permissions);
  }

  // No access
  if (!hasAccess) {
    if (hideIfDenied) {
      return null;
    }
    return <>{deniedFallback}</>;
  }

  // Has access - render children
  return <>{children}</>;
}

// ============================================================================
// DEFAULT FALLBACK COMPONENTS
// ============================================================================

export function DefaultLoadingFallback({
  isInline = false,
}: {
  isInline?: boolean;
}) {
  if (isInline) {
    return (
      <div className='flex items-center justify-center p-4'>
        <div className='relative'>
          <div className='absolute inset-0 animate-ping rounded-full bg-orange-400/20'></div>
          <Spinner className='relative h-6 w-6 text-orange-600 dark:text-orange-400' />
        </div>
      </div>
    );
  }

  return (
    <div className='fixed inset-0 z-[9999] flex items-center justify-center bg-stone-50/100 backdrop-blur-md transition-all duration-500 dark:bg-stone-950/60'>
      <div className='relative flex flex-col items-center justify-center'>
        <div className='relative flex h-20 w-20 items-center justify-center'>
          {/* Outer glowing pulsing ring */}
          <div className='absolute inset-0 animate-ping rounded-full bg-orange-500/20 duration-1000'></div>

          {/* Static background ring */}
          <div className='absolute inset-0 rounded-full border-[3px] border-stone-200 dark:border-stone-800'></div>

          {/* Rotating gradient/colored ring */}
          <div className='absolute inset-0 animate-spin rounded-full border-[3px] border-orange-500 border-t-transparent shadow-[0_0_15px_rgba(249,115,22,0.3)]'></div>

          {/* Center glowing dot */}
          <div className='relative h-3 w-3 rounded-full bg-orange-500 shadow-[0_0_10px_rgba(249,115,22,0.8)]'></div>
        </div>
      </div>
    </div>
  );
}

function DefaultUnauthorizedFallback() {
  const router = useRouter();

  return (
    <div className='flex min-h-screen flex-col items-center justify-center bg-stone-50 p-4 dark:bg-stone-950'>
      <div className='w-full max-w-md rounded-2xl bg-white p-8 shadow-xl ring-1 ring-stone-900/5 text-center transition-all hover:shadow-2xl dark:bg-stone-900 dark:ring-stone-800'>
        <div className='mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-orange-50 ring-8 ring-orange-50/50 dark:bg-orange-900/20 dark:ring-orange-900/10'>
          <svg
            className='h-8 w-8 text-orange-500'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
            strokeWidth={2}
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z'
            />
          </svg>
        </div>

        <h2 className='mb-2 text-2xl font-bold tracking-tight text-stone-900 dark:text-white'>
          Authentication Required
        </h2>
        <p className='mb-8 text-stone-500 leading-relaxed dark:text-stone-400'>
          Access to this page is restricted. Please sign in with your
          credentials to continue.
        </p>

        <button
          onClick={() => router.push('/auth/login')}
          className='inline-flex w-full items-center justify-center rounded-lg bg-orange-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-orange-600 focus:ring-offset-2 active:scale-[0.98] dark:hover:bg-orange-500'
        >
          Sign In to Account
        </button>

        <p className='mt-6 text-xs text-stone-400 dark:text-stone-500'>
          Need help?{' '}
          <a
            href='#'
            className='text-orange-600 hover:text-orange-500 hover:underline dark:text-orange-400'
          >
            Contact Support
          </a>
        </p>
      </div>
    </div>
  );
}

function DefaultPermissionDeniedFallback() {
  return (
    <div className='group relative overflow-hidden rounded-xl border border-orange-200 bg-gradient-to-br from-orange-50 to-white p-6 shadow-sm transition-all hover:shadow-md dark:border-orange-900/30 dark:from-orange-950/20 dark:to-stone-900'>
      <div className='relative z-10 flex flex-col items-center gap-3 text-center sm:flex-row sm:text-left'>
        <div className='flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-orange-100 ring-4 ring-orange-50 dark:bg-orange-900/30 dark:ring-orange-900/20'>
          <svg
            className='h-6 w-6 text-orange-600 dark:text-orange-400'
            fill='none'
            viewBox='0 0 24 24'
            stroke='currentColor'
            strokeWidth={2}
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              d='M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z'
            />
          </svg>
        </div>
        <div className='flex-1'>
          <h3 className='text-base font-semibold text-stone-900 group-hover:text-orange-700 transition-colors dark:text-stone-100 dark:group-hover:text-orange-400'>
            Access Restricted
          </h3>
          <p className='mt-1 text-sm text-stone-500 leading-relaxed dark:text-stone-400'>
            You do not have the required permissions to view this content.
            Please contact your administrator if you believe this is a mistake.
          </p>
        </div>
      </div>

      {/* Decorative background element */}
      <div className='absolute -right-6 -top-6 h-24 w-24 rounded-full bg-orange-100/50 blur-2xl transition-all group-hover:bg-orange-100/80 dark:bg-orange-900/10 dark:group-hover:bg-orange-900/20'></div>
    </div>
  );
}

export default AuthGuard;
