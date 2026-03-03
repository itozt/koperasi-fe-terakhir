// Simple utilities for idempotency and correlation headers (no external deps)

function hex(bytes: Uint8Array) {
  return Array.from(bytes)
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

function randomBytes(len = 16): Uint8Array {
  // Prefer Web Crypto
  const globalCrypto = (globalThis as unknown as { crypto?: Crypto }).crypto;
  if (globalCrypto && typeof globalCrypto.getRandomValues === 'function') {
    const arr = new Uint8Array(len);
    globalCrypto.getRandomValues(arr);
    return arr;
  }

  // As a last resort, allow non-crypto Math.random only if explicitly enabled via
  // process.env.ALLOW_INSECURE_UUIDS = 'true' in Node.js or window.__ALLOW_INSECURE_UUIDS = true in browser.
  const allowInsecure =
    typeof process !== 'undefined' &&
    (process as unknown as { env?: Record<string, string> }).env
      ?.ALLOW_INSECURE_UUIDS === 'true'
      ? true
      : typeof (globalThis as unknown as { __ALLOW_INSECURE_UUIDS?: unknown })
          .__ALLOW_INSECURE_UUIDS !== 'undefined' &&
        !!(globalThis as unknown as { __ALLOW_INSECURE_UUIDS?: unknown })
          .__ALLOW_INSECURE_UUIDS;

  if (!allowInsecure) {
    throw new Error(
      'Secure random source not available for UUID generation. Enable ALLOW_INSECURE_UUIDS only for non-production environments.',
    );
  }

  // Non-crypto fallback (insecure)
  const arr = new Uint8Array(len);
  for (let i = 0; i < len; i++) arr[i] = Math.floor(Math.random() * 256);
  return arr;
}

export function generateUUIDv4(): string {
  // If runtime provides a secure randomUUID, use it (Node >=20 / modern browsers)
  try {
    const globalCrypto = (globalThis as unknown as { crypto?: Crypto }).crypto;
    if (
      globalCrypto &&
      typeof (globalCrypto as unknown as { randomUUID?: () => string })
        .randomUUID === 'function'
    ) {
      return (
        globalCrypto as unknown as { randomUUID: () => string }
      ).randomUUID();
    }
  } catch {
    // ignore and fall back to manual generation
  }

  const rnds = randomBytes(16);
  // Per RFC 4122 §4.4
  rnds[6] = (rnds[6] & 0x0f) | 0x40;
  rnds[8] = (rnds[8] & 0x3f) | 0x80;
  const h = hex(rnds);
  return `${h.substring(0, 8)}-${h.substring(8, 12)}-${h.substring(
    12,
    16,
  )}-${h.substring(16, 20)}-${h.substring(20)}`;
}

export function generateIdempotencyKey(prefix = 'purchase:dp'): string {
  return `${prefix}:${generateUUIDv4()}`;
}

export function generateCorrelationId(): string {
  return `req-${generateUUIDv4()}`;
}
