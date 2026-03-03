'use client';
import { Dialog, Menu, Transition } from '@headlessui/react';
import {
  Check as IconChecks,
  Download as IconDownload,
  Eye as IconEye,
  Printer as IconPrinter,
  Trash2 as IconTrashLines,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  HiOutlineBan,
  HiOutlineDocumentText,
  HiOutlineDotsVertical,
  HiOutlineRefresh,
} from 'react-icons/hi';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import useCancelUploadStatus from '@/hooks/taxation/vat/output_invoice/uploadStatus/useCancelUploadStatus';
import useDownloadUploadStatus from '@/hooks/taxation/vat/output_invoice/uploadStatus/useDownloadUploadStatus';
import useListUploadStatus from '@/hooks/taxation/vat/output_invoice/uploadStatus/useListUploadStatus';
import useRetryUploadStatus from '@/hooks/taxation/vat/output_invoice/uploadStatus/useRetryUploadStatus';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

/**
 * Align types with backend DTOs (UploadJob, UploadJobItem, UploadQueueItem).
 * NOTE: This component no longer depends on an in-memory `uploadBridge`.
 * Replace the TODO API calls below with real hooks / API integration.
 */

type UploadJobStatus =
  | 'ENQUEUED'
  | 'PROCESSING'
  | 'PARTIAL_SUCCESS'
  | 'SUCCESS'
  | 'FAILED'
  | 'CANCELLED';

interface UploadJobItem {
  id?: string;
  upload_job_id: string;
  queue_item_id?: string | null;
  invoice_id?: string | null;
  serial?: string | null;
  status?: string | null;
  error_code?: string | null;
  error_message?: string | null;
  // BaseEntityAttributes (optional on frontend view)
  [k: string]: unknown;
}

interface UploadJob {
  id: string;
  batch_id?: string | null;
  correlation_id?: string | null;
  status?: UploadJobStatus;
  counts?: {
    total: number;
    success: number;
    failed: number;
    pending: number;
  } | null;
  started_at?: string | null;
  finished_at?: string | null;
  retry_count?: number | null;
  uploaded_by?: string | null;
  request_payload?: Record<string, unknown> | string | null;
  // optional related items (aligns to UploadJobItem DTO)
  items?: UploadJobItem[];
  // optional error summary (array of messages)
  error_summary?: string[] | null;
  // BaseEntityAttributes (optional for display)
  [k: string]: unknown;
}

/** ===================== Small UI ===================== **/
const Badge: React.FC<{ status?: UploadJobStatus | null }> = ({ status }) => {
  const map: Record<UploadJobStatus, string> = {
    ENQUEUED: 'bg-slate-100 text-slate-700',
    PROCESSING: 'bg-blue-100 text-blue-800',
    PARTIAL_SUCCESS: 'bg-amber-100 text-amber-800',
    SUCCESS: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-slate-200 text-slate-700',
  };
  const s = (status ?? 'ENQUEUED') as UploadJobStatus;
  return (
    <span
      className={`inline-block rounded px-2 py-1 text-xs font-semibold ${map[s]}`}
    >
      {status ?? '-'}
    </span>
  );
};

const IconBtn: React.FC<
  React.PropsWithChildren<{
    onClick?: () => void;
    title: string;
    disabled?: boolean;
    className?: string;
  }>
> = ({ children, onClick, title, disabled, className }) => (
  <button
    type='button'
    onClick={onClick}
    disabled={disabled}
    title={title}
    aria-label={title}
    className={`btn btn-outline-secondary btn-sm p-2 rounded-full ${
      className ?? ''
    }`}
  >
    {children}
  </button>
);

/** ===================== Component ===================== **/
const ComponentUploadStatus: React.FC = () => {
  const { t } = getTranslation();

  // Filters (simplified)
  const [searchTerm, setSearchTerm] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<UploadJobStatus[]>([]);

  // Data - use react-query hooks
  const { data: jobsData, refetch } = useListUploadStatus();

  const retryMutation = useRetryUploadStatus();
  const cancelMutation = useCancelUploadStatus();
  const downloadMutation = useDownloadUploadStatus();

  // Selection
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const toggleOne = (id: string) =>
    setSelected(prev => ({ ...prev, [id]: !prev[id] }));
  const clearSelection = () => setSelected({});
  const checked = (id: string) => !!selected[id];
  const jobsMemo = useMemo(
    () => (jobsData?.items ?? []) as UploadJob[],
    [jobsData],
  );
  const selectedRows = useMemo(
    () => jobsMemo.filter(j => selected[j.id]),
    [jobsMemo, selected],
  );

  // Auto-refresh: periodically refetch when enabled
  // Default to off to avoid continuous polling; allow user to enable it.
  const [autoRefresh, setAutoRefresh] = useState<boolean>(false);
  useEffect(() => {
    if (!autoRefresh) return;
    const it = setInterval(() => {
      void refetch();
    }, 1500);
    return () => clearInterval(it);
  }, [autoRefresh, refetch]);

  // Filtering
  const filtered = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return jobsMemo.filter(j => {
      if (q) {
        const matched =
          String(j.batch_id || '')
            .toLowerCase()
            .includes(q) ||
          String(j.correlation_id || '')
            .toLowerCase()
            .includes(q) ||
          String(j.uploaded_by || '')
            .toLowerCase()
            .includes(q);
        if (!matched) return false;
      }
      if (
        statusFilter.length &&
        // guard: j.status may be undefined/null; only include when it's present and matches
        (!j.status || !statusFilter.includes(j.status as UploadJobStatus))
      )
        return false;
      return true;
    });
  }, [jobsMemo, searchTerm, statusFilter]);

  const selectAllFiltered = () => {
    const next: Record<string, boolean> = {};
    filtered.forEach(j => (next[j.id] = true));
    setSelected(next);
  };

  // Actions
  // Accept string|null here because incoming DTOs may type status as string | null
  // and we only compare against literal values below.
  const canRetry = (st?: string | null) =>
    !!st && (st === 'FAILED' || st === 'PARTIAL_SUCCESS' || st === 'CANCELLED');
  const canCancel = (st?: string | null) =>
    !!st && (st === 'ENQUEUED' || st === 'PROCESSING');

  const doRetry = async (targets: UploadJob[]) => {
    if (!targets.length) return;
    try {
      const ids = targets.map(t => t.id);
      await retryMutation.mutateAsync(ids);
      await refetch();
      Swal.fire('Queued', `${targets.length} job(s) re-queued.`, 'success');
    } catch {
      Swal.fire('Error', 'Failed to requeue jobs', 'error');
    }
  };

  const doCancel = async (targets: UploadJob[]) => {
    if (!targets.length) return;
    try {
      const ids = targets.map(t => t.id);
      await cancelMutation.mutateAsync(ids);
      await refetch();
      Swal.fire('Cancelled', `${targets.length} job(s) cancelled.`, 'success');
    } catch {
      Swal.fire('Error', 'Failed to cancel jobs', 'error');
    }
  };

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

  const doDownloadResponse = async (id: string, name = 'response.xml') => {
    try {
      const blob = await downloadMutation.mutateAsync({ id });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', name);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 300);
    } catch {
      Swal.fire('Error', 'Failed to download response', 'error');
    }
  };

  const payloadToString = (
    p: Record<string, unknown> | string | null | undefined,
  ) =>
    p == null
      ? '<empty>'
      : typeof p === 'string'
        ? p
        : JSON.stringify(p, null, 2);

  const downloadErrorsCsv = () => {
    const errJobs = filtered.filter(j =>
      (j.items || []).some((it: UploadJobItem) => it.status === 'FAILED'),
    );
    if (!errJobs.length)
      return Swal.fire('Info', 'No error rows on current filter.', 'info');
    const csv = [
      ['batch_id', 'correlation_id', 'errors'].join(','),
      ...errJobs.map((j: UploadJob) => {
        const errors = (j.items || [])
          .filter(
            (it: UploadJobItem) => it.status === 'FAILED' && it.invoice_id,
          )
          .map((it: UploadJobItem) => `${it.invoice_id}: ${it.error_message}`)
          .join(' | ');
        return [j.batch_id || '', j.correlation_id || '', errors]
          .map(x => `"${String(x).replace(/"/g, '""')}"`)
          .join(',');
      }),
    ].join('\n');
    const stamp = new Date().toISOString().slice(0, 19).replace(/[:T]/g, '');
    downloadText(`upload_errors_${stamp}.csv`, csv, 'text/csv;charset=utf-8;');
  };

  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const totalRows = filtered.length;
    const sel = selectedRows.length;
    const selectedList = sel ? selectedRows : filtered;

    const esc = (s: string | undefined | null) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

    const thead = `<thead><tr><th style="width:160px">Batch</th><th style="width:200px">Correlation</th><th style="width:120px">Result</th><th style="width:120px">Status</th><th style="width:140px">Started</th><th style="width:140px">Finished</th><th style="width:140px">By</th></tr></thead>`;

    const tbody = `<tbody>${selectedList
      .map(r => {
        const counts =
          (r.counts && `${r.counts.success || 0} / ${r.counts.total || 0}`) ||
          '—';
        return `<tr><td style="padding:8px">${esc(
          r.batch_id as string,
        )}</td><td style="padding:8px">${esc(
          r.correlation_id as string,
        )}</td><td style="padding:8px;text-align:right">${esc(
          counts,
        )}</td><td style="padding:8px">${esc(
          String(r.status),
        )}</td><td style="padding:8px">${esc(
          r.started_at as string,
        )}</td><td style="padding:8px">${esc(
          r.finished_at as string,
        )}</td><td style="padding:8px">${esc(
          r.uploaded_by as string,
        )}</td></tr>`;
      })
      .join('')}
    ${
      selectedList.length === 0
        ? `<tr><td colspan="7" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data to print</td></tr>`
        : ''
    }</tbody>`;

    // Build request payload / items preview blocks for each selected job
    const previewsHtml = selectedList
      .map(r => {
        const items = Array.isArray(r.items)
          ? (r.items as UploadJobItem[])
          : [];
        const itemsTable = items.length
          ? `<table style="width:100%;border-collapse:collapse;margin-top:8px"><thead><tr><th style="text-align:left">Invoice</th><th>Serial</th><th>Status</th><th>Error</th></tr></thead><tbody>${items
              .map(
                it =>
                  `<tr><td style="padding:6px">${esc(
                    it.invoice_id as string,
                  )}</td><td style="padding:6px">${esc(
                    it.serial as string,
                  )}</td><td style="padding:6px">${esc(
                    it.status as string,
                  )}</td><td style="padding:6px">${esc(
                    it.error_message as string,
                  )}</td></tr>`,
              )
              .join('')}</tbody></table>`
          : '';

        const reqText = esc(
          String(
            payloadToString(
              r.request_payload as Record<string, unknown> | string | null,
            ),
          ),
        );

        return `<section style="margin-top:18px;border-top:1px dashed #e6edf3;padding-top:12px"><h3 style="margin:0 0 8px;font-size:14px">${esc(
          r.batch_id as string,
        )} — ${esc(
          r.id,
        )}</h3><div style="font-size:12px;color:#475569;margin-bottom:8px">Result: <strong>${esc(
          (r.counts &&
            String((r.counts.success || 0) + '/' + (r.counts.total || 0))) ||
            '—',
        )}</strong> • Status: <strong>${esc(
          String(r.status),
        )}</strong></div><div style="background:#0f172a05;border:1px solid #e6edf3;padding:8px;border-radius:6px;max-height:260px;overflow:auto"><pre style="white-space:pre-wrap;word-break:break-word">${reqText}</pre></div>${itemsTable}</section>`;
      })
      .join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Upload Jobs Print</title><style>@page{size:A4 landscape;margin:14mm;}html,body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif;font-size:12px;color:#0f172a;}h1{font-size:18px;margin:0 0 4px;font-weight:600;letter-spacing:.5px}.meta{font-size:11px;color:#475569;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px}.summary{background:#f1f5f9;border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:10px}table{width:100%;border-collapse:separate;border-spacing:0;box-shadow:0 0 0 1px #e2e8f0;border-radius:8px;overflow:hidden}thead th{background:#f8fafc;color:#0f172a;font-weight:600;text-align:left;padding:8px 10px;font-size:11px;border-bottom:1px solid #e2e8f0}tbody td{padding:6px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}tbody tr:nth-child(even) td{background:#fcfdfe}pre{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Courier New', monospace}.watermark{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;color:#0f172a0d;pointer-events:none;user-select:none}footer{margin-top:14px;font-size:10px;color:#64748b;text-align:right}</style></head><body><div class="watermark">CONFIDENTIAL</div><header><h1>Upload Jobs Report</h1><div class="meta"><span>Printed: ${now}</span><span>Jobs: ${totalRows} • Selected: ${sel}</span></div></header><main><div class="summary"><div>Jobs: <strong>${totalRows}</strong></div><div>Selected: <strong>${sel}</strong></div></div><table>${thead}${tbody}</table>${previewsHtml}<footer>Generated by ERP Taxation Module • ${now}</footer><script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script></main></body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  // Detail modal
  const [detail, setDetail] = useState<UploadJob | null>(null);

  /** ===================== Columns ===================== **/
  type Row = UploadJob & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'select',
      title: '',
      render: (row: Row) => (
        <input
          type='checkbox'
          checked={checked(row.id as string)}
          onChange={() => toggleOne(row.id as string)}
        />
      ),
    },
    {
      accessor: 'batch_id',
      title: 'Batch',
      render: (row: Row) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.batch_id}
        </span>
      ),
    },
    // file_name removed: backend may not provide a display filename for jobs
    {
      accessor: 'correlation_id',
      title: 'Correlation',
      render: (row: Row) => (
        <span
          className='hidden sm:inline-block min-w-[120px] max-w-[180px] font-mono text-xs truncate'
          title={String(row.correlation_id)}
        >
          {row.correlation_id}
        </span>
      ),
    },
    {
      accessor: 'retry_count',
      title: 'Retries',
      render: (row: Row) => (
        <span className='min-w-[48px] text-center'>
          <span className='inline-block rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold'>
            {(row.retry_count as number) ?? 0}
          </span>
        </span>
      ),
    },
    // Taxpayer, Branch, and Period columns removed from table for simplified view
    {
      accessor: 'counts',
      title: 'Result',
      render: (row: Row) => {
        const c = row.counts as UploadJob['counts'];
        return (
          <div className='min-w-[110px] flex items-center gap-2'>
            <div className='text-sm'>
              <span className='font-medium'>{(c && c.success) || 0}</span> /{' '}
              {(c && c.total) || 0}
            </div>
            {c && c.failed ? (
              <div className='ml-1 rounded bg-red-100 px-2 py-0.5 text-xs text-red-700'>
                Fail: {c.failed}
              </div>
            ) : null}
          </div>
        );
      },
    },
    {
      accessor: 'status',
      title: t('status') || 'Status',
      render: (row: Row) => <Badge status={row.status as UploadJobStatus} />,
    },
    {
      accessor: 'started_at',
      title: 'Started',
      render: (row: Row) => (
        <span className='hidden lg:inline-block min-w-[140px] truncate text-sm'>
          {row.started_at}
        </span>
      ),
    },
    {
      accessor: 'finished_at',
      title: 'Finished',
      render: (row: Row) => (
        <span className='hidden lg:inline-block min-w-[140px] truncate text-sm'>
          {row.finished_at || '-'}
        </span>
      ),
    },
    {
      accessor: 'uploaded_by',
      title: 'By',
      render: (row: Row) => (
        <span className='hidden md:inline-block min-w-[140px] truncate'>
          {row.uploaded_by}
        </span>
      ),
    },
    {
      accessor: 'action',
      title: t('action') || 'Action',
      render: (row: Row) => {
        const st = row.status as UploadJobStatus;
        return (
          <div className='flex items-center justify-end gap-1'>
            <IconBtn
              title='View details'
              onClick={() => setDetail(row as UploadJob)}
              className='!p-1.5'
            >
              <IconEye className='h-4.5 w-4.5 text-blue-600' />
            </IconBtn>
            <IconBtn
              title='Retry'
              onClick={() => doRetry([row as UploadJob])}
              disabled={!canRetry(st)}
              className='!p-1.5'
            >
              <HiOutlineRefresh className='h-4.5 w-4.5 text-emerald-600' />
            </IconBtn>
            <IconBtn
              title='Cancel'
              onClick={() => doCancel([row as UploadJob])}
              disabled={!canCancel(st)}
              className='!p-1.5'
            >
              <HiOutlineBan className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
            <IconBtn
              title='Download response'
              onClick={() =>
                doDownloadResponse(
                  row.id as string,
                  `${row.batch_id}_response.xml`,
                )
              }
              className='!p-1.5'
            >
              <IconDownload className='h-4.5 w-4.5' />
            </IconBtn>
          </div>
        );
      },
    },
  ];

  /** ===================== Responsive Filter + Actions ===================== **/
  const FilterPanel = (
    <div className='w-full min-w-0'>
      <div className='grid w-full gap-3 grid-cols-1 sm:grid-cols-2 xl:grid-cols-4'>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Search</label>
          <input
            className='form-input w-full'
            placeholder='Search batch id, file name, or uploader'
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
          />
        </div>

        {/* period removed - server determines job period */}

        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Status</label>
          <select
            className='form-select w-full h-[38px]'
            value={statusFilter[0] || ''}
            onChange={e => {
              const v = e.target.value as UploadJobStatus | '';
              setStatusFilter(v ? [v] : []); // single selection
              clearSelection();
            }}
          >
            <option value=''>All</option>
            {(
              [
                'ENQUEUED',
                'PROCESSING',
                'PARTIAL_SUCCESS',
                'SUCCESS',
                'FAILED',
                'CANCELLED',
              ] as UploadJobStatus[]
            ).map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );

  const handleResetFilters = () => {
    setSearchTerm('');
    setStatusFilter([]);
    clearSelection();
  };

  const TopActions = (
    <div className='w-full xl:w-auto'>
      <div
        className='
          flex flex-wrap items-center gap-2
          justify-between sm:justify-start xl:justify-end
        '
      >
        <button
          type='button'
          className='btn btn-outline-secondary btn-sm'
          onClick={handleResetFilters}
          title='Reset filters'
          aria-label='Reset filters'
        >
          Reset
        </button>

        {/* Desktop / tablet actions */}
        <div className='hidden md:flex flex-wrap items-center gap-2 min-w-0'>
          <IconBtn title='Refresh' onClick={() => void refetch()}>
            <HiOutlineRefresh className='h-5 w-5' />
          </IconBtn>
          <button
            type='button'
            className={`btn btn-sm ${
              autoRefresh ? 'btn-success' : 'btn-outline-secondary'
            }`}
            title='Auto refresh'
            aria-label='Auto refresh'
            onClick={() => setAutoRefresh(v => !v)}
          >
            {autoRefresh ? 'Auto On' : 'Auto Off'}
          </button>
          <IconBtn title='Select all (filtered)' onClick={selectAllFiltered}>
            <IconChecks className='h-5 w-5' />
          </IconBtn>
          <IconBtn
            title='Retry Selected'
            onClick={() =>
              doRetry(selectedRows.filter(j => canRetry(j.status)))
            }
          >
            <HiOutlineRefresh className='h-5 w-5 text-emerald-600' />
          </IconBtn>
          <IconBtn
            title='Cancel Selected'
            onClick={() =>
              doCancel(selectedRows.filter(j => canCancel(j.status)))
            }
          >
            <HiOutlineBan className='h-5 w-5 text-rose-600' />
          </IconBtn>
          <IconBtn title='Download Errors CSV' onClick={downloadErrorsCsv}>
            <IconDownload className='h-5 w-5 text-rose-600' />
          </IconBtn>
          <IconBtn title='Print' onClick={handlePrint}>
            <IconPrinter className='h-5 w-5' />
          </IconBtn>
        </div>

        {/* Mobile kebab */}
        <div className='md:hidden'>
          <Menu as='div' className='relative inline-block text-left'>
            <Menu.Button as={IconBtn} title='More actions'>
              <HiOutlineDotsVertical className='h-5 w-5' />
            </Menu.Button>
            <Transition
              as={Fragment}
              enter='transition ease-out duration-100'
              enterFrom='transform opacity-0 scale-95'
              enterTo='transform opacity-100 scale-100'
              leave='transition ease-in duration-75'
              leaveFrom='transform opacity-100 scale-100'
              leaveTo='transform opacity-0 scale-95'
            >
              <Menu.Items className='absolute right-0 z-10 mt-2 w-44 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800'>
                <div className='p-2 grid grid-cols-3 gap-2'>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Refresh'
                        onClick={() => void refetch()}
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <HiOutlineRefresh className='h-5 w-5' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Select All'
                        onClick={selectAllFiltered}
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <IconChecks className='h-5 w-5' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Retry'
                        onClick={() =>
                          doRetry(selectedRows.filter(j => canRetry(j.status)))
                        }
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <HiOutlineRefresh className='h-5 w-5 text-emerald-600' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Cancel'
                        onClick={() =>
                          doCancel(
                            selectedRows.filter(j => canCancel(j.status)),
                          )
                        }
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <HiOutlineBan className='h-5 w-5 text-rose-600' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Errors CSV'
                        onClick={downloadErrorsCsv}
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <IconDownload className='h-5 w-5 text-rose-600' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                  <Menu.Item>
                    {({ active }) => (
                      <IconBtn
                        title='Print'
                        onClick={handlePrint}
                        className={`${active ? 'bg-slate-100' : ''} !p-2`}
                      >
                        <IconPrinter className='h-5 w-5' />
                      </IconBtn>
                    )}
                  </Menu.Item>
                </div>
                <div className='px-3 pb-2'>
                  <button
                    className={`w-full btn btn-sm ${
                      autoRefresh ? 'btn-success' : 'btn-outline-secondary'
                    }`}
                    onClick={() => setAutoRefresh(v => !v)}
                  >
                    {autoRefresh ? 'Auto On' : 'Auto Off'}
                  </button>
                </div>
              </Menu.Items>
            </Transition>
          </Menu>
        </div>
      </div>
    </div>
  );

  return (
    <div>
      <div className='space-y-1 mt-6'>
        <h1 className='text-xl font-semibold'>
          Upload Status (e-Faktur Output)
        </h1>
        <p className='text-sm text-slate-600'>
          Pantau antrean upload, status proses, error, dan lakukan retry/cancel
          per batch.
        </p>
      </div>

      {/* Filters + Actions Row (benar-benar responsif, tanpa overflow) */}
      <div className='flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between min-w-0 mt-6'>
        <div className='flex-1 min-w-0'>{FilterPanel}</div>
        <div className='flex-shrink-0'>{TopActions}</div>
      </div>

      <div ref={printRef} className='min-w-0 overflow-x-auto'>
        <RenderDataTableTaxation<Row>
          title='Upload Jobs'
          data={filtered as Row[]}
          columns={cols}
          isLoading={jobsData ? false : true}
          refetch={() => void refetch()}
          exportCSV={undefined}
          toolbarButtons={[
            { key: 'export-txt', show: false },
            { key: 'bulk-insert', show: false },
            { key: 'create', show: false },
            { key: 'export-csv', show: false },
            { key: 'print', show: false },
          ]}
          action='R'
          detailPath='/taxation/vat/output_invoice/upload_status'
          primaryKeyField='id'
          onEditRow={undefined}
          onBulkInsert={undefined}
          onPrint={handlePrint}
          tableRef={printRef}
          sectionOrder={['columns', 'search']}
        />
      </div>

      {/* Detail modal */}
      <Transition appear show={!!detail} as={Fragment}>
        <Dialog open={!!detail} onClose={() => setDetail(null)} as='div'>
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>
                    Batch Detail — {detail?.batch_id}
                  </h5>
                  <button
                    onClick={() => setDetail(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5 space-y-5'>
                  {detail && (
                    <>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-3 text-sm'>
                        {/* Taxpayer / Branch / Period removed from detail modal for simplified view */}
                        <div>
                          <span className='text-slate-500'>Status:</span>{' '}
                          <span className='align-middle'>
                            <Badge status={detail.status} />
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Started:</span>{' '}
                          <span className='font-medium'>
                            {detail.started_at}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Finished:</span>{' '}
                          <span className='font-medium'>
                            {detail.finished_at || '-'}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Uploaded By:</span>{' '}
                          <span className='font-medium'>
                            {detail.uploaded_by}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Correlation:</span>{' '}
                          <span className='font-mono'>
                            {detail.correlation_id}
                          </span>
                        </div>
                      </div>

                      <div className='flex flex-wrap items-center gap-2'>
                        <IconBtn
                          title='Download request'
                          onClick={() =>
                            downloadText(
                              `${detail.batch_id}_request.xml`,
                              payloadToString(
                                detail.request_payload as
                                  | Record<string, unknown>
                                  | string
                                  | null,
                              ),
                              'application/xml;charset=utf-8;',
                            )
                          }
                        >
                          <HiOutlineDocumentText className='h-5 w-5' />
                        </IconBtn>
                        <IconBtn
                          title='Download response'
                          onClick={() =>
                            doDownloadResponse(
                              detail.id as string,
                              `${detail.batch_id}_response.xml`,
                            )
                          }
                        >
                          <IconDownload className='h-5 w-5' />
                        </IconBtn>
                        <IconBtn
                          title='Retry batch'
                          onClick={() => {
                            doRetry([detail]);
                            setDetail(null);
                          }}
                          disabled={!canRetry(detail.status)}
                        >
                          <HiOutlineRefresh className='h-5 w-5 text-emerald-600' />
                        </IconBtn>
                        <IconBtn
                          title='Cancel batch'
                          onClick={() => {
                            doCancel([detail]);
                            setDetail(null);
                          }}
                          disabled={!canCancel(detail.status)}
                        >
                          <IconTrashLines className='h-5 w-5 text-rose-600' />
                        </IconBtn>
                      </div>

                      <div className='overflow-x-auto'>
                        <table className='w-full text-left text-sm'>
                          <thead className='bg-slate-50 text-xs uppercase'>
                            <tr>
                              <th className='px-2 py-2'>Invoice</th>
                              <th className='px-2 py-2'>Serial</th>
                              <th className='px-2 py-2'>Status</th>
                              <th className='px-2 py-2'>Error</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(detail.items || []).map(it => (
                              <tr
                                key={it.invoice_id ?? JSON.stringify(it)}
                                className='border-t'
                              >
                                <td className='px-2 py-2'>{it.invoice_id}</td>
                                <td className='px-2 py-2 font-mono text-xs'>
                                  {it.serial || '-'}
                                </td>
                                <td className='px-2 py-2'>
                                  <span
                                    className={`rounded px-2 py-1 text-xs ${
                                      it.status === 'SUCCESS'
                                        ? 'bg-green-100 text-green-800'
                                        : it.status === 'FAILED'
                                          ? 'bg-red-100 text-red-800'
                                          : 'bg-slate-100 text-slate-700'
                                    }`}
                                  >
                                    {it.status}
                                  </span>
                                </td>
                                <td className='px-2 py-2 text-xs'>
                                  {it.error_code && it.error_message
                                    ? `${it.error_code}: ${it.error_message}`
                                    : '—'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>

                      {Array.isArray(detail.error_summary) &&
                        detail.error_summary.length > 0 && (
                          <div className='rounded border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800'>
                            <div className='font-semibold mb-1'>
                              Error Summary
                            </div>
                            <ul className='list-disc pl-5 space-y-1'>
                              {detail.error_summary.map((e, idx) => (
                                <li key={idx}>{e}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                    </>
                  )}
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default ComponentUploadStatus;
