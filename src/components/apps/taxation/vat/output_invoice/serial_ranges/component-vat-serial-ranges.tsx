'use client';
import { Download as IconDownload, Printer as IconPrinter } from 'lucide-react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import type {
  SerialRange,
  SerialRangeStatus,
} from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useGetSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useGetSerialRanges';
import { useHardDeleteSerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useHardDeleteSerialRange';
import { useRestoreSerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useRestoreSerialRange';
import { useSoftDeleteSerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useSoftDeleteSerialRange';

import ModalBulkInvoiceSerialRanges from './_components/modal-bulk-create-vat-serial-ranges';
import ModalCreateInvoiceSerialRange from './_components/modal-create-vat-serial-ranges';
import ModalUpdateInvoiceSerialRange from './_components/modal-update-vat-serial-ranges';
import {
  intervalsOverlapSerial,
  isValidSerialFlexible,
} from './_components/utils';
import VATSerialRangesTable from './_components/vat-serial-ranges-table';

/* =========================================================================================
   Masters (selaras modul lain)
========================================================================================= */
const fmtNum = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const downloadText = (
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

/* =========================================================================================
   Types note: legacy local types removed; using API types directly
========================================================================================= */

// const nowIso = () => new Date().toISOString();

/* =========================================================================================
   Component
========================================================================================= */
const ComponentInvoiceSerialRanges: React.FC = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  /* ========= Filters ========= */
  // Removed taxpayer/branch filters; use serial range filter instead
  const [statusFilter, setStatusFilter] = useState<SerialRangeStatus | ''>('');
  const [includeDeleted, setIncludeDeleted] = useState<boolean>(true);
  const [onlyDeleted, setOnlyDeleted] = useState<boolean>(false);
  // Search removed from filters per request
  const [serialFrom, setSerialFrom] = useState<string>('');
  const [serialTo, setSerialTo] = useState<string>('');

  // Initialize from URL on mount
  useEffect(() => {
    if (!searchParams) return;
    const qp = searchParams;
    const initSFrom = qp.get('sFrom') || '';
    const initSTo = qp.get('sTo') || '';
    const initStatus = (qp.get('status') as SerialRangeStatus) || '';
    // period filter removed
    const initInclude = qp.get('includeDeleted');
    const initOnly = qp.get('onlyDeleted');
    // search query removed
    setSerialFrom(initSFrom);
    setSerialTo(initSTo);
    setStatusFilter(initStatus);
    setIncludeDeleted(
      initInclude === 'true' ? true : initInclude === 'false' ? false : true,
    );
    setOnlyDeleted(initOnly === 'true');
    // search state removed
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Persist filters to URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (serialFrom) params.set('sFrom', serialFrom);
    if (serialTo) params.set('sTo', serialTo);
    if (statusFilter) params.set('status', statusFilter);
    // no period filter
    params.set('includeDeleted', String(includeDeleted));
    params.set('onlyDeleted', String(onlyDeleted));
    // no search param
    const qs = params.toString();
    router.replace(qs ? `${pathname ?? ''}?${qs}` : (pathname ?? ''));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [serialFrom, serialTo, statusFilter, includeDeleted, onlyDeleted, router]);

  /* ========= Data ========= */
  // Data from API
  const [rows, setRows] = useState<SerialRange[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [bulkOpen, setBulkOpen] = useState(false);
  const [currentEdit, setCurrentEdit] = useState<SerialRange | undefined>(
    undefined,
  );
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(20);

  const openEdit = (row?: SerialRange) => {
    setCurrentEdit(row);
    setEditOpen(!!row);
  };

  /* ========= Derived ========= */
  const sorted = useMemo(() => {
    const coll = new Intl.Collator('id', {
      numeric: true,
      sensitivity: 'base',
    });
    return [...rows].sort((a, b) => coll.compare(a.id, b.id));
  }, [rows]);

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (!includeDeleted && r.is_deleted) return false;
      if (onlyDeleted && !r.is_deleted) return false;
      // Serial range filter supports dotted numeric and alphanumeric serials
      const qS = serialFrom;
      const qE = serialTo;
      if (
        !intervalsOverlapSerial(
          qS || undefined,
          qE || undefined,
          r.start_serial,
          r.end_serial,
        )
      )
        return false;
      if (statusFilter && r.status !== statusFilter) return false;
      // period not supported by backend currently

      // no free-text search filter
      return true;
    });
  }, [sorted, includeDeleted, onlyDeleted, serialFrom, serialTo, statusFilter]);

  const totals = useMemo(() => {
    const count = filtered.length;
    const by = (st: SerialRangeStatus) =>
      filtered.filter(r => r.status === st).length;
    return {
      count,
      available: by('AVAILABLE'),
      partially_used: by('PARTIALLY_USED'),
      exhausted: by('EXHAUSTED'),
      deleted: filtered.filter(r => r.is_deleted).length,
    };
  }, [filtered]);

  /* ========= CRUD helpers ========= */
  const { mutateAsync: softDeleteMutate } = useSoftDeleteSerialRange();
  const { mutateAsync: hardDeleteMutate } = useHardDeleteSerialRange();
  const { mutateAsync: restoreMutate } = useRestoreSerialRange();

  // Fetch data from API when filters change
  const queryParams = useMemo(() => {
    const p: Record<string, string | number | boolean | undefined> = {
      start_serial: serialFrom || undefined,
      end_serial: serialTo || undefined,
      status: statusFilter || undefined,
      includeDeleted,
      onlyDeleted,
      page,
      pageSize,
    };
    return p;
  }, [
    serialFrom,
    serialTo,
    statusFilter,
    includeDeleted,
    onlyDeleted,
    page,
    pageSize,
  ]);
  const {
    data: listResp,
    isLoading,
    refetch,
  } = useGetSerialRanges(queryParams);
  useEffect(() => {
    setRows(listResp?.data ?? []);
  }, [listResp]);

  const _createOne = async (): Promise<boolean> => {
    Swal.fire(
      'Info',
      'Create via modal akan diintegrasikan selanjutnya.',
      'info',
    );
    return false;
  };

  /* ========= CSV ========= */
  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');
    const header = [
      'id',
      'request_id',
      'prefix',
      'start_serial',
      'end_serial',
      'effective_from',
      'effective_to',
      'count',
      'status',
      'deleted',
      'notes',
    ];
    const csvRows = filtered.map(r => [
      r.id,
      r.request_id,
      r.prefix || '',
      r.start_serial,
      r.end_serial,
      r.effective_from || '',
      r.effective_to || '',
      String(r.count),
      r.status,
      r.is_deleted ? 'Y' : 'N',
      (r.notes || '').replace(/"/g, '""'),
    ]);
    const csv = [
      header.join(','),
      ...csvRows.map(cols =>
        cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');
    downloadText(`vat_serial_ranges.csv`, csv, 'text/csv;charset=utf-8;');
  };

  /* ========= Print ========= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    if (serialFrom) summary.push(`Serial From: ${escapeHtml(serialFrom)}`);
    if (serialTo) summary.push(`Serial To: ${escapeHtml(serialTo)}`);
    // period filter removed
    if (statusFilter) summary.push(`Status: ${statusFilter}`);
    if (!includeDeleted) summary.push('Exclude Deleted');
    if (onlyDeleted) summary.push('Only Deleted');

    const thead = `<thead><tr>
      <th style="width:140px">ID</th>
      <th style="width:120px">Request ID</th>
      <th style="width:90px">Prefix</th>
      <th style="width:130px">Start</th>
      <th style="width:130px">End</th>
      <th style="width:120px">Effective From</th>
      <th style="width:120px">Effective To</th>
      <th style="width:80px" class="num">Count</th>
      <th style="width:110px">Status</th>
      <th style="width:220px">Notes</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
        <td>${escapeHtml(r.id)}</td>
        <td>${escapeHtml(r.request_id)}</td>
        <td>${escapeHtml(r.prefix || '—')}</td>
        <td>${escapeHtml(r.start_serial)}</td>
        <td>${escapeHtml(r.end_serial)}</td>
        <td>${escapeHtml(r.effective_from || '—')}</td>
        <td>${escapeHtml(r.effective_to || '—')}</td>
        <td class="num">${fmtNum(r.count)}</td>
        <td>${r.status}${r.is_deleted ? ' (deleted)' : ''}</td>
        <td>${escapeHtml(r.notes || '—')}</td>
      </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Invoice Serial Ranges</title>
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
        <h1>Invoice Serial Ranges</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total: ${totals.count}</span>
          <span>Available: ${totals.available}</span>
          <span>Partially Used: ${totals.partially_used}</span>
          <span>Exhausted: ${totals.exhausted}</span>
          <span>Deleted: ${totals.deleted}</span>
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

  /* ========= Filters ========= */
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
              setSerialFrom('');
              setSerialTo('');
              setStatusFilter('');
              setIncludeDeleted(true);
              setOnlyDeleted(false);
            }}
          >
            Clear
          </button>
        </div>
      </div>

      <div className='grid grid-cols-1 lg:grid-cols-12 gap-4'>
        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Serial From</label>
          <input
            className={`form-input w-full ${
              serialFrom && !isValidSerialFlexible(serialFrom)
                ? 'border-red-300 focus:border-red-300 focus:ring-red-200'
                : ''
            }`}
            placeholder='01.01.25.00000000301'
            inputMode='numeric'
            value={serialFrom}
            onChange={e => setSerialFrom(e.target.value)}
            aria-invalid={Boolean(
              serialFrom && !isValidSerialFlexible(serialFrom),
            )}
            aria-describedby='serial-from-hint'
          />
          <p id='serial-from-hint' className='mt-1 text-[11px] text-slate-500'>
            Format: NN.NN.NN.NNNNNNNNNNN (contoh: 01.01.25.00000000301)
          </p>
        </div>

        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Serial To</label>
          <input
            className={`form-input w-full ${
              serialTo && !isValidSerialFlexible(serialTo)
                ? 'border-red-300 focus:border-red-300 focus:ring-red-200'
                : ''
            }`}
            placeholder='01.01.25.00000000304'
            inputMode='numeric'
            value={serialTo}
            onChange={e => setSerialTo(e.target.value)}
            aria-invalid={Boolean(serialTo && !isValidSerialFlexible(serialTo))}
            aria-describedby='serial-to-hint'
          />
          <p id='serial-to-hint' className='mt-1 text-[11px] text-slate-500'>
            Format: NN.NN.NN.NNNNNNNNNNN (contoh: 01.01.25.00000000301)
          </p>
        </div>

        <div className='lg:col-span-4'>
          <label className='text-xs block mb-1'>Status</label>
          <div className='inline-flex rounded-md shadow-sm border border-slate-200 overflow-hidden bg-white dark:bg-slate-900 dark:border-slate-700'>
            {[
              { key: '', label: 'All' },
              { key: 'AVAILABLE', label: 'Available' },
              { key: 'PARTIALLY_USED', label: 'Partially Used' },
              { key: 'EXHAUSTED', label: 'Exhausted' },
            ].map((opt, idx, arr) => (
              <button
                key={opt.key || 'all'}
                type='button'
                onClick={() =>
                  setStatusFilter(opt.key as SerialRangeStatus | '')
                }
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
        Create Range
      </button>
      <button
        className='btn btn-primary btn-sm'
        onClick={() => setBulkOpen(true)}
      >
        Bulk Insert (Paste)
      </button>

      <div className='mx-2 h-6 w-px bg-slate-300' />

      <button
        className='btn btn-outline-secondary btn-sm'
        onClick={downloadCSV}
      >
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
        <h1 className='text-xl font-semibold'>Invoice Serial Ranges</h1>
        <p className='text-sm text-slate-600'>
          Kelola alokasi Nomor Seri Faktur Pajak (NSFP) dengan status dan
          catatan. Gunakan create / edit / bulk untuk perubahan, dan soft-delete
          / restore sesuai kebutuhan.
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
        <VATSerialRangesTable
          data={filtered}
          isLoading={isLoading}
          onEditRow={row => openEdit(row as unknown as SerialRange)}
          onBulkInsert={() => setBulkOpen(true)}
          onPrint={handlePrint}
          exportCSV={downloadCSV}
          deleteFunc={async row => {
            try {
              const { isConfirmed } = await Swal.fire({
                title: 'Soft Delete',
                text: `Tandai range ${row.id} sebagai deleted?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Yes, mark deleted',
                confirmButtonColor: '#ef4444',
              });
              if (!isConfirmed) return;
              await softDeleteMutate(String(row.id));
              await refetch();
              Swal.fire('Deleted', 'Range ditandai deleted.', 'success');
            } catch (err: unknown) {
              const msg =
                err && typeof err === 'object' && 'message' in err
                  ? String((err as { message?: string }).message)
                  : 'Soft delete failed';
              Swal.fire('Error', msg, 'error');
            }
          }}
          hardDeleteFunc={async row => {
            try {
              const { isConfirmed } = await Swal.fire({
                title: 'Hard Delete',
                text: `Hapus permanen ${row.id}? Tindakan tidak dapat dibatalkan.`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonText: 'Delete',
                confirmButtonColor: '#ef4444',
              });
              if (!isConfirmed) return;
              await hardDeleteMutate(String(row.id));
              await refetch();
              Swal.fire('Removed', 'Range dihapus permanen.', 'success');
            } catch (err: unknown) {
              const msg =
                err && typeof err === 'object' && 'message' in err
                  ? String((err as { message?: string }).message)
                  : 'Hard delete failed';
              Swal.fire('Error', msg, 'error');
            }
          }}
          restoreFunc={async row => {
            try {
              await restoreMutate(String(row.id));
              await refetch();
              Swal.fire('Restored', 'Range dipulihkan.', 'success');
            } catch (err: unknown) {
              const msg =
                err && typeof err === 'object' && 'message' in err
                  ? String((err as { message?: string }).message)
                  : 'Restore failed';
              Swal.fire('Error', msg, 'error');
            }
          }}
          onCreate={() => setCreateOpen(true)}
        />
        {/* Simple client-side pagination controls */}
        <div className='mt-4 flex items-center gap-3'>
          <button
            className='btn btn-outline-secondary btn-sm'
            disabled={page <= 1}
            onClick={() => setPage(p => Math.max(1, p - 1))}
          >
            Prev
          </button>
          <span className='text-xs'>Page {page}</span>
          <button
            className='btn btn-outline-secondary btn-sm'
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
          <div className='ml-4 text-xs'>Rows per page</div>
          <select
            className='form-select w-24'
            value={pageSize}
            onChange={e => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
          >
            {[10, 20, 50, 100].map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Modals */}
      <ModalCreateInvoiceSerialRange
        modal={createOpen}
        setModal={setCreateOpen}
        onSubmitted={async () => {
          await refetch();
        }}
      />

      <ModalUpdateInvoiceSerialRange
        modalEdit={editOpen}
        setModalEdit={o => {
          setEditOpen(o);
          if (!o) refetch();
        }}
        currentData={currentEdit}
      />

      <ModalBulkInvoiceSerialRanges
        show={bulkOpen}
        onClose={() => {
          setBulkOpen(false);
          refetch();
        }}
        onSubmitted={async () => {
          await refetch();
        }}
      />
    </div>
  );
};

export default ComponentInvoiceSerialRanges;
