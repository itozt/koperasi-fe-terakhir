'use client';

/** Pure utilities for serial parsing and comparison */
export function parseSerialFlexible(sn = '') {
  const s = String(sn || '').trim();
  if (!s)
    return {
      prefix: '',
      suffixNum: null as number | null,
      suffixStr: null as string | null,
      canonical: '',
    };

  // Try capture trailing digits as numeric suffix
  const m = s.match(/^(.*?)(\d+)$/);
  if (m) {
    const prefix = m[1];
    const suffixStr = m[2];
    const suffixNum = Number(suffixStr);
    return { prefix, suffixNum, suffixStr, canonical: s };
  }
  // Fallback: no trailing digits
  return {
    prefix: s,
    suffixNum: null as number | null,
    suffixStr: null as string | null,
    canonical: s,
  };
}

export function compareSerialFlexible(a: string, b: string): number {
  const pa = parseSerialFlexible(a);
  const pb = parseSerialFlexible(b);
  // both have numeric suffix and same prefix -> numeric compare
  if (pa.suffixNum != null && pb.suffixNum != null && pa.prefix === pb.prefix) {
    return pa.suffixNum - pb.suffixNum;
  }
  // otherwise compare prefix lexicographically
  if (pa.prefix !== pb.prefix)
    return String(pa.prefix).localeCompare(String(pb.prefix));
  // fallback compare suffix strings
  return String(pa.suffixStr || '').localeCompare(String(pb.suffixStr || ''));
}

export function serialIsWithin(
  rangeStart: string,
  rangeEnd: string,
  serial: string,
): boolean {
  // If all three have numeric suffix and same prefix, compare numerically
  const ps = parseSerialFlexible(rangeStart);
  const pe = parseSerialFlexible(rangeEnd);
  const p = parseSerialFlexible(serial);
  if (
    ps.suffixNum != null &&
    pe.suffixNum != null &&
    p.suffixNum != null &&
    ps.prefix === pe.prefix &&
    ps.prefix === p.prefix
  ) {
    return p.suffixNum >= ps.suffixNum && p.suffixNum <= pe.suffixNum;
  }
  // Fallback to canonical string comparison
  const c = String(serial);
  return c >= String(rangeStart) && c <= String(rangeEnd);
}

export function formatSerialCanonical(sn: string) {
  return String(sn || '').trim();
}
