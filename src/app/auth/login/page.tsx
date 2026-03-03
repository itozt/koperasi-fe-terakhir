/**
 * Login Redirect Page
 *
 * ERP-FE delegates login to portal-fe.
 */

'use client';

import { useEffect } from 'react';

import { redirectToPortalLogin } from '../../../lib/portal-redirect';

import { Spinner } from '../../../components/ui/spinner';

export default function LoginRedirectPage() {
  useEffect(() => {
    redirectToPortalLogin();
  }, []);

  return (
    <div className='flex min-h-screen items-center justify-center bg-stone-50 dark:bg-stone-950'>
      <div className='flex items-center gap-3 text-stone-700 dark:text-stone-300'>
        <Spinner />
        <span>Redirecting to portal login...</span>
      </div>
    </div>
  );
}
