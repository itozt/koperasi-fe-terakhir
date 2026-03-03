// Shared small utilities for Serial Ranges (frontend-only)

// Accept either legacy 3-part dotted (3.2.8) or Coretax 4-part dotted (2.2.2.11)
export const DOTTED_SERIAL_REGEX =
  /^(?:\d{3}\.\d{2}\.\d{8}|\d{2}\.\d{2}\.\d{2}\.\d{11})$/;
export const ALPHANUM_SERIAL_REGEX = /^[A-Za-z0-9]+$/; // e.g., PRF62025005201

export function isValidDottedSerial(s: string): boolean {
  return DOTTED_SERIAL_REGEX.test(String(s || ''));
}

export function isValidAlphaNumSerial(s: string): boolean {
  return ALPHANUM_SERIAL_REGEX.test(String(s || ''));
}

// Accept either dotted numeric or alphanumeric serial formats
export function isValidSerialFlexible(s: string): boolean {
  const v = String(s || '').trim();
  return isValidDottedSerial(v) || isValidAlphaNumSerial(v);
}

// Convert dotted serial into a digit-only string (preserves leading zeros).
// Returns null when input doesn't match dotted formats.
export function parseDottedSerial(s: string): string | null {
  if (!isValidDottedSerial(s)) return null;
  // remove dots and return the digit string
  const digits = String(s).replaceAll('.', '');
  return digits.match(/^\d+$/) ? digits : null;
}

// Create a comparable value from any supported serial
// - dotted numeric -> number
// - alphanumeric -> uppercase string (lex ordering, assumes fixed-length padding in data)
export function toComparableSerial(
  s: string,
): { kind: 'numstr'; v: string } | { kind: 'str'; v: string } | null {
  const val = String(s || '').trim();
  if (isValidDottedSerial(val)) {
    const digits = parseDottedSerial(val);
    return digits == null ? null : { kind: 'numstr', v: digits };
  }
  if (isValidAlphaNumSerial(val)) {
    return { kind: 'str', v: val.toUpperCase() };
  }
  return null;
}

// Compare two dotted serials; returns -1 if a<b, 0 if equal, 1 if a>b. Invalid sorts last.
export function compareDottedSerial(a: string, b: string): number {
  const an = parseDottedSerial(a);
  const bn = parseDottedSerial(b);
  if (an == null && bn == null) return 0;
  if (an == null) return 1;
  if (bn == null) return -1;
  // both are digit-strings; compare by length first (should be equal for same format), then lexicographically
  if (an.length !== bn.length) return an.length < bn.length ? -1 : 1;
  return an === bn ? 0 : an < bn ? -1 : 1;
}

export function formatNumber(n?: number): string {
  return typeof n === 'number' && Number.isFinite(n)
    ? new Intl.NumberFormat('id-ID').format(n)
    : '—';
}

export function intervalsOverlap(
  aStart: number,
  aEnd: number,
  bStart: number,
  bEnd: number,
): boolean {
  return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd);
}

// Generic overlap check for serials (supports dotted numeric and alphanumeric)
// If both query values are invalid/empty, returns true (no filtering).
// If kinds mismatch between query and row, falls back to row kind and ignores invalid query sides.
export function intervalsOverlapSerial(
  qStart: string | null | undefined,
  qEnd: string | null | undefined,
  rStart: string,
  rEnd: string,
): boolean {
  const rS = toComparableSerial(rStart);
  const rE = toComparableSerial(rEnd);
  if (!rS || !rE) return false; // row must be valid

  const qS0 = qStart ? toComparableSerial(qStart) : null;
  const qE0 = qEnd ? toComparableSerial(qEnd) : null;

  // No valid query: don't filter by serial
  if (!qS0 && !qE0) return true;

  // Normalize query kinds to row kind where possible
  const kind = rS.kind; // assume same for rE by data integrity
  const qS = qS0 && qS0.kind === kind ? qS0 : null;
  const qE = qE0 && qE0.kind === kind ? qE0 : null;

  // Numeric-string kind: compare digit-strings safely (lexicographic after padding)
  if (kind === 'numstr' && rE.kind === 'numstr') {
    const QMIN = '';
    const QMAX = '\uffff\uffff\uffff\uffff\uffff';
    const aStart: string = qS && qS.kind === 'numstr' ? qS.v : QMIN;
    const aEnd: string = qE && qE.kind === 'numstr' ? qE.v : QMAX;
    const bStart: string = rS.v as string;
    const bEnd: string = rE.v as string;
    // ensure same length by left-padding shorter query bounds with zeros if needed
    const maxLen = Math.max(
      aStart.length,
      aEnd.length,
      bStart.length,
      bEnd.length,
    );
    const pad = (s: string) => s.padStart(maxLen, '0');
    const Astart = pad(aStart);
    const Aend = pad(aEnd);
    const Bstart = pad(bStart);
    const Bend = pad(bEnd);
    return Astart.localeCompare(Bend) <= 0 && Bstart.localeCompare(Aend) <= 0;
  }

  // kind === 'str' -> lexicographic compare
  if (rS.kind === 'str' && rE.kind === 'str') {
    const QMIN_S = '';
    const QMAX_S = '\uffff\uffff\uffff\uffff';
    const aStartS: string = qS && qS.kind === 'str' ? qS.v : QMIN_S;
    const aEndS: string = qE && qE.kind === 'str' ? qE.v : QMAX_S;
    const bStartS: string = rS.v as string;
    const bEndS: string = rE.v as string;
    // overlap if aStart <= bEnd && bStart <= aEnd
    return (
      aStartS.localeCompare(bEndS) <= 0 && bStartS.localeCompare(aEndS) <= 0
    );
  }

  return false;
}

export function dateOverlap(
  aFrom: string,
  aTo?: string | null,
  bFrom?: string,
  bTo?: string | null,
): boolean {
  // Empty bFrom means always overlap; same with aTo/bTo omitted treated as open-ended
  const aStart = new Date(aFrom).getTime();
  const aEnd = aTo ? new Date(aTo).getTime() : Number.POSITIVE_INFINITY;
  const bStart = bFrom ? new Date(bFrom).getTime() : Number.NEGATIVE_INFINITY;
  const bEnd = bTo ? new Date(bTo).getTime() : Number.POSITIVE_INFINITY;
  return Math.max(aStart, bStart) <= Math.min(aEnd, bEnd);
}

// Simple sanitizer for note text when composing CSV or tooltips
export function sanitizeText(s: unknown): string {
  return String(s ?? '')
    .replace(/[\r\n]+/g, ' ')
    .trim();
}

// Extract invoice status code (BB) from Coretax dotted serial and provide a label.
export function getInvoiceTypeFromSerial(s: string): {
  code: string | null;
  label: string;
} {
  const digits = parseDottedSerial(String(s || ''));
  if (!digits || digits.length < 6) return { code: null, label: 'UNKNOWN' };
  // Coretax layout: AA(2) BB(2) CC(2) SEQ(11)
  const code = digits.substr(2, 2);
  const label =
    code === '00'
      ? 'NORMAL'
      : code === '01'
        ? 'PENGGANTI'
        : code === '02'
          ? 'RETUR'
          : 'UNKNOWN';
  return { code, label };
}
