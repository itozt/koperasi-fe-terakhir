import { createSelectorHooks } from 'auto-zustand-selectors-hook';
import { produce } from 'immer';
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

import { clearTokens } from '@/lib/auth-utils';
import { redirectToPortalSelectTenant } from '@/lib/portal-redirect';

export interface Responsibilities {
  pkid: number;
  name: string;
  description: string;
}

export interface Affiliation {
  tenant_id: number;
  name: string;
  image_url: string;
}

interface UserProfile {
  pkid: number;
  username: string;
  email: string;
  fullname: string;
  company_name?: string;
  image_url: string;
  affiliations: Affiliation[];
  responsibilities: Responsibilities[];
}

interface ProfileState {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  signOut: () => void;
}

const useProfileStoreBase = create<ProfileState>()(
  persist(
    set => ({
      profile: null,
      setProfile: profile => {
        set(
          produce<ProfileState>(state => {
            state.profile = profile;
          }),
        );
      },
      clearProfile: () => {
        set(
          produce<ProfileState>(state => {
            state.profile = null;
          }),
        );
      },
      signOut: () => {
        // safe-guard: only run on client
        if (typeof window === 'undefined') return;

        // Use centralized token clearing to ensure complete cleanup (cookies + localStorage)
        try {
          clearTokens();
        } catch (error) {
          // eslint-disable-next-line no-console
          console.error('Failed to clear tokens:', error);
        }

        set(
          produce<ProfileState>(state => {
            state.profile = null;
          }),
        );

        // Redirect to portal select-tenant with full URL (includeFullUrl=true)
        // This ensures user can return to the exact previous page in ERP-FE
        try {
          redirectToPortalSelectTenant(undefined, true);
        } catch {
          // ignore
        }
      },
    }),
    { name: '@profile/store' },
  ),
);

const useProfileStore = createSelectorHooks(useProfileStoreBase);

export default useProfileStore;
