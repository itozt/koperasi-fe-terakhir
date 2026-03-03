/**
 * Mock Permission Store
 *
 * Simplified permission store for mock authentication.
 * Stores mock permissions from localStorage session.
 *
 * WARNING: This is for development only. DO NOT use in production.
 */

import { createSelectorHooks } from 'auto-zustand-selectors-hook';
import { produce } from 'immer';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

/**
 * Introspect token response data structure (mock)
 */
export type IntrospectData = {
  active: boolean;
  exp: number;
  permissions: string[];
  role_id: number;
  role_name: string;
  sub: string;
  tenant_id: number;
  user_id: number;
};

/**
 * Permission store for mock authentication
 * Stored in localStorage with key: @permission/store
 */
interface PermissionState {
  // Direct mapping from introspect data
  active: boolean;
  exp: number;
  permissions: string[];
  role_id: number;
  role_name: string;
  sub: string;
  tenant_id: number;
  user_id: number;

  // Actions
  setIntrospectData: (data: IntrospectData) => void;
  clearPermission: () => void;

  // Helper methods
  hasPermission: (permission: string) => boolean;
  hasAnyPermission: (permissions: string[]) => boolean;
  hasAllPermissions: (permissions: string[]) => boolean;
}

const defaultState = {
  active: false,
  exp: 0,
  permissions: [],
  role_id: 0,
  role_name: '',
  sub: '',
  tenant_id: 0,
  user_id: 0,
};

const usePermissionStoreBase = create<PermissionState>()(
  persist(
    (set, get) => ({
      ...defaultState,

      setIntrospectData: (data: IntrospectData) => {
        set(
          produce<PermissionState>(state => {
            state.active = data.active;
            state.exp = data.exp;
            state.permissions = data.permissions || [];
            state.role_id = data.role_id;
            state.role_name = data.role_name;
            state.sub = data.sub;
            state.tenant_id = data.tenant_id;
            state.user_id = data.user_id;
          }),
        );
      },

      clearPermission: () => {
        set(
          produce<PermissionState>(state => {
            state.active = defaultState.active;
            state.exp = defaultState.exp;
            state.permissions = defaultState.permissions;
            state.role_id = defaultState.role_id;
            state.role_name = defaultState.role_name;
            state.sub = defaultState.sub;
            state.tenant_id = defaultState.tenant_id;
            state.user_id = defaultState.user_id;
          }),
        );
      },

      hasPermission: permission => {
        const state = get();
        // Check for wildcard (admin has all permissions)
        if (state.permissions.includes('*')) {
          return true;
        }
        return state.permissions.includes(permission);
      },

      hasAnyPermission: permissions => {
        const state = get();
        // Check for wildcard
        if (state.permissions.includes('*')) {
          return true;
        }
        return permissions.some(p => state.permissions.includes(p));
      },

      hasAllPermissions: permissions => {
        const state = get();
        // Check for wildcard
        if (state.permissions.includes('*')) {
          return true;
        }
        return permissions.every(p => state.permissions.includes(p));
      },
    }),
    { name: '@permission/store' },
  ),
);

const usePermissionStore = createSelectorHooks(usePermissionStoreBase);

export default usePermissionStore;
