'use client';

import {
  Download as IconDownload,
  Printer as IconPrinter,
  RefreshCw as IconRefresh,
} from 'lucide-react';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import type { OutputTaxInvoiceEntity } from '@/hooks/taxation/vat/output_invoice/draft/types';
import { useExportCsvOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useExportCsvOutputInvoice';
import { useGetAllOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useGetAllOutputInvoice';
import { useHardDeleteOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useHardDeleteOutputInvoice';
import { useRestoreOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useRestoreOutputInvoice';
import { useSoftDeleteOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useSoftDeleteOutputInvoice';
import { useSyncSalesOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useSyncSalesOutputInvoice';

import type { IRootState } from '@/store';
import { setModalEdit, setModalForm } from '@/store/themeConfigSlice';

import ModalBulkCreateOutputTaxInvoice from './_components/modal-bulk-create-vat-output-draft';
import ModalCreateOutputTaxInvoice from './_components/modal-create-vat-output-draft';
import ModalUpdateOutputTaxInvoice from './_components/modal-update-vat-output-draft';
import OutputTaxInvoiceDraftTable from './_components/vat-output-draft-table';
import { useGetDropdownLookupValue } from '../../../../../../hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
// Status filter uses statusLookup below; no DropdownApiSearch needed here

const fmtNum = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const escapeHtml = (s: string) =>
  String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
const downloadText = (name: string, content: string) => {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', name);
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 300);
};
const sanitizeForExcel = (s: string) => (/^[=+\-@]/.test(s) ? `'${s}` : s);

// Relation lightweight types
interface UploadStatusRel {
  code?: string;
  description?: string;
}

// (Removed sampleDrafts) – UI now purely reflects backend data

const ComponentOutputTaxInvoiceDraft = () => {
  const dispatch = useDispatch();
  const modalForm = useSelector((s: IRootState) => s.themeConfig.modalForm);
  const modalEdit = useSelector((s: IRootState) => s.themeConfig.modalEdit);

  const [selectedEditData, setSelectedEditData] = useState<
    OutputTaxInvoiceEntity | undefined
  >(undefined);
  const [bulkOpen, setBulkOpen] = useState(false);
  // Unified refresh via react-query refetch (removed local bump trigger)
  // const [, setBump] = useState(0);
  // const triggerRefresh = () => setBump(v => v + 1);

  const [statusFilter, setStatusFilter] = useState<string>('');
  const [includeDeleted, setIncludeDeleted] = useState<boolean>(true);
  const [onlyDeleted, setOnlyDeleted] = useState<boolean>(false);

  const handleSetIncludeDeleted = (v: boolean) => {
    setIncludeDeleted(v);
    if (!v) setOnlyDeleted(false);
  };
  const handleSetOnlyDeleted = (v: boolean) => {
    setOnlyDeleted(v);
    if (v) setIncludeDeleted(true);
  };

  // Fetch real data (no more local dummy rows)
  const {
    data,
    isLoading,
    refetch: refetchList,
  } = useGetAllOutputInvoice({
    includeDeleted,
    includeRelation:
      'relatedSalesInvoice,relatedSalesDownPaymentInvoice,upload_status',
  });

  // Refetch whenever includeDeleted toggles to guarantee param sync
  useEffect(() => {
    if (!initialLoad) {
      void refetchList();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [includeDeleted]);

  const [initialLoad, setInitialLoad] = useState(true);
  useEffect(() => {
    if (!isLoading) setInitialLoad(false);
  }, [isLoading]);
  useEffect(() => {
    if (!initialLoad) return;
    const t = setTimeout(() => setInitialLoad(false), 2500);
    return () => clearTimeout(t);
  }, [initialLoad]);

  const normalized = useMemo<OutputTaxInvoiceEntity[]>(() => {
    if (!Array.isArray(data)) {
      // eslint-disable-next-line no-console
      console.debug('[OTI] data not array', data);
      return [];
    }
    const rows = (data as OutputTaxInvoiceEntity[]).map((r, idx) => ({
      ...r,
      id: r.id || r.invoice_number || `REMOTE-${idx}`,
      is_deleted: typeof r.is_deleted === 'boolean' ? r.is_deleted : false,
      // Ensure upload_status is always a primitive string or null.
      // Some backend responses may include a relation object under upload_status when includeRelation is used.
      // Prefer the primitive string when present; otherwise fallback to upload_status_info.code if available.
      upload_status: (() => {
        if (r == null) return null;
        if (typeof (r.upload_status as unknown) === 'string')
          return r.upload_status as string;
        // If not a string, try to safely extract .code from a possible relation object or upload_status_info.
        type UploadStatusObj = { code?: string } | undefined | null;
        const maybeObj = r.upload_status as unknown as UploadStatusObj;
        const maybeInfo = (
          r as unknown as {
            upload_status_info?: { code?: string } | null;
          }
        ).upload_status_info;
        // Try to read .code if maybeObj is an object; optional chaining is safe for primitives/null.
        return (maybeObj as UploadStatusObj)?.code ?? maybeInfo?.code ?? null;
      })(),
    }));
    // eslint-disable-next-line no-console
    console.debug('[OTI] normalized rows', rows);
    return rows;
  }, [data]);

  // Only block table with loading state if we have zero rows (first load). Otherwise allow interaction.
  const tableLoading = isLoading && initialLoad;

  // Previously we only showed status === 'DRAFT'. Now show ALL rows.
  const sorted = useMemo(() => {
    const coll = new Intl.Collator('id', {
      numeric: true,
      sensitivity: 'base',
    });
    return [...normalized].sort((a, b) =>
      coll.compare(a.invoice_number || '', b.invoice_number || ''),
    );
  }, [normalized]);

  const filtered = useMemo(() => {
    const out = sorted.filter(r => {
      if (!includeDeleted && r.is_deleted) return false;
      if (onlyDeleted && !r.is_deleted) return false;
      if (statusFilter) {
        const val =
          typeof r.upload_status === 'number'
            ? String(r.upload_status)
            : r.upload_status || '';
        if (val !== statusFilter) return false;
      }
      return true;
    });
    // eslint-disable-next-line no-console
    console.debug('[OTI] filtered rows', out.length, out);
    return out;
  }, [sorted, includeDeleted, onlyDeleted, statusFilter]);

  const totals = useMemo(() => {
    const count = filtered.length;
    const deleted = filtered.filter(r => r.is_deleted).length;
    return { count, deleted };
  }, [filtered]);

  const exportMutation = useExportCsvOutputInvoice();
  const handleExportCSV = async () => {
    try {
      const csv: string = await exportMutation.mutateAsync({ includeDeleted });
      if (csv && typeof csv === 'string') {
        downloadText('output_tax_invoices_draft.csv', csv);
        return;
      }
    } catch {
      /* fallthrough */
    }
    if (!filtered.length) {
      Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');
      return;
    }
    const header = [
      'id',
      'invoice_number',
      'upload_status',
      'upload_status_description',
      'notes',
      'deleted',
      'created_date',
      'updated_date',
    ];
    const csvRows = filtered.map(r => {
      // In normalized rows upload_status is a string|null. If relation info exists it is attached to upload_status_info.
      const rel =
        (r as unknown as { upload_status_info?: UploadStatusRel })
          .upload_status_info || {};
      const cols = [
        r.id || '',
        sanitizeForExcel(r.invoice_number || ''),
        // prefer explicit upload_status string, fallback to relation code
        (typeof r.upload_status === 'string' && r.upload_status) ||
          rel.code ||
          '',
        (rel.description || '').replace(/"/g, '""'),
        (r.notes || '').replace(/"/g, '""'),
        r.is_deleted ? 'Y' : 'N',
        (r.created_date as string) || '',
        (r.updated_date as string) || '',
      ];
      return cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',');
    });
    downloadText(
      'output_tax_invoices_draft.csv',
      [header.join(','), ...csvRows].join('\n'),
    );
  };

  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    if (statusFilter) summary.push(`Status: ${statusFilter}`);
    if (!includeDeleted) summary.push('Exclude Deleted');
    if (onlyDeleted) summary.push('Only Deleted');
    // search removed
    const thead = `<thead><tr><th style="width:160px">Invoice</th><th style="width:110px">Status</th><th style="width:200px">Notes</th></tr></thead>`;
    const tbody = `<tbody>${filtered
      .map(r => {
        const row = r as OutputTaxInvoiceEntity;
        const code =
          row.upload_status ||
          (row.upload_status_info && row.upload_status_info.code) ||
          '';
        return `<tr><td>${escapeHtml(
          row.invoice_number || '',
        )}</td><td>${escapeHtml(String(code))}${
          row.is_deleted ? ' (deleted)' : ''
        }</td><td>${escapeHtml(row.notes || '—')}</td></tr>`;
      })
      .join('')}${
      filtered.length === 0
        ? `<tr><td colspan="3" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
        : ''
    }</tbody>`;
    const html = `<!DOCTYPE html><html><head><title>Output Tax Invoices (Draft)</title><meta charset="utf-8"/><style>@page{size:A4 landscape;margin:14mm;}html,body{font-family:system-ui,-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,'Noto Sans',sans-serif;font-size:12px;color:#0f172a;}h1{font-size:18px;margin:0 0 4px;font-weight:600;letter-spacing:.5px}.meta{font-size:11px;color:#475569;margin-bottom:12px;display:flex;flex-wrap:wrap;gap:12px}.summary{background:#f1f5f9;border:1px solid #e2e8f0;padding:8px 10px;border-radius:6px;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:10px}table{width:100%;border-collapse:separate;border-spacing:0;box-shadow:0 0 0 1px #e2e8f0;border-radius:8px;overflow:hidden}thead th{background:#f8fafc;color:#0f172a;font-weight:600;text-align:left;padding:8px 10px;font-size:11px;border-bottom:1px solid #e2e8f0;position:sticky;top:0}tbody td{padding:6px 10px;border-bottom:1px solid #f1f5f9;vertical-align:top}tbody tr:nth-child(even) td{background:#fcfdfe}tbody tr{break-inside:avoid}footer{margin-top:14px;font-size:10px;color:#64748b;text-align:right}.watermark{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;font-size:56px;font-weight:700;color:#0f172a0d;pointer-events:none;user-select:none}</style></head><body><div class="watermark">CONFIDENTIAL</div><header><h1>Output Tax Invoices (Draft)</h1><div class="meta"><span>Generated: ${now}</span><span>Total rows: ${fmtNum(
      totals.count,
    )}</span><span>Deleted: ${fmtNum(totals.deleted)}</span></div>${
      summary.length
        ? `<div class="summary">${summary
            .map(s => `<span>${s}</span>`)
            .join('')}</div>`
        : ''
    }</header><main><table>${thead}${tbody}</table></main><footer>Generated by ERP Taxation Module • ${now}</footer><script>window.addEventListener('load',()=>{setTimeout(()=>{window.print();},40);});</script></body></html>`;
    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  };

  const openCreate = (open: boolean) => {
    dispatch(setModalForm(open));
    if (!open) setSelectedEditData(undefined);
  };
  const openEdit = (open: boolean, row?: OutputTaxInvoiceEntity) => {
    dispatch(setModalEdit(open));
    if (open && row) setSelectedEditData({ ...row, id: row.id ?? '' });
    else if (!open) setSelectedEditData(undefined);
  };

  const { mutateAsync: softDelete } = useSoftDeleteOutputInvoice();
  const { mutateAsync: hardDelete } = useHardDeleteOutputInvoice();
  const { mutateAsync: restore } = useRestoreOutputInvoice();
  const syncMutation = useSyncSalesOutputInvoice();

  const handleSoftDelete = async (row: OutputTaxInvoiceEntity) => {
    await softDelete(row.id);
    await refetchList();
  };
  const handleHardDelete = async (row: OutputTaxInvoiceEntity) => {
    await hardDelete(row.id);
    await refetchList();
  };
  const handleRestore = async (row: OutputTaxInvoiceEntity) => {
    await restore(row.id);
    await refetchList();
  };

  // Lookup values for status filter (VAT_UPLOAD_STATUS)
  const statusLookup = useGetDropdownLookupValue('VAT_UPLOAD_STATUS');

  const Filters = (
    <div className='space-y-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-800 shadow-sm'>
      <div className='flex flex-col gap-5'>
        {/* Row 1: Filters */}
        <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
          <div className='min-w-0'>
            <label className='sr-only'>Status</label>
            {/* Always present a status dropdown; fallback to default codes */}
            {(() => {
              const defaults = ['DRAFT', 'POSTED', 'CANCELLED'];
              const opts = statusLookup.data?.data
                ? statusLookup.data.data.map(s => ({
                    value: s.code,
                    label: `${s.code}${
                      s.description ? ` - ${s.description}` : ''
                    }`,
                  }))
                : defaults.map(s => ({ value: s, label: s }));
              return (
                <select
                  className='form-select w-full'
                  value={statusFilter}
                  onChange={e => setStatusFilter(e.target.value)}
                >
                  <option value=''>All Status</option>
                  {opts.map(o => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              );
            })()}
          </div>
          <div className='min-w-0'>
            <button
              className='btn btn-xs btn-outline-secondary ml-auto order-last sm:order-none'
              onClick={() => {
                setStatusFilter('');
                setIncludeDeleted(true);
                setOnlyDeleted(false);
              }}
            >
              Reset
            </button>
          </div>
        </div>

        {/* Row 2: Toggles & stats */}
        <div className='flex flex-wrap items-center gap-4 text-xs text-slate-600'>
          <label className='inline-flex items-center gap-1'>
            <input
              type='checkbox'
              className='form-checkbox'
              checked={includeDeleted}
              onChange={e => handleSetIncludeDeleted(e.target.checked)}
            />{' '}
            Include Deleted
          </label>
          <label className='inline-flex items-center gap-1'>
            <input
              type='checkbox'
              className='form-checkbox'
              checked={onlyDeleted}
              onChange={e => handleSetOnlyDeleted(e.target.checked)}
            />{' '}
            Only Deleted
          </label>
          <span className='inline-flex items-center gap-1'>
            <span className='font-semibold'>Rows:</span> {fmtNum(totals.count)}
          </span>
          <span className='inline-flex items-center gap-1'>
            <span className='font-semibold'>Deleted:</span>{' '}
            {fmtNum(totals.deleted)}
          </span>
        </div>

        {/* Row 3: Actions (stack on mobile) */}
        <div className='flex flex-wrap gap-2 -m-1'>
          <button
            className='btn btn-primary btn-sm m-1 flex-1 xs:flex-none sm:flex-none md:flex-initial min-w-[130px]'
            onClick={() => openCreate(true)}
          >
            Create Draft
          </button>
          <button
            className='btn btn-primary btn-sm m-1 flex-1 xs:flex-none sm:flex-none md:flex-initial min-w-[110px]'
            onClick={() => setBulkOpen(true)}
          >
            Bulk Insert
          </button>
          <button
            className='btn btn-outline-primary btn-sm m-1 flex-1 xs:flex-none sm:flex-none md:flex-initial min-w-[120px]'
            disabled={syncMutation.isPending}
            onClick={async () => {
              const since = new Date();
              since.setDate(since.getDate() - 7);
              try {
                const res = await syncMutation.mutateAsync({
                  types: 'both',
                  changedSince: since.toISOString(),
                  limit: 200,
                  dryRun: false,
                });
                Swal.fire(
                  'Sync Selesai',
                  `${res.data.processed} processed: ${res.data.created} created, ${res.data.updated} updated, ${res.data.skipped} skipped, ${res.data.failed.length} failed`,
                  res.data.failed.length ? 'warning' : 'success',
                );
                refetchList();
              } catch (e: unknown) {
                Swal.fire(
                  'Sync Gagal',
                  e instanceof Error ? e.message : 'Unknown error',
                  'error',
                );
              }
            }}
          >
            {syncMutation.isPending ? (
              <span className='inline-flex items-center'>
                <IconRefresh className='h-4 w-4 mr-1 animate-spin' /> Syncing…
              </span>
            ) : (
              <span className='inline-flex items-center'>
                <IconRefresh className='h-4 w-4 mr-1' /> Sync Sales
              </span>
            )}
          </button>
          <button
            className='btn btn-outline-secondary btn-sm m-1 flex-1 xs:flex-none sm:flex-none md:flex-initial min-w-[90px]'
            onClick={handleExportCSV}
          >
            <IconDownload className='h-5 w-5 mr-1 inline' /> CSV
          </button>
          <button
            className='btn btn-outline-secondary btn-sm m-1 flex-1 xs:flex-none sm:flex-none md:flex-initial min-w-[90px]'
            onClick={handlePrint}
          >
            <IconPrinter className='h-5 w-5 mr-1 inline' /> Print
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <div className='space-y-6'>
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>Output Tax Invoices (Draft)</h1>
        <p className='text-sm text-slate-600'>
          Draft faktur keluaran dengan field minimal: nomor, status, catatan.
        </p>
      </div>
      {Filters}
      <div ref={printRef}>
        <OutputTaxInvoiceDraftTable
          data={filtered}
          isLoading={tableLoading}
          refetch={undefined}
          exportCSV={handleExportCSV}
          onEditRow={row => openEdit(true, row as OutputTaxInvoiceEntity)}
          onBulkInsert={() => setBulkOpen(true)}
          onPrint={handlePrint}
          deleteFunc={handleSoftDelete}
          hardDeleteFunc={handleHardDelete}
          restoreFunc={handleRestore}
          onCreate={() => openCreate(true)}
        />
      </div>
      <ModalCreateOutputTaxInvoice
        modal={modalForm}
        setModal={openCreate}
        refetch={refetchList}
      />
      <ModalUpdateOutputTaxInvoice
        modalEdit={modalEdit}
        setModalEdit={(o: boolean) => openEdit(o)}
        refetch={refetchList}
        currentData={selectedEditData}
      />
      <ModalBulkCreateOutputTaxInvoice
        show={bulkOpen}
        onClose={() => setBulkOpen(false)}
        onSubmitSuccess={() => {
          setBulkOpen(false);
          refetchList();
        }}
      />
    </div>
  );
};

export default ComponentOutputTaxInvoiceDraft;
