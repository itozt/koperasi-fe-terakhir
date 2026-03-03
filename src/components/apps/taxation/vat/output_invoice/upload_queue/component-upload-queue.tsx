'use client';
import { Dialog, Transition } from '@headlessui/react';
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
  HiOutlineCloudUpload,
  HiOutlineDocumentAdd,
} from 'react-icons/hi';
import Swal from 'sweetalert2';

import useBulkCreateUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useBulkCreateUploadQueue';
import useDownloadUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useDownloadUploadQueue';
import useEnqueueUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useEnqueueUploadQueue';
import useListUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useListUploadQueue';
import useSoftDeleteUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useSoftDeleteUploadQueue';
import useValidateBulkUploadQueue from '@/hooks/taxation/vat/output_invoice/upload_queue/useValidateBulkUploadQueue';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

const todayISO = () => new Date().toISOString();

import type {
  UploadQueueItemDTO as UploadQueueItem,
  UploadQueueStatus,
} from '@/hooks/taxation/vat/output_invoice/upload_queue/types';

const countTag = (xml: string | null | undefined, tag: string) => {
  const payload = String(xml ?? '');
  const re = new RegExp(`<${tag}\\b[^>]*>`, 'gi');
  return (payload.match(re) || []).length;
};
// parseFirstTag removed — period extraction moved to backend
// checksum helper removed — move checksum/size handling to backend when persisting

const Badge: React.FC<{ status: UploadQueueStatus }> = ({ status }) => {
  const map: Record<UploadQueueStatus, string> = {
    PENDING: 'bg-slate-100 text-slate-700',
    VALIDATING: 'bg-blue-100 text-blue-800',
    READY: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-slate-200 text-slate-700',
    ENQUEUED: 'bg-amber-100 text-amber-800',
  };
  return (
    <span
      className={`inline-block rounded px-2 py-1 text-xs font-semibold ${map[status]}`}
    >
      {status}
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

const ComponentUploadQueue: React.FC = () => {
  // Filters removed: show all queue items by default
  const [statusFilter, setStatusFilter] = useState<UploadQueueStatus[]>([]);
  const [items, setItems] = useState<UploadQueueItem[]>([]);

  // Server-backed list hook (used to sync after actions)
  const listHook = useListUploadQueue();
  const serverItems =
    (listHook.data &&
      (listHook.data as unknown as { items?: unknown[] }).items) ||
    null;
  // Mutations
  const bulkCreateHook = useBulkCreateUploadQueue();
  const validateBulkHook = useValidateBulkUploadQueue();
  const enqueueHook = useEnqueueUploadQueue();
  const downloadHook = useDownloadUploadQueue();
  const softDeleteHook = useSoftDeleteUploadQueue();

  // Note: items are now sourced from API via `listHook` and refreshed after actions.

  // Sync server items into UI when available (non-destructive: only when server has items)
  useEffect(() => {
    if (serverItems && Array.isArray(serverItems)) {
      try {
        const normalized = serverItems.map((s: unknown) => {
          const obj = s as Record<string, unknown>;
          return {
            id: String(obj.id ?? ''),
            file_name: String(obj.file_name ?? ''),
            status: (obj.status as UploadQueueStatus) || 'PENDING',
            created_at: String(obj.created_at ?? ''),
            updated_at: String(obj.updated_at ?? ''),
            invoice_count: Number(obj.invoice_count ?? 0) || 0,
            error_summary: (obj.error_summary as string[]) || [],
            notes: (obj.notes as string) || null,
            // preserve null to indicate "no preview persisted"
            preview_payload: (obj.preview_payload as string) ?? null,
          } as UploadQueueItem;
        });
        setItems(normalized);
      } catch {
        /* ignore normalization errors */
      }
    }
  }, [serverItems]);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  // Upload form states (no taxpayer/branch/period in current model)
  const [uploadNotes, setUploadNotes] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const openFileDialog = () => fileInputRef.current?.click();
  const [detail, setDetail] = useState<UploadQueueItem | null>(null);
  const printRef = useRef<HTMLDivElement>(null);

  const toggleOne = (id: string) =>
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  const clearSelection = () => setSelected(new Set());
  const checked = (id: string) => selected.has(id);
  const selectedRows = useMemo(
    () => items.filter(j => selected.has(j.id)),
    [items, selected],
  );

  const hasCancelableSelected = useMemo(
    () =>
      selectedRows.some(r =>
        ['PENDING', 'VALIDATING', 'READY'].includes(r.status),
      ) && selectedRows.length > 0,
    [selectedRows],
  );

  const hasRemovableSelected = useMemo(
    () =>
      selectedRows.some(r =>
        ['FAILED', 'CANCELLED', 'READY', 'PENDING', 'GENERATED'].includes(
          r.status,
        ),
      ) && selectedRows.length > 0,
    [selectedRows],
  );

  const hasValidatableSelected = useMemo(
    () =>
      selectedRows.some(r => r.status !== 'ENQUEUED') &&
      selectedRows.length > 0,
    [selectedRows],
  );
  const hasEnqueueableSelected = useMemo(
    () =>
      selectedRows.some(r => r.status === 'READY') && selectedRows.length > 0,
    [selectedRows],
  );

  // No taxpayer/branch/period filters: show all items, but allow status filtering
  const filtered = useMemo(() => {
    return items.filter(j => {
      if (statusFilter.length && !statusFilter.includes(j.status)) return false;
      return true;
    });
  }, [items, statusFilter]);

  // selectAllFiltered helper removed (not used)

  const handleAddFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    const clientInvalids: string[] = [];
    const validPayloads: Array<Record<string, unknown>> = [];

    for (const f of Array.from(files)) {
      const text = await f.text();
      const invCount = countTag(text, 'Invoice');
      const err: string[] = [];
      if (!/\.xml$/i.test(f.name))
        err.push('INVALID_EXTENSION: file must be .xml');
      try {
        const parser = new DOMParser();
        const doc = parser.parseFromString(text, 'application/xml');
        const parserError = doc.getElementsByTagName('parsererror');
        if (parserError && parserError.length > 0)
          err.push('INVALID_XML: not well-formed');
      } catch {
        err.push('INVALID_XML: parse error');
      }
      if (!invCount) err.push('EMPTY_INVOICE: tidak ada tag <Invoice>');

      if (err.length) {
        clientInvalids.push(`${f.name}: ${err.join(' | ')}`);
        continue;
      }

      validPayloads.push({
        file_name: f.name,
        invoice_count: invCount,
        notes: uploadNotes || null,
        preview_payload: text,
      });
    }

    if (!validPayloads.length) {
      if (clientInvalids.length) {
        Swal.fire(
          'Upload Warning',
          `<div style="text-align:left">${clientInvalids
            .map(l => `<div>${l}</div>`)
            .join('')}</div>`,
          'warning',
        );
      }
      return;
    }

    try {
      const res = await bulkCreateHook.mutateAsync(validPayloads);
      const createdArr = Array.isArray(res?.created)
        ? (res.created as unknown[])
        : [];
      type InvalidEntry = {
        id?: string | null;
        reason: string;
        details?: unknown;
      };
      const invalidArr = Array.isArray(res?.invalid)
        ? (res.invalid as InvalidEntry[])
        : [];
      const requested = Number(res?.requested ?? validPayloads.length);

      // If server reports it processed requests but returns no per-item results,
      // surface a helpful message and refresh authoritative list so the user
      // can inspect what actually exists on server (likely duplicates or
      // silently ignored items).
      if (requested > 0 && createdArr.length === 0 && invalidArr.length === 0) {
        try {
          await listHook.refetch();
        } catch {
          /* ignore */
        }
        Swal.fire(
          'Upload Result',
          `Server accepted ${requested} request(s) but returned no item-level results. The table was refreshed — please check if the files already exist or were ignored by the server.`,
          'info',
        );
        if (clientInvalids.length) {
          Swal.fire({
            title: 'Client-side Invalid Files',
            html: `<div style="text-align:left">${clientInvalids
              .map(l => `<div>${l}</div>`)
              .join('')}</div>`,
            icon: 'warning',
            width: 640,
          });
        }
        clearSelection();
        return;
      }

      // refresh from server to ensure table shows authoritative data
      try {
        await listHook.refetch();
      } catch {
        /* ignore */
      }

      if (invalidArr.length) {
        const lines = invalidArr.map(
          iv =>
            `${iv.id ?? '(unknown)'}: ${iv.reason}${
              iv.details ? ` — ${JSON.stringify(iv.details)}` : ''
            }`,
        );
        Swal.fire({
          title: createdArr.length ? 'Partial Upload Failure' : 'Upload Failed',
          html: `<div style="text-align:left">${lines
            .map(l => `<div>${l}</div>`)
            .join('')}</div>`,
          icon: createdArr.length ? 'warning' : 'error',
          width: 640,
        });
      }

      if (clientInvalids.length) {
        Swal.fire({
          title: 'Client-side Invalid Files',
          html: `<div style="text-align:left">${clientInvalids
            .map(l => `<div>${l}</div>`)
            .join('')}</div>`,
          icon: 'warning',
          width: 640,
        });
      }

      clearSelection();
      if (createdArr.length)
        Swal.fire(
          'Uploaded',
          `${createdArr.length} file berhasil disimpan di server.`,
          'success',
        );
    } catch (err) {
      let message = 'Upload failed to persist to server.';
      try {
        const errObj = err as {
          message?: unknown;
          response?: { data?: unknown };
        };
        const serverData = errObj.response?.data;
        if (serverData)
          message =
            typeof serverData === 'string'
              ? serverData
              : JSON.stringify(serverData);
        else if (typeof errObj.message === 'string') message = errObj.message;
      } catch {
        /* ignore */
      }
      Swal.fire('Upload Failed', message, 'error');
      if (clientInvalids.length)
        Swal.fire({
          title: 'Client-side Invalid Files',
          html: `<div style="text-align:left">${clientInvalids
            .map(l => `<div>${l}</div>`)
            .join('')}</div>`,
          icon: 'warning',
          width: 640,
        });
    } finally {
      // ensure file input is reset so selecting same files again triggers onChange
      try {
        if (fileInputRef.current) fileInputRef.current.value = '';
      } catch {
        /* ignore */
      }
    }
  };

  // ================= Validation & Actions =================
  const validateOne = async (item: UploadQueueItem) => {
    if (item.status === 'ENQUEUED') {
      Swal.fire(
        'Info',
        'Item sudah ENQUEUED dan tidak bisa divalidasi.',
        'info',
      );
      return;
    }
    const working: UploadQueueItem = {
      ...item,
      status: 'VALIDATING',
      updated_at: todayISO(),
    };
    setItems(prev => prev.map(i => (i.id === working.id ? working : i)));
    await new Promise(r => setTimeout(r, 50));
    const errs: string[] = [];
    const invCount = countTag(working.preview_payload, 'Invoice');
    if (!invCount) errs.push('EMPTY_INVOICE');
    if (invCount && invCount !== working.invoice_count)
      working.invoice_count = invCount;
    if (!working.preview_payload) errs.push('EMPTY_FILE');
    working.error_summary = errs;
    working.status = errs.length ? 'FAILED' : 'READY';
    working.updated_at = todayISO();
    setItems(prev => prev.map(i => (i.id === working.id ? working : i)));
  };

  const validateMany = async (targets: UploadQueueItem[]) => {
    if (!targets.length) return;
    // Skip ENQUEUED items — they must not be validated
    const nonEnqueued = targets.filter(t => t.status !== 'ENQUEUED');
    const skipped = targets.length - nonEnqueued.length;
    if (skipped && nonEnqueued.length === 0)
      return Swal.fire(
        'Info',
        'Selected items are ENQUEUED and cannot be validated.',
        'info',
      );
    if (skipped)
      Swal.fire(
        'Info',
        `${skipped} item skipped because they are ENQUEUED and cannot be validated.`,
        'info',
      );

    // Call server validate-bulk where possible, otherwise fallback to client validation
    const ids = nonEnqueued.map(t => t.id);
    try {
      const res = await validateBulkHook.mutateAsync(ids);
      // res.results expected: [{id, valid, found}]
      const resTyped = res as {
        results?: Array<{ id: string; valid: boolean }>;
      };
      if (resTyped && Array.isArray(resTyped.results)) {
        const map = new Map(resTyped.results.map(r => [r.id, r.valid]));
        setItems(prev =>
          prev.map(i =>
            ids.includes(i.id)
              ? {
                  ...i,
                  status: map.get(i.id) ? 'READY' : 'FAILED',
                  error_summary: map.get(i.id) ? [] : ['VALIDATION_FAILED'],
                }
              : i,
          ),
        );
        const failed = resTyped.results.filter(r => !r.valid).length;
        Swal.fire(
          'Validation Done',
          failed ? `${failed} item gagal.` : 'Semua item READY.',
          failed ? 'warning' : 'success',
        );
      } else {
        // fallback
        for (const t of nonEnqueued) await validateOne(t);
        const failed = nonEnqueued.filter(t => t.status === 'FAILED').length;
        Swal.fire(
          'Validation Done',
          failed ? `${failed} item gagal.` : 'Semua item READY.',
          failed ? 'warning' : 'success',
        );
      }
    } catch {
      // fallback to client-side validation
      for (const t of nonEnqueued) await validateOne(t);
      const failed = nonEnqueued.filter(t => t.status === 'FAILED').length;
      Swal.fire(
        'Validation Done',
        failed ? `${failed} item gagal.` : 'Semua item READY.',
        failed ? 'warning' : 'success',
      );
    }
  };

  const handleValidateSelected = () => {
    if (!selectedRows.length)
      return Swal.fire('Info', 'Tidak ada item terpilih.', 'info');
    return validateMany(selectedRows);
  };

  const enqueueMany = (targets: UploadQueueItem[]) => {
    const ready = targets.filter(t => t.status === 'READY');
    if (!ready.length)
      return Swal.fire('Info', 'Pilih item dengan status READY.', 'info');
    // call server enqueue
    (async () => {
      try {
        await enqueueHook.mutateAsync(ready.map(r => r.id));
        // refresh authoritative server data
        try {
          await listHook.refetch();
        } catch {
          /* ignore */
        }
        Swal.fire(
          'Queued',
          `${ready.length} file dipindah ke antrean upload.`,
          'success',
        );
      } catch {
        Swal.fire('Error', 'Failed to enqueue items on server.', 'error');
      }
    })();
  };

  const cancelMany = (targets: UploadQueueItem[]) => {
    const can = targets.filter(t =>
      ['PENDING', 'VALIDATING', 'READY'].includes(t.status),
    );
    if (!can.length)
      return Swal.fire('Info', 'Tidak ada item yang bisa dibatalkan.', 'info');
    setItems(prev =>
      prev.map(i =>
        can.find(r => r.id === i.id)
          ? { ...i, status: 'CANCELLED', updated_at: todayISO() }
          : i,
      ),
    );
    Swal.fire('Cancelled', `${can.length} item dibatalkan.`, 'success');
  };

  const removeMany = (targets: UploadQueueItem[]) => {
    // Allow removing generated previews as well as failed/cancelled/ready/pending items
    const allowed = targets.filter(t =>
      ['FAILED', 'CANCELLED', 'READY', 'PENDING', 'GENERATED'].includes(
        t.status,
      ),
    );
    if (!allowed.length)
      return Swal.fire('Info', 'Tidak ada item yang bisa dihapus.', 'info');
    (async () => {
      try {
        for (const a of allowed) {
          await softDeleteHook.mutateAsync(a.id);
        }
        try {
          await listHook.refetch();
        } catch {
          /* ignore */
        }
        clearSelection();
        Swal.fire(
          'Removed',
          `${allowed.length} item dihapus dari queue.`,
          'success',
        );
      } catch {
        Swal.fire('Error', 'Failed to remove items on server.', 'error');
      }
    })();
  };

  const handleDownloadDetail = async (item: UploadQueueItem) => {
    try {
      const blob = await downloadHook.mutateAsync(item.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', item.file_name || 'download.xml');
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch {
      // fallback to client payload
      downloadText(
        item.file_name,
        item.preview_payload,
        'application/xml;charset=utf-8;',
      );
    }
  };

  const downloadErrorsCsv = () => {
    const errRows = filtered.filter(j => j.error_summary.length);
    if (!errRows.length)
      return Swal.fire('Info', 'Tidak ada error pada filter saat ini.', 'info');
    const csv = [
      ['queue_id', 'file_name', 'errors'].join(','),
      ...errRows.map(j =>
        [j.id, j.file_name, j.error_summary.join(' | ').replace(/"/g, '""')]
          .map(x => `"${x}"`)
          .join(','),
      ),
    ].join('\n');
    downloadText(`upload_queue_errors_all.csv`, csv, 'text/csv;charset=utf-8;');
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

  const handlePrint = () => {
    // Build a printable HTML report similar to the Generate XML print
    // Include header, summary and a table of queue items, then show
    // raw XML previews for selected items (or all if none selected).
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

    const thead = `<thead><tr><th style="width:160px">Queue ID</th><th style="width:300px">File</th><th style="width:100px">Invoices</th><th style="width:140px">Status</th><th style="width:200px">Errors</th></tr></thead>`;

    const tbody = `<tbody>${selectedList
      .map(r => {
        const errs = Array.isArray(r.error_summary)
          ? r.error_summary.join(' | ')
          : '';
        return `<tr><td style="padding:8px">${esc(
          r.id as string,
        )}</td><td style="padding:8px">${esc(
          r.file_name,
        )}</td><td style="padding:8px;text-align:right">${
          r.invoice_count
        }</td><td style="padding:8px">${esc(
          r.status,
        )}</td><td style="padding:8px">${esc(errs)}</td></tr>`;
      })
      .join('')}
    ${
      selectedList.length === 0
        ? `<tr><td colspan="5" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data to print</td></tr>`
        : ''
    }</tbody>`;

    // Build raw XML preview blocks for each selected file
    const previewsHtml = selectedList
      .map(
        r =>
          `<section style="margin-top:18px;border-top:1px dashed #e6edf3;padding-top:12px"><h3 style="margin:0 0 8px;font-size:14px">${esc(
            r.file_name,
          )} — ${esc(
            r.id as string,
          )}</h3><div style="font-size:12px;color:#475569;margin-bottom:8px">Invoices: <strong>${
            r.invoice_count
          }</strong> • Status: <strong>${esc(
            r.status,
          )}</strong></div><pre style="white-space:pre-wrap;word-break:break-word;background:#0f172a05;border:1px solid #e6edf3;padding:8px;border-radius:6px;max-height:420px;overflow:auto">${esc(
            r.preview_payload,
          )}</pre></section>`,
      )
      .join('');

    const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/><title>Upload Queue Print</title><style>@page{size:A4 landscape;margin:14mm;}html,body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif;font-size:12px;color:#0f172a;}h1{font-size:18px;margin:0 0 4px;font-weight:600;letter-spacing:.5px}.meta{font-size:11px;color:#475569;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px}.summary{background:#f1f5f9;border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:10px}table{width:100%;border-collapse:separate;border-spacing:0;box-shadow:0 0 0 1px #e2e8f0;border-radius:8px;overflow:hidden}thead th{background:#f8fafc;color:#0f172a;font-weight:600;text-align:left;padding:8px 10px;font-size:11px;border-bottom:1px solid #e2e8f0}tbody td{padding:6px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}tbody tr:nth-child(even) td{background:#fcfdfe}pre{font-family:ui-monospace, SFMono-Regular, Menlo, Monaco, 'Roboto Mono', 'Courier New', monospace}.watermark{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;color:#0f172a0d;pointer-events:none;user-select:none}footer{margin-top:14px;font-size:10px;color:#64748b;text-align:right}</style></head><body><div class="watermark">CONFIDENTIAL</div><header><h1>Upload Queue Report</h1><div class="meta"><span>Printed: ${now}</span><span>Items: ${totalRows} • Selected: ${sel}</span></div></header><main><div class="summary"><div>Files: <strong>${totalRows}</strong></div><div>Selected: <strong>${sel}</strong></div></div><table>${thead}${tbody}</table>${previewsHtml}<footer>Generated by ERP Taxation Module • ${now}</footer><script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script></main></body></html>`;

    // Open a true blank tab and write the HTML into it (same flow as Generate XML)
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  /** ===================== Columns ===================== **/
  type Row = UploadQueueItem & { [k: string]: unknown };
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
      accessor: 'id',
      title: 'Queue ID',
      render: (row: Row) => (
        <button
          type='button'
          className='underline decoration-dotted text-left'
          onClick={() => setDetail(row)}
        >
          <span style={{ minWidth: 140, display: 'inline-block' }}>
            {row.id}
          </span>
        </button>
      ),
    },
    {
      accessor: 'file_name',
      title: 'File',
      render: (row: Row) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.file_name}
        </span>
      ),
    },
    // Taxpayer / Branch / Period columns removed — queue operates on files regardless of filer
    // file size column removed (not required in UI)
    {
      accessor: 'invoice_count',
      title: 'Invoices',
      render: (row: Row) => (
        <span style={{ minWidth: 70, display: 'inline-block' }}>
          {row.invoice_count}
        </span>
      ),
    },
    {
      accessor: 'error_summary',
      title: 'Errors',
      render: (row: Row) => (
        <span
          style={{ minWidth: 70, display: 'inline-block' }}
          className={
            row.error_summary.length ? 'text-rose-600 font-medium' : ''
          }
        >
          {row.error_summary.length || '—'}
        </span>
      ),
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: Row) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          <Badge status={row.status as UploadQueueStatus} />
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => (
        <div className='flex items-center gap-2'>
          <IconBtn title='Detail / Preview' onClick={() => setDetail(row)}>
            <IconEye className='h-5 w-5' />
          </IconBtn>
          {row.status !== 'ENQUEUED' ? (
            <>
              <IconBtn title='Validate' onClick={() => validateMany([row])}>
                <IconChecks className='h-5 w-5 text-emerald-600' />
              </IconBtn>
              <IconBtn title='Enqueue' onClick={() => enqueueMany([row])}>
                <HiOutlineCloudUpload className='h-5 w-5 text-blue-600' />
              </IconBtn>
              <IconBtn title='Cancel' onClick={() => cancelMany([row])}>
                <HiOutlineBan className='h-5 w-5 text-rose-600' />
              </IconBtn>
              <IconBtn title='Remove' onClick={() => removeMany([row])}>
                <IconTrashLines className='h-5 w-5 text-rose-600' />
              </IconBtn>
            </>
          ) : null}
        </div>
      ),
    },
  ];

  return (
    <div className='space-y-6'>
      <div className='space-y-2 mt-2'>
        <h1 className='text-2xl font-bold'>Upload Queue (e-Faktur Output)</h1>
        <p className='text-sm text-slate-600 leading-relaxed max-w-3xl'>
          Tambahkan file XML hasil generate, lakukan validasi, kemudian masukkan
          ke antrean (enqueue) untuk proses upload ke sistem DJP.
        </p>
      </div>

      {/* Filters + Upload Files unified panel */}
      <div className='space-y-4'>
        <div className='rounded-lg border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-800 shadow-sm'>
          <div className='flex flex-col md:flex-row md:items-center md:justify-between gap-4'>
            <div className='flex-1'>
              <h3 className='text-lg font-semibold'>Filters & Upload</h3>
            </div>
            <div className='flex items-center gap-2'>
              <div className='text-sm text-slate-500'>
                <span className='hidden sm:inline-block mr-2'>
                  Quick Actions:
                </span>
              </div>
              <div className='flex gap-2'>
                <IconBtn
                  title='Download Errors CSV'
                  onClick={downloadErrorsCsv}
                >
                  <IconDownload className='h-5 w-5 text-rose-600' />
                </IconBtn>
                <IconBtn title='Print' onClick={handlePrint}>
                  <IconPrinter className='h-5 w-5' />
                </IconBtn>
              </div>
            </div>
          </div>

          <div className='mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end'>
            <div>
              <label className='block text-sm font-medium text-slate-600 dark:text-slate-300'>
                Status
              </label>
              <select
                className='form-select w-full'
                value={statusFilter[0] || ''}
                onChange={e => {
                  const v = e.target.value as UploadQueueStatus | '';
                  setStatusFilter(v ? [v] : []);
                }}
              >
                <option value=''>All</option>
                {[
                  'PENDING',
                  'VALIDATING',
                  'READY',
                  'FAILED',
                  'CANCELLED',
                  'ENQUEUED',
                ].map(status => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className='block text-sm font-medium text-slate-600 dark:text-slate-300'>
                Notes
              </label>
              <input
                type='text'
                placeholder='Optional notes'
                value={uploadNotes}
                onChange={e => setUploadNotes(e.target.value)}
                className='form-input w-full'
              />
            </div>

            <div className='flex flex-col sm:flex-row sm:items-center sm:justify-end gap-3'>
              <div className='w-full sm:w-auto'>
                <button
                  type='button'
                  onClick={openFileDialog}
                  className='btn btn-primary flex items-center gap-2 w-full sm:w-auto'
                >
                  <HiOutlineDocumentAdd className='h-5 w-5' />
                  Add Files
                </button>
                <input
                  ref={fileInputRef}
                  type='file'
                  multiple
                  className='hidden'
                  onChange={e => handleAddFiles(e.target.files)}
                />
              </div>

              <div className='flex flex-wrap gap-2 justify-end'>
                <IconBtn
                  title='Validate'
                  onClick={handleValidateSelected}
                  disabled={!hasValidatableSelected}
                >
                  <IconChecks className='h-5 w-5 text-emerald-600' />
                </IconBtn>
                <IconBtn
                  title='Enqueue'
                  onClick={() => enqueueMany(selectedRows)}
                  disabled={!hasEnqueueableSelected}
                >
                  <HiOutlineCloudUpload className='h-5 w-5 text-blue-600' />
                </IconBtn>
                <IconBtn
                  title='Cancel'
                  onClick={() => cancelMany(selectedRows)}
                  disabled={!hasCancelableSelected}
                >
                  <HiOutlineBan className='h-5 w-5 text-rose-600' />
                </IconBtn>
                <IconBtn
                  title='Remove'
                  onClick={() => removeMany(selectedRows)}
                  disabled={!hasRemovableSelected}
                >
                  <IconTrashLines className='h-5 w-5 text-rose-600' />
                </IconBtn>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Data Table */}
      <div ref={printRef}>
        <RenderDataTableTaxation<Row>
          title='Queue Items'
          data={filtered as Row[]}
          columns={cols}
          isLoading={false}
          toolbarButtons={[
            { key: 'print', show: false },
            { key: 'create', show: false },
          ]}
          onPrint={handlePrint}
          tableRef={printRef}
          sectionOrder={['columns', 'search']}
        />
      </div>

      {/* Detail Preview Modal */}
      <Transition appear show={!!detail} as={Fragment}>
        <Dialog open={!!detail} onClose={() => setDetail(null)} as='div'>
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>
                    Queue Detail — {detail?.file_name}
                  </h5>
                  <button
                    onClick={() => setDetail(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5 space-y-5 text-sm'>
                  {detail && (
                    <>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <div>
                          <span className='text-slate-500'>Status:</span>{' '}
                          <span className='align-middle'>
                            <Badge status={detail.status} />
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Created:</span>{' '}
                          <span className='font-medium'>
                            {detail.created_at}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Updated:</span>{' '}
                          <span className='font-medium'>
                            {detail.updated_at}
                          </span>
                        </div>
                        {/* checksum moved to backend; not shown in UI */}
                        <div>
                          <span className='text-slate-500'>Invoices:</span>{' '}
                          <span className='font-medium'>
                            {detail.invoice_count}
                          </span>
                        </div>
                      </div>

                      {detail.error_summary.length > 0 && (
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

                      <div className='flex flex-wrap items-center gap-2'>
                        <IconBtn
                          title='Download XML'
                          onClick={() => detail && handleDownloadDetail(detail)}
                        >
                          <IconDownload className='h-5 w-5' />
                        </IconBtn>
                        {detail.status !== 'ENQUEUED' ? (
                          <>
                            <IconBtn
                              title='Validate'
                              onClick={() => validateMany([detail])}
                            >
                              <IconChecks className='h-5 w-5 text-emerald-600' />
                            </IconBtn>
                            <IconBtn
                              title='Enqueue'
                              onClick={() => {
                                enqueueMany([detail]);
                                setDetail(null);
                              }}
                            >
                              <HiOutlineCloudUpload className='h-5 w-5 text-blue-600' />
                            </IconBtn>
                          </>
                        ) : null}
                      </div>

                      <div>
                        <div className='mb-2 font-semibold'>Preview XML</div>
                        <pre className='max-h-[60vh] overflow-auto whitespace-pre-wrap rounded bg-slate-100 p-3 text-xs'>
                          {detail.preview_payload}
                        </pre>
                      </div>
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

export default ComponentUploadQueue;
