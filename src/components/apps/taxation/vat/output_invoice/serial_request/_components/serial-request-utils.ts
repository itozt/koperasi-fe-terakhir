'use client';
import type {
  SerialRangeEntity,
  SerialRequestEntity,
  SerialRequestStatus,
} from './serial-request-types';

export const fmtNum = (n: number) => new Intl.NumberFormat('id-ID').format(n);
export const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const downloadText = (
  name: string,
  content: string,
  mime = 'text/plain;charset=utf-8;',
) => {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300);
};

export const ymd = (d: string | Date) =>
  (typeof d === 'string' ? new Date(d) : d).toISOString().slice(0, 10);

export const nowIso = () => new Date().toISOString();

/* ===== Serial generators (simple deterministic) ===== */

const pad = (n: number, width: number) => String(n).padStart(width, '0');

// Create a readable request code like "SR-2025-00123"
export const nextRequestCode = (year: number, seq: number) =>
  `SR-${year}-${pad(seq, 5)}`;

// Build a Coretax-format serial string "AA.BB.CC.XXXXXXXXXXX"
// Defaults: AA=01 (transaction type NORMAL), BB=01 (status), CC=last 2 digits of year
export const makeSerial = (year: number, num: number) => {
  const AA = '01';
  const BB = '01';
  const CC = String(year).slice(-2).padStart(2, '0');
  const seq = String(num).padStart(11, '0');
  return `${AA}.${BB}.${CC}.${seq}`;
};

// Chunk into ranges and return SerialRangeEntity[]
export function generateRangesForRequest(
  req: SerialRequestEntity,
  approvedQty: number,
  chunkSize?: number | null,
): SerialRangeEntity[] {
  const size = Math.max(1, Number(chunkSize || approvedQty));
  const chunks = Math.ceil(approvedQty / size);
  const out: SerialRangeEntity[] = [];
  let cursor = 1;

  for (let i = 0; i < chunks; i++) {
    const remain = approvedQty - i * size;
    const count = Math.min(size, remain);
    const start = cursor;
    const end = cursor + count - 1;
    // Coretax serials use AA.BB.CC.XXXXXXXXXXX where sequence is the incremental number
    const startSerial = makeSerial(req.year, start);
    const endSerial = makeSerial(req.year, end);
    out.push({
      id: `${req.id}-R${i + 1}`,
      request_id: req.id,
      start_serial: startSerial,
      end_serial: endSerial,
      count,
      status: 'AVAILABLE',
      created_date: nowIso(),
    });
    cursor += count;
  }
  return out;
}

/* ===== Status history helpers ===== */
export const buildStatusEntry = (
  from: SerialRequestStatus | null,
  to: SerialRequestStatus,
  reason?: string | null,
  by: string | null = 'system',
  at: string = nowIso(),
) => ({ from, to, by, at, reason: reason ?? null });

export const ensureHistory = (
  hist: SerialRequestEntity['status_history'] | null | undefined,
  entries: Array<ReturnType<typeof buildStatusEntry>>,
): SerialRequestEntity['status_history'] => {
  if (!hist || !hist.data) return { data: [...entries] };
  return { data: [...hist.data, ...entries] };
};
