'use client';

import { ReactNode } from 'react';

import { useAuth } from '@/hooks/auth/useAuth';

// ============================================================================
// PERMISSION GATE
// A component wrapper for RBAC-based UI control.
// ============================================================================

type PermissionCheckType = 'allOf' | 'anyOf';

interface PermissionGateProps {
  /**
   * List of permissions to check.
   * Format: "resource:action" (e.g., "user:create", "report:export")
   */
  permissions: string[];

  /**
   * How to evaluate multiple permissions.
   * - 'allOf': User must have ALL permissions (default)
   * - 'anyOf': User must have AT LEAST ONE permission
   */
  type?: PermissionCheckType;

  /**
   * Content to render when user has required permissions.
   */
  children: ReactNode;

  /**
   * Content to render when user lacks permissions.
   * If null, nothing is rendered (hidden).
   */
  fallback?: ReactNode;
}

/**
 * PermissionGate conditionally renders children based on user permissions.
 *
 * Security Note: This is CLIENT-SIDE ONLY. All sensitive operations
 * MUST be protected by backend authorization as well.
 *
 * @example
 * ```tsx
 * // Hide button if user can't create
 * <PermissionGate permissions={['user:create']}>
 *   <Button>Create User</Button>
 * </PermissionGate>
 *
 * // Show disabled state instead of hiding
 * <PermissionGate
 *   permissions={['report:export']}
 *   fallback={<Button disabled>Export (No Permission)</Button>}
 * >
 *   <Button onClick={handleExport}>Export</Button>
 * </PermissionGate>
 *
 * // Check for any of multiple permissions
 * <PermissionGate
 *   permissions={['admin:access', 'superadmin:access']}
 *   type="anyOf"
 * >
 *   <AdminPanel />
 * </PermissionGate>
 * ```
 */
export function PermissionGate({
  permissions,
  type = 'allOf',
  children,
  fallback = null,
}: PermissionGateProps) {
  const { hasAllPermissions, hasAnyPermission } = useAuth();

  const hasAccess =
    type === 'allOf'
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);

  if (!hasAccess) {
    return <>{fallback}</>;
  }

  return <>{children}</>;
}

// ============================================================================
// REQUIRE PERMISSION (Hook-based alternative)
// ============================================================================

interface UseRequirePermissionOptions {
  permissions: string[];
  type?: PermissionCheckType;
}

/**
 * Hook to check permissions programmatically.
 *
 * @example
 * ```tsx
 * function MyComponent() {
 *   const { hasAccess, missingPermissions } = useRequirePermission({
 *     permissions: ['user:create', 'user:edit'],
 *     type: 'allOf',
 *   });
 *
 *   if (!hasAccess) {
 *     console.log('Missing:', missingPermissions);
 *     return <AccessDenied />;
 *   }
 *
 *   return <Form />;
 * }
 * ```
 */
export function useRequirePermission({
  permissions,
  type = 'allOf',
}: UseRequirePermissionOptions) {
  const { hasPermission, hasAllPermissions, hasAnyPermission } = useAuth();

  const hasAccess =
    type === 'allOf'
      ? hasAllPermissions(permissions)
      : hasAnyPermission(permissions);

  const missingPermissions = permissions.filter(p => !hasPermission(p));

  return {
    hasAccess,
    missingPermissions,
  };
}

export default PermissionGate;
