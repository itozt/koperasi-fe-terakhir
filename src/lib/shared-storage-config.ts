/**
 * Shared Storage Configuration
 * Enables cross-subdomain session sharing for cookies.
 *
 * This file must be identical in both Portal-FE and ERP_FE_NEW repositories.
 */

/**
 * Gets the cookie domain for cross-subdomain sharing.
 *
 * @returns
 * - Production: Returns parent domain with leading dot (e.g., ".iimlab.id")
 *   This allows cookies to be shared across koperasi.iimlab.id and other subdomains
 * - Development: Returns undefined (localhost cookies are shared across ports automatically)
 *
 * @example
 * // Production: "koperasi.iimlab.id" → ".iimlab.id"
 * // Development: "localhost" → undefined
 */
export function getSharedCookieDomain(): string | undefined {
  if (typeof window === 'undefined') return undefined;

  const hostname = window.location.hostname;

  // Localhost or IP - don't set domain (browser handles port-based sharing)
  if (
    hostname === 'localhost' ||
    hostname === '127.0.0.1' ||
    /^\d+\.\d+\.\d+\.\d+$/.test(hostname)
  ) {
    return undefined;
  }

  // Production: Extract parent domain
  // e.g., "portal.erplabiim.com" → ".erplabiim.com"
  const parts = hostname.split('.');
  if (parts.length >= 2) {
    // Get last two parts as parent domain with leading dot for subdomain sharing
    return '.' + parts.slice(-2).join('.');
  }

  return undefined;
}

// ============================================================================
// CROSS-DOMAIN REDIRECT VALIDATION
// ============================================================================

/**
 * List of trusted domains for cross-domain redirects.
 * Prevents open redirect attacks by only allowing redirects to these domains.
 */
const TRUSTED_DOMAINS = [
  'iimlab.id', // Production parent domain
  'localhost', // Development
  '127.0.0.1', // Development
];

/**
 * Validates if a redirect URL is safe (belongs to a trusted domain).
 * Prevents open redirect attacks by checking against whitelist.
 *
 * @param url - URL to validate (can be relative path or absolute URL)
 * @returns true if URL is safe to redirect to
 *
 * @example
 * isValidRedirectUrl('/dashboard') // true - relative path
 * isValidRedirectUrl('https://koperasi.iimlab.id/page') // true - trusted subdomain
 * isValidRedirectUrl('https://evil-site.com') // false - untrusted domain
 */
export function isValidRedirectUrl(url: string): boolean {
  // Empty or whitespace - not valid
  if (!url?.trim()) {
    return false;
  }

  // Relative paths are always safe
  if (url.startsWith('/') && !url.startsWith('//')) {
    return true;
  }

  try {
    const parsed = new URL(url);

    // Only allow http and https protocols
    if (!['http:', 'https:'].includes(parsed.protocol)) {
      return false;
    }

    // Check if hostname matches trusted domains
    return TRUSTED_DOMAINS.some(
      domain =>
        parsed.hostname === domain || parsed.hostname.endsWith('.' + domain),
    );
  } catch {
    // Invalid URL format - not valid
    return false;
  }
}
