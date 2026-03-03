import { isValidRedirectUrl } from '@/lib/shared-storage-config';

export function getPortalBaseUrl(): string {
  if (typeof window === 'undefined') {
    return 'http://localhost:5052';
  }

  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  return isLocalhost
    ? 'http://localhost:5052'
    : 'https://koperasi-portal.iimlab.id';
}

/**
 * Get the ERP-FE base URL with domain
 * @returns Full domain URL for ERP-FE
 */
function getErpBaseUrl(): string {
  if (typeof window === 'undefined') {
    return 'http://localhost:5053';
  }

  const isLocalhost =
    window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1';

  return isLocalhost
    ? 'http://localhost:5053'
    : `https://${window.location.hostname}`;
}

/**
 * Sanitize redirect URL to prevent redirect loops
 * @param url - URL to sanitize (can be full URL or relative path)
 * @param includeFullUrl - If true, returns full URL with domain for logout redirect
 * @returns Clean redirect URL without portal auth paths
 */
function sanitizeRedirectUrl(
  url: string,
  includeFullUrl: boolean = false,
): string {
  try {
    // If it's a full URL, validate it
    const parsed = new URL(url);

    // Prevent redirect loops - don't redirect to portal auth pages
    if (
      parsed.pathname.includes('/auth/login') ||
      parsed.pathname.includes('/auth/select-tenant') ||
      parsed.pathname.includes('/portal/api/v1/auth')
    ) {
      return '/';
    }

    // Return full URL if requested, otherwise just pathname
    if (includeFullUrl) {
      return url; // Already a full URL
    }
    return parsed.pathname + parsed.search;
  } catch {
    // Not a valid URL, treat as path
    // Prevent redirect to auth pages
    if (
      url.includes('/auth/login') ||
      url.includes('/auth/select-tenant') ||
      url.includes('/portal/api')
    ) {
      return '/';
    }

    // If includeFullUrl is true and this is a relative path, add domain
    if (includeFullUrl) {
      const baseUrl = getErpBaseUrl();
      return baseUrl + url;
    }

    return url;
  }
}

export function buildPortalLoginUrl(returnUrl?: string): string {
  const baseUrl = getPortalBaseUrl();

  // Sanitize redirect URL to prevent loops
  let redirect = '/';
  if (returnUrl && isValidRedirectUrl(returnUrl)) {
    redirect = sanitizeRedirectUrl(returnUrl);
  }

  const url = `${baseUrl}/auth/login?redirect=${encodeURIComponent(redirect)}`;
  // eslint-disable-next-line no-console
  console.log('[debug erp] Building portal login URL:', url);
  return url;
}

export function buildPortalSelectTenantUrl(
  returnUrl?: string,
  includeFullUrl: boolean = false,
): string {
  const baseUrl = getPortalBaseUrl();

  // Sanitize redirect URL to prevent loops
  let redirect = '/';
  if (returnUrl && isValidRedirectUrl(returnUrl)) {
    redirect = sanitizeRedirectUrl(returnUrl, includeFullUrl);
  }

  const url = `${baseUrl}/auth/select-tenant?redirect=${encodeURIComponent(redirect)}`;
  // eslint-disable-next-line no-console
  console.log('[debug erp] Building portal select-tenant URL:', url);
  return url;
}

export function redirectToPortalLogin(returnUrl?: string): void {
  if (typeof window === 'undefined') return;

  // CRITICAL: Use pathname only, not full href to prevent redirect loops
  const defaultReturn = window.location.pathname + window.location.search;
  const url = buildPortalLoginUrl(returnUrl || defaultReturn);

  // eslint-disable-next-line no-console
  console.log('[debug erp] Redirecting to portal login:', url);
  window.location.href = url;
}

/**
 * Redirect to portal select-tenant page
 * @param returnUrl - URL to return to after selection (can be relative or full)
 * @param includeFullUrl - If true, use full URL with domain (useful for logout)
 */
export function redirectToPortalSelectTenant(
  returnUrl?: string,
  includeFullUrl: boolean = false,
): void {
  if (typeof window === 'undefined') return;

  // For logout flow, use full URL; otherwise use pathname only to prevent redirect loops
  const defaultReturn = includeFullUrl
    ? getErpBaseUrl() + window.location.pathname + window.location.search
    : window.location.pathname + window.location.search;
  const url = buildPortalSelectTenantUrl(
    returnUrl || defaultReturn,
    includeFullUrl,
  );

  // eslint-disable-next-line no-console
  console.log('[debug erp] Redirecting to portal select-tenant:', url);
  window.location.href = url;
}
