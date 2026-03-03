'use client';

import dayjs from 'dayjs';

import { compareSerialFlexible } from './serial-utils';

// Minimal local types matching the fields used by the utils
export type LocalInvoice = {
  id: string;
  invoice_date: string;
  branch_id: string;
  status_id?: string;
};

export type LocalRange = {
  id: string;
  branch_id: string;
  start_serial: string;
  end_serial: string;
  effective_from: string;
  effective_to?: string | null;
};

export type LocalSerial = {
  id: string;
  range_id: string;
  serial_number: string;
  status: 'AVAILABLE' | 'RESERVED' | 'USED';
  reserved_at?: string | null;
  used_at?: string | null;
  notes?: string | null;
};

export function isWithinDateRange(
  dateStr: string,
  fromStr: string,
  toStr?: string | null,
) {
  const d = dayjs(dateStr);
  if (!d.isValid()) return false;

  // If the range has no effective_from defined (empty string / null / undefined)
  // treat it as an open-start range. This makes ranges without explicit
  // effective_from match any invoice date prior to effective_to (if provided),
  // or always match when neither bound is provided.
  const hasFrom = !!fromStr;
  const hasTo = !!toStr;
  const f = hasFrom ? dayjs(fromStr as string) : null;
  const t = hasTo ? dayjs(toStr as string) : null;

  // If from is present but invalid, consider the range non-matching.
  if (hasFrom && !(f && f.isValid())) return false;
  // If to is present but invalid, ignore the to bound.

  if (!hasFrom) {
    if (t && t.isValid()) {
      return !d.isAfter(t, 'day');
    }
    return true; // open range with no bounds
  }

  // hasFrom && f is valid
  if (t && t.isValid()) {
    return !d.isBefore(f as dayjs.Dayjs, 'day') && !d.isAfter(t, 'day');
  }
  return !d.isBefore(f as dayjs.Dayjs, 'day');
}
export function computeEligibleRanges(
  ranges: LocalRange[],
  invoice: LocalInvoice,
) {
  // If invoice.branch_id is falsy/empty, ignore branch matching and match by
  // date only. This makes the util tolerant when callers intentionally omit
  // branch filtering (e.g. tenant-wide ranges).
  return ranges.filter(r => {
    const dateMatch = isWithinDateRange(
      invoice.invoice_date,
      r.effective_from,
      r.effective_to,
    );
    if (!dateMatch) return false;
    if (!invoice.branch_id) return true;
    return r.branch_id === invoice.branch_id;
  });
}

export function computeMetrics(
  eligibleRanges: LocalRange[],
  serials: LocalSerial[],
) {
  return eligibleRanges.map(r => {
    const rows = serials.filter(s => s.range_id === r.id);
    const alloc = rows.length;
    const used = rows.filter(s => s.status === 'USED').length;
    const resv = rows.filter(s => s.status === 'RESERVED').length;
    const avail = rows.filter(s => s.status === 'AVAILABLE').length;
    const pct = alloc > 0 ? Math.round((used / alloc) * 100) : 0;
    return {
      range: r,
      allocated: alloc,
      used,
      reserved: resv,
      available: avail,
      pct,
    };
  });
}

export function computeAvailableSerials(
  serials: LocalSerial[],
  eligibleRanges: LocalRange[],
  selectedRangeId?: string,
) {
  const allowedRangeIds = new Set(
    (selectedRangeId
      ? eligibleRanges.filter(r => r.id === selectedRangeId)
      : eligibleRanges
    ).map(r => r.id),
  );
  const pool = serials.filter(
    s => s.status === 'AVAILABLE' && allowedRangeIds.has(s.range_id),
  );
  // Use flexible comparison for sorting
  return pool.sort((a, b) =>
    compareSerialFlexible(a.serial_number, b.serial_number),
  );
}
