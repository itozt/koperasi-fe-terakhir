/**
 * Mock Access Helper
 *
 * All permission checks are bypassed and return true.
 * This allows all users to access all features without permission restrictions.
 *
 * WARNING: This is for development only. DO NOT use in production.
 */

/**
 * Check if user has a specific permission by exact string match
 * MOCK: Always returns true (bypassed)
 * @param _permissionString - Exact permission string (not used)
 * @returns boolean - always true
 */
export const hasPermissionString = (_permissionString: string): boolean => {
  // MOCK: Bypass all permission checks
  return true;
};

/**
 * Helper function to check if a permission exists for a specific router and action
 * MOCK: Always returns true (bypassed)
 *
 * @param router_name - The router name to check (not used)
 * @param action - The action to check (not used)
 * @returns boolean - always true
 */
// const hasRouterPermission = (router_name: string, action: string): boolean => {
//   // MOCK: Bypass all permission checks
//   return true;
// };

/**
 * MOCK: Always returns true (bypassed)
 */
export const getCanDeleteAllByRouter = (_router_name: string): boolean => {
  return true;
};

/**
 * MOCK: Always returns true (bypassed)
 */
export const getCanCreateAllByRouter = (_router_name: string): boolean => {
  return true;
};

/**
 * MOCK: Always returns true (bypassed)
 */
export const getCanUpdateAllByRouter = (_router_name: string): boolean => {
  return true;
};

/**
 * MOCK: Always returns true (bypassed)
 */
export const getCanReadAllByRouter = (_router_name: string): boolean => {
  return true;
};

/**
 * MOCK: Always returns true (bypassed)
 */
export const getCanExportAllByRouter = (_router_name: string): boolean => {
  return true;
};
