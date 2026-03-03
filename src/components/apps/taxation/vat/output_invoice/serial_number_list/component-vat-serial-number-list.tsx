'use client';

import { Download as IconDownload, Printer as IconPrinter } from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import type { InvoiceSerialNumberEntity } from '@/hooks/taxation/vat/output_invoice/serial_number_list/types';
import { useBulkCreateInvoiceSerialNumbers } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useBulkCreateVatSerialNumberList';
import { useCreateInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useCreateVatSerialNumberList';
import { useGenerateCsvInvoiceSerialNumberV2 } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useGenerateCsvVatSerialNumberList';
import { useGetAllInvoiceSerialNumbers } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useGetAllVatSerialNumberList';
import { useHardDeleteInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useHardDeleteVatSerialNumberList';
import { useRestoreInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useRestoreVatSerialNumberList';
import type { SearchInvoiceSerialNumberParams } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useSearchVatSerialNumberList';
import { useSearchInvoiceSerialNumbers } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useSearchVatSerialNumberList';
import { useSoftDeleteInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useSoftDeleteVatSerialNumberList';
import { useUpdateInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useUpdateVatSerialNumberList';
import type { SerialRangeDropdownItem } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useDropdownSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRanges';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

import ModalBulkInvoiceSerialNumbers from './_components/modal-bulk-create-vat-serial-number-list';
import ModalCreateInvoiceSerialNumber from './_components/modal-create-vat-serial-number-list';
import ModalUpdateInvoiceSerialNumber from './_components/modal-update-vat-serial-number-list';
import VATSerialNumberListTable from './_components/vat-serial-number-list-table';

/* =========================================================================================
   Masters & Utils (selaras modul Serial Ranges)
========================================================================================= */
type RangeStatus = 'ACTIVE' | 'EXHAUSTED' | 'REVOKED' | 'PENDING';
type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID';

const SERIAL_RE = /^\d{3}\.\d{2}\.\d{8}$/;
const fmtNum = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const nowIso = () => new Date().toISOString();

/* =========================================================================================
   Types
========================================================================================= */
export type InvoiceSerialRange = {
  id: string;
  taxpayer_id: string; // removed from UI usage
  taxpayer?: unknown; // no UI usage
  branch_id?: string | null; // no UI usage
  branch?: unknown | null; // no UI usage
  start_serial: string; // 010.25.00000001
  end_serial: string; // 010.25.00000100
  effective_from: string; // YYYY-MM-DD
  effective_to?: string | null;
  status_id: RangeStatus;
  allocated_count?: number;
  used_count?: number;
  notes?: string | null;
  is_deleted?: boolean;
  created_at: string;
  updated_at: string;
};

export type InvoiceSerialNumber = {
  id: string;
  range_id: string;
  range?: InvoiceSerialRange;
  serial_number: string; // 010.25.00000001
  status: SerialStatus; // AVAILABLE | RESERVED | USED | VOID
  reserved_at?: string | null; // YYYY-MM-DD
  used_at?: string | null; // YYYY-MM-DD
  invoice_id?: string | null; // invoice reference
  notes?: string | null;
  is_deleted?: boolean;
  created_at: string;
  updated_at: string;
};

export type InvoiceSerialNumberForm = Omit<
  InvoiceSerialNumber,
  'id' | 'created_at' | 'updated_at' | 'range' | 'is_deleted'
>;

/* =========================================================================================
   Dummy data — konsisten dengan modul Serial Ranges
========================================================================================= */
// Ranges are sourced from API: derive unique ranges from invoice serial number rows

/* serial helpers */
const last8 = (s: string) => Number(s.split('.').pop() || '0');
// helper removed: server data used for rows

const getPrefix3yy = (serial: string) =>
  serial.split('.').slice(0, 2).join('.'); // 010.25

/* Make some realistic serial numbers inside ranges */
// NOTE: Serial rows now come directly from API via `useSearchInvoiceSerialNumbers`.

/* =========================================================================================
   Component
========================================================================================= */
const ComponentInvoiceSerialNumbers: React.FC = () => {
  /* ========= Filters ========= */
  const [rangeId, setRangeId] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<SerialStatus | ''>('');
  const [includeDeleted, setIncludeDeleted] = useState<boolean>(true);
  const [onlyDeleted, setOnlyDeleted] = useState<boolean>(false);

  /* ========= Data ========= */
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<
    InvoiceSerialNumber | undefined
  >(undefined);

  // mutations
  const createMutation = useCreateInvoiceSerialNumber();
  const updateMutation = useUpdateInvoiceSerialNumber();
  const bulkCreateMutation = useBulkCreateInvoiceSerialNumbers();
  const softDeleteMutation = useSoftDeleteInvoiceSerialNumber();
  const hardDeleteMutation = useHardDeleteInvoiceSerialNumber();
  const restoreMutation = useRestoreInvoiceSerialNumber();

  // Build search params and query
  const searchParams = useMemo<SearchInvoiceSerialNumberParams>(() => {
    const p: SearchInvoiceSerialNumberParams = {};
    if (rangeId) p.range_id = rangeId as string;
    if (statusFilter) p.status = statusFilter as string;
    p.includeRelation = true;
    p.includeDeleted = includeDeleted;
    // request unbounded results by default (no internal limit)
    p.isLimited = false;
    return p;
  }, [rangeId, statusFilter, includeDeleted]);

  const searchQuery = useSearchInvoiceSerialNumbers(searchParams, 'GET');

  const apiRows = useMemo<InvoiceSerialNumber[]>(() => {
    const items =
      (searchQuery.data?.data?.data as InvoiceSerialNumberEntity[]) || [];
    return items.map(x => {
      const created_at = x.created_date || nowIso();
      const updated_at = x.updated_date || nowIso();
      const range = x.range
        ? {
            id: x.range.id,
            start_serial: x.range.start_serial ?? '',
            end_serial: x.range.end_serial ?? '',
            // other fields not provided by DTO (keep minimal shape)
            taxpayer_id: '',
            branch_id: null,
            effective_from: String(created_at).slice(0, 10),
            effective_to: null,
            status_id: 'ACTIVE',
            allocated_count: undefined,
            used_count: undefined,
            notes: null,
            is_deleted: false,
            created_at: String(created_at),
            updated_at: String(updated_at),
          }
        : undefined;
      return {
        id: x.id,
        range_id: x.range_id,
        range,
        serial_number: x.serial_number,
        status:
          (x.status &&
            typeof x.status === 'object' &&
            (x.status.code as string)) ||
          (typeof x.status === 'string' && x.status) ||
          ((x as unknown as Record<string, unknown>)['status_id'] as
            | string
            | undefined) ||
          'AVAILABLE',
        reserved_at: x.reserved_at
          ? String(x.reserved_at).substring(0, 10)
          : null,
        used_at: x.used_at ? String(x.used_at).substring(0, 10) : null,
        invoice_id: (x.invoice && x.invoice.id) || x.invoice_id || null,
        notes: x.notes ?? null,
        is_deleted: x.is_deleted ?? false,
        created_at: String(created_at),
        updated_at: String(updated_at),
      } as InvoiceSerialNumber;
    });
  }, [searchQuery.data]);

  const rows = apiRows;

  const genCsvQuery = useGenerateCsvInvoiceSerialNumberV2({
    includeDeleted,
    includeRelation: true,
    filter: {},
  });

  // Dropdown for ranges (filter) — use dedicated dropdown endpoint
  const dropdownRangesQuery = useDropdownSerialRanges({
    includeDeleted: false,
  });

  // Fetch all invoice serial numbers (with relation) to derive ranges for dropdowns
  const allSerialsQuery = useGetAllInvoiceSerialNumbers({
    includeDeleted: false,
    includeRelation: false,
  });

  const exportCSV = async () => {
    try {
      const res = await genCsvQuery.refetch();
      const blob = res?.data;
      if (!blob) {
        Swal.fire('Error', 'Failed to generate CSV', 'error');
        return;
      }
      const url = window.URL.createObjectURL(blob as Blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `vat_serial_numbers_${(rangeId || 'all').replace(
        '-',
        '',
      )}.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 300);
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        e?.response?.data?.message || e?.message || 'Failed to export CSV';
      Swal.fire('Error', msg, 'error');
    }
  };

  // Set default range to first dropdown item when it becomes available
  React.useEffect(() => {
    try {
      const items = dropdownRangesQuery.data?.data ?? [];
      if (!rangeId && items.length > 0) {
        setRangeId(items[0].id);
      }
    } catch {
      // ignore
    }
  }, [dropdownRangesQuery.data, rangeId]);

  // Refetch serial numbers on init and whenever filters change
  React.useEffect(() => {
    // initial fetch when component mounts + whenever key filters change
    searchQuery.refetch();
  }, [rangeId, statusFilter, includeDeleted, onlyDeleted, searchQuery]);

  const openEdit = (row?: InvoiceSerialNumber) => {
    setCurrentEdit(row);
    setEditOpen(!!row);
  };

  /* ========= Derived ========= */
  const allRanges: InvoiceSerialRange[] = React.useMemo(() => {
    const rowsFromApi = (allSerialsQuery.data?.rows ||
      []) as InvoiceSerialNumberEntity[];
    const map: Record<string, InvoiceSerialRange> = {};
    rowsFromApi.forEach(r => {
      const rg = r.range;
      if (rg && rg.id) {
        map[rg.id] = {
          id: rg.id,
          taxpayer_id: '',
          taxpayer: undefined,
          branch_id: null,
          branch: null,
          start_serial: rg.start_serial ?? '',
          end_serial: rg.end_serial ?? '',
          effective_from: String(r.created_date ?? '')?.slice(0, 10) || '',
          effective_to: null,
          status_id: 'ACTIVE',
          allocated_count: undefined,
          used_count: undefined,
          notes: null,
          is_deleted: !!r.is_deleted,
          created_at: String(r.created_date ?? ''),
          updated_at: String(r.updated_date ?? ''),
        };
      }
    });
    return Object.values(map);
  }, [allSerialsQuery.data]);
  const sorted = useMemo(() => {
    const coll = new Intl.Collator('id', {
      numeric: true,
      sensitivity: 'base',
    });
    return [...rows].sort((a, b) => {
      const ra = a.range?.effective_from || '';
      const rb = b.range?.effective_from || '';
      if (ra !== rb) return coll.compare(ra, rb);
      return coll.compare(a.serial_number, b.serial_number);
    });
  }, [rows]);

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (!includeDeleted && r.is_deleted) return false;
      if (onlyDeleted && !r.is_deleted) return false;
      if (rangeId && r.range_id !== rangeId) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      return true;
    });
  }, [sorted, includeDeleted, onlyDeleted, rangeId, statusFilter]);

  const totals = useMemo(() => {
    const count = filtered.length;
    const by = (st: SerialStatus) =>
      filtered.filter(r => r.status === st).length;
    return {
      count,
      available: by('AVAILABLE'),
      reserved: by('RESERVED'),
      used: by('USED'),
      voided: by('VOID'),
      deleted: filtered.filter(r => r.is_deleted).length,
    };
  }, [filtered]);

  /* ========= CRUD helpers ========= */
  const softDelete = async (row: InvoiceSerialNumber) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Soft Delete',
      text: `Tandai serial ${row.serial_number} sebagai deleted?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, mark deleted',
      confirmButtonColor: '#ef4444',
    });
    if (!isConfirmed) return;
    try {
      await softDeleteMutation.mutateAsync({ id: row.id });
      await searchQuery.refetch();
      Swal.fire('Deleted', 'Serial ditandai deleted.', 'success');
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        e?.response?.data?.message ||
        e?.message ||
        'Gagal melakukan soft delete';
      Swal.fire('Error', msg, 'error');
    }
  };

  const restore = async (row: InvoiceSerialNumber) => {
    try {
      await restoreMutation.mutateAsync({ id: row.id });
      await searchQuery.refetch();
      Swal.fire('Restored', 'Serial dipulihkan.', 'success');
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        e?.response?.data?.message || e?.message || 'Gagal restore serial';
      Swal.fire('Error', msg, 'error');
    }
  };

  const hardDelete = async (row: InvoiceSerialNumber) => {
    const { isConfirmed } = await Swal.fire({
      title: 'Hard Delete',
      text: `Hapus permanen ${row.serial_number}? Tindakan tidak dapat dibatalkan.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#ef4444',
    });
    if (!isConfirmed) return;
    try {
      await hardDeleteMutation.mutateAsync(row.id);
      await searchQuery.refetch();
      Swal.fire('Removed', 'Serial dihapus permanen.', 'success');
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        e?.response?.data?.message || e?.message || 'Gagal hard delete';
      Swal.fire('Error', msg, 'error');
    }
  };

  const withinRange = (
    range: InvoiceSerialRange | undefined,
    serial: string,
  ) => {
    if (!range) return false;
    if (!SERIAL_RE.test(serial)) return false;
    if (getPrefix3yy(serial) !== getPrefix3yy(range.start_serial)) return false;
    const v = last8(serial);
    return v >= last8(range.start_serial) && v <= last8(range.end_serial);
  };

  const existsSerial = (serial: string) =>
    rows.some(r => r.serial_number === serial && !r.is_deleted);

  const createOne = async (payload: InvoiceSerialNumberForm) => {
    const range = allRanges.find(r => r.id === payload.range_id);
    if (!withinRange(range, payload.serial_number)) {
      Swal.fire(
        'Error',
        'Serial tidak sesuai dengan rentang yang dipilih.',
        'error',
      );
      return;
    }
    if (existsSerial(payload.serial_number)) {
      Swal.fire('Error', 'Serial sudah ada.', 'error');
      return;
    }
    if (payload.status === 'USED' && !payload.used_at) {
      Swal.fire('Error', 'Status USED wajib memiliki Used At.', 'error');
      return;
    }
    if (payload.status === 'RESERVED' && !payload.reserved_at) {
      Swal.fire(
        'Error',
        'Status RESERVED wajib memiliki Reserved At.',
        'error',
      );
      return;
    }
    try {
      await createMutation.mutateAsync(payload);
      await searchQuery.refetch();
      setCreateOpen(false);
      Swal.fire('Created', 'Serial berhasil dibuat.', 'success');
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg = e?.response?.data?.message || e?.message || 'Create failed';
      Swal.fire('Error', msg, 'error');
    }
  };

  const updateOne = async (
    id: string,
    changed: Partial<InvoiceSerialNumberForm>,
  ) => {
    try {
      await updateMutation.mutateAsync({ id, payload: changed });
      await searchQuery.refetch();
      setEditOpen(false);
      Swal.fire('Updated', 'Serial berhasil diupdate.', 'success');
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg = e?.response?.data?.message || e?.message || 'Update failed';
      Swal.fire('Error', msg, 'error');
    }
  };

  const bulkCreate = async (items: InvoiceSerialNumberForm[]) => {
    try {
      await bulkCreateMutation.mutateAsync(items);
      await searchQuery.refetch();
      setBulkOpen(false);
      Swal.fire(
        'Created',
        `${items.length} serial ditambahkan (valid).`,
        'success',
      );
    } catch (err) {
      const e = err as {
        response?: { data?: { message?: string } };
        message?: string;
      };
      const msg =
        e?.response?.data?.message || e?.message || 'Bulk create failed';
      Swal.fire('Error', msg, 'error');
    }
  };

  /* ========= CSV ========= */
  // CSV download is handled by server export (exportCSV)

  /* ========= Print ========= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    if (rangeId) summary.push(`Range: ${rangeId}`);
    // activityMonth filter removed
    if (statusFilter) summary.push(`Status: ${statusFilter}`);
    if (!includeDeleted) summary.push('Exclude Deleted');
    if (onlyDeleted) summary.push('Only Deleted');
    // search filter removed

    const thead = `<thead><tr>
      <th style="width:140px">Serial</th>
      <th style="width:160px">Range</th>
      <th style="width:110px">Status</th>
      <th style="width:110px">Reserved At</th>
      <th style="width:110px">Used At</th>
      <th style="width:160px">Invoice</th>
      <th style="width:220px">Notes</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
        <td>${escapeHtml(r.serial_number)}</td>
        <td>${escapeHtml(
          r.range
            ? `${r.range.start_serial} → ${r.range.end_serial}`
            : r.range_id,
        )}</td>
  <td>${r.status}${r.is_deleted ? ' (deleted)' : ''}</td>
        <td>${r.reserved_at || '—'}</td>
        <td>${r.used_at || '—'}</td>
        <td>${escapeHtml(r.invoice_id || '—')}</td>
        <td>${escapeHtml(r.notes || '—')}</td>
      </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Invoice Serial Numbers</title>
      <meta charset="utf-8" />
      <style>
        @page { size: A4 landscape; margin: 14mm; }
        html,body { font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif; font-size:12px; color:#0f172a; }
        h1 { font-size:18px; margin:0 0 4px; font-weight:600; letter-spacing:.5px; }
        .meta { font-size:11px; color:#475569; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:12px; }
        .summary { background:#f1f5f9; border:1px solid #e2e8f0; padding:8px 10px; border-radius:6px; margin:0 0 14px; display:flex; flex-wrap:wrap; gap:10px; }
        table { width:100%; border-collapse:separate; border-spacing:0; box-shadow:0 0 0 1px #e2e8f0; border-radius:8px; overflow:hidden; }
        thead th { background:#f8fafc; color:#0f172a; font-weight:600; text-align:left; padding:8px 10px; font-size:11px; border-bottom:1px solid #e2e8f0; position:sticky; top:0; }
        tbody td { padding:6px 10px; border-bottom:1px solid #f1f5f9; vertical-align:top; }
        tbody tr:nth-child(even) td { background:#fcfdfe; }
        tbody tr { break-inside: avoid; }
        .num { text-align:right; white-space:nowrap; }
        footer { margin-top:14px; font-size:10px; color:#64748b; text-align:right; }
        .watermark { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; font-size:56px; font-weight:700; color:#0f172a0d; pointer-events:none; user-select:none; }
      </style>
    </head><body>
      <div class="watermark">CONFIDENTIAL</div>
      <header>
        <h1>Invoice Serial Numbers</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total: ${fmtNum(totals.count)}</span>
          <span>Available: ${fmtNum(totals.available)}</span>
          <span>Reserved: ${fmtNum(totals.reserved)}</span>
          <span>Used: ${fmtNum(totals.used)}</span>
          <span>Void: ${fmtNum(totals.voided)}</span>
          <span>Deleted: ${fmtNum(totals.deleted)}</span>
        </div>
        ${
          summary.length
            ? `<div class="summary">${summary
                .map(s => `<span>${s}</span>`)
                .join('')}</div>`
            : ''
        }
      </header>
      <main>
        <table>${thead}${tbody}</table>
      </main>
      <footer>Generated by ERP Taxation Module • ${now}</footer>
      <script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script>
    </body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  /* ========= Filters panel ========= */
  const Filters = (
    <div className='rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm'>
      <div className='flex items-center justify-between mb-4'>
        <h2 className='text-sm font-semibold text-slate-800 dark:text-slate-200'>
          Filters
        </h2>
        <div className='flex items-center gap-3 text-xs text-slate-600'>
          <span>
            <span className='font-semibold'>Total:</span> {totals.count}
          </span>
          <button
            className='btn btn-outline-secondary btn-xs'
            onClick={() => {
              setRangeId('');
              setStatusFilter('');
              setIncludeDeleted(true);
              setOnlyDeleted(false);
            }}
          >
            Clear
          </button>
        </div>
      </div>

      {/* Row 1: Range, Status, Activity Month */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-4'>
        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Range</label>
          <DropdownApiSearch<SerialRangeDropdownItem>
            label=''
            value={rangeId}
            dropdownMenuWidth={840}
            onChange={item =>
              setRangeId(typeof item === 'string' ? item : (item?.id ?? ''))
            }
            placeholder='Choose range...'
            useApiHook={() => ({
              data: (dropdownRangesQuery.data?.data ??
                []) as SerialRangeDropdownItem[],
              isLoading: dropdownRangesQuery.isLoading,
              error: dropdownRangesQuery.error,
            })}
            getOptions={d => (Array.isArray(d) ? d : [])}
            getLabel={it => `${it.start_serial} → ${it.end_serial}`}
            getValue={it => it.id}
            searchFilter={(it, s) =>
              `${it.id} ${it.start_serial} ${it.end_serial}`
                .toLowerCase()
                .includes(s.toLowerCase())
            }
          />
          <p className='mt-1 text-[11px] text-slate-500'>
            Pilih rentang serial untuk memfokuskan daftar.
          </p>
        </div>
        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Status</label>
          <div className='inline-flex rounded-md shadow-sm border border-slate-200 overflow-hidden bg-white dark:bg-slate-900 dark:border-slate-700'>
            {[
              { key: '', label: 'All' },
              { key: 'AVAILABLE', label: 'Available' },
              { key: 'RESERVED', label: 'Reserved' },
              { key: 'USED', label: 'Used' },
              { key: 'VOID', label: 'Void' },
            ].map((opt, idx, arr) => (
              <button
                key={opt.key || 'all'}
                type='button'
                onClick={() => setStatusFilter(opt.key as SerialStatus | '')}
                className={`px-3 py-2 text-xs ${
                  (statusFilter || '') === opt.key
                    ? 'bg-slate-900 text-white dark:bg-slate-600'
                    : 'bg-white text-slate-700 hover:bg-slate-50 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                } ${
                  idx !== arr.length - 1
                    ? 'border-r border-slate-200 dark:border-slate-700'
                    : ''
                }`}
                aria-pressed={(statusFilter || '') === opt.key}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
        {/* Activity Month filter removed */}
      </div>

      {/* Row 2: Deleted toggles */}
      <div className='grid grid-cols-1 lg:grid-cols-12 gap-4 mt-2'>
        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Deleted Records</label>
          <div className='flex items-center gap-6 text-xs text-slate-600'>
            <label className='inline-flex items-center gap-2'>
              <input
                type='checkbox'
                className='form-checkbox'
                checked={includeDeleted}
                onChange={e => {
                  setIncludeDeleted(e.target.checked);
                  if (!e.target.checked) setOnlyDeleted(false);
                }}
              />
              Include Deleted
            </label>
            <label className='inline-flex items-center gap-2'>
              <input
                type='checkbox'
                className='form-checkbox'
                checked={onlyDeleted}
                onChange={e => {
                  setOnlyDeleted(e.target.checked);
                  if (e.target.checked) setIncludeDeleted(true);
                }}
              />
              Only Deleted
            </label>
          </div>
        </div>
      </div>
    </div>
  );

  /* ========= Top actions ========= */
  const TopActions = (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <button
        className='btn btn-primary btn-sm'
        onClick={() => setCreateOpen(true)}
      >
        Create Serial
      </button>
      <button
        className='btn btn-primary btn-sm'
        onClick={() => setBulkOpen(true)}
      >
        Bulk Insert (Paste)
      </button>

      <div className='mx-2 h-6 w-px bg-slate-300' />

      <button className='btn btn-outline-secondary btn-sm' onClick={exportCSV}>
        <IconDownload className='h-5 w-5 mr-1 inline' /> Export CSV
      </button>
      <button
        className='btn btn-outline-secondary btn-sm'
        onClick={handlePrint}
      >
        <IconPrinter className='h-5 w-5 mr-1 inline' /> Print
      </button>
    </div>
  );

  /* ========= Render ========= */
  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>Invoice Serial Numbers</h1>
        <p className='text-sm text-slate-600'>
          Kelola nomor seri faktur pajak (NSFP) per rentang. Dukung status
          AVAILABLE/RESERVED/USED/VOID, catat tanggal reservasi/pemakaian &
          keterkaitan invoice. Soft-delete/restore untuk auditing.
        </p>
      </div>

      {/* Filters */}
      {Filters}

      {/* Top actions */}
      {TopActions}

      {/* Table */}
      <div
        ref={printRef}
        className='rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm'
      >
        <VATSerialNumberListTable
          data={filtered}
          isLoading={searchQuery.isLoading}
          onEditRow={row => openEdit(row as InvoiceSerialNumber)}
          onBulkInsert={() => setBulkOpen(true)}
          onPrint={handlePrint}
          exportCSV={exportCSV}
          deleteFunc={softDelete}
          hardDeleteFunc={hardDelete}
          restoreFunc={restore}
          onCreate={() => setCreateOpen(true)}
        />
      </div>

      {/* Modals */}
      <ModalCreateInvoiceSerialNumber
        modal={createOpen}
        setModal={setCreateOpen}
        onSubmit={form => {
          createOne(form);
          Swal.fire('Created', 'Serial berhasil dibuat.', 'success');
        }}
        master={{ ranges: allRanges }}
      />

      <ModalUpdateInvoiceSerialNumber
        modalEdit={editOpen}
        setModalEdit={o => setEditOpen(o)}
        currentData={currentEdit}
        onSubmit={changed => {
          if (!currentEdit) return;
          // Validate if serial changed or range changed
          const newSerial = changed.serial_number ?? currentEdit.serial_number;
          const newRangeId = changed.range_id ?? currentEdit.range_id;
          const newRange = allRanges.find(r => r.id === newRangeId);
          if (!withinRange(newRange, newSerial)) {
            Swal.fire(
              'Error',
              'Serial tidak sesuai dengan rentang yang dipilih.',
              'error',
            );
            return;
          }
          if (
            newSerial !== currentEdit.serial_number &&
            existsSerial(newSerial)
          ) {
            Swal.fire('Error', 'Serial sudah ada.', 'error');
            return;
          }
          if (
            (changed.status ?? currentEdit.status) === 'USED' &&
            !(changed.used_at ?? currentEdit.used_at)
          ) {
            Swal.fire('Error', 'Status USED wajib memiliki Used At.', 'error');
            return;
          }
          if (
            (changed.status ?? currentEdit.status) === 'RESERVED' &&
            !(changed.reserved_at ?? currentEdit.reserved_at)
          ) {
            Swal.fire(
              'Error',
              'Status RESERVED wajib memiliki Reserved At.',
              'error',
            );
            return;
          }
          updateOne(currentEdit.id, changed);
          Swal.fire('Updated', 'Serial berhasil diupdate.', 'success');
        }}
        master={{ ranges: allRanges }}
      />

      <ModalBulkInvoiceSerialNumbers
        show={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onSubmit={items => {
          bulkCreate(items);
          Swal.fire(
            'Created',
            `${items.length} serial ditambahkan (valid).`,
            'success',
          );
        }}
        master={{ ranges: allRanges }}
      />
    </div>
  );
};

export default ComponentInvoiceSerialNumbers;
