'use client';

import {
  Edit as IconEdit,
  Eye as IconEye,
  RefreshCw as IconRefresh,
  Trash as IconTrash,
  Trash2 as IconTrashLines,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { useBulkSoftDeleteInputInvoice } from '@/hooks/taxation/vat/input_invoice/entry/useBulkOperationsInputInvoice';
import { useBulkHardDeleteInputInvoice } from '@/hooks/taxation/vat/input_invoice/entry/useBulkOperationsInputInvoice';
import { useBulkRestoreInputInvoice } from '@/hooks/taxation/vat/input_invoice/entry/useBulkOperationsInputInvoice';
import useCreateInputInvoice from '@/hooks/taxation/vat/input_invoice/entry/useCreateInputInvoice';
import useGetInputInvoices from '@/hooks/taxation/vat/input_invoice/entry/useGetInputInvoices';
import useSyncFromPurchase from '@/hooks/taxation/vat/input_invoice/entry/useSyncFromPurchase';
import useUpdateInputInvoice from '@/hooks/taxation/vat/input_invoice/entry/useUpdateInputInvoice';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import ModalEntry from './_components/modal-entry';
import TopActions from './_components/top-actions';
// IconBtn removed: actions now use Draft-style buttons

type EntryStatus = 'SAVED' | 'DRAFT';

interface FormState {
  id?: string | undefined;
  taxpayer_id?: string;
  branch_id?: string | null;
  invoice_number: string;
  invoice_date?: string | null;
  supplier_name?: string | null;
  dpp?: string;
  vat?: string;
  grand?: string;
  autoVat?: boolean;
  description?: string;
  source_document_type?: string;
  source_document_id?: string;
  source_document_number?: string;
}

// Local front-end row type (matches UI/seed fields)
interface InputInvoice {
  id: string;
  invoice_number: string;
  invoice_date: string;
  period_yyyy_mm: string;
  taxpayer_id?: string;
  taxpayer?: unknown;
  branch_id?: string | null;
  branch?: unknown | null;
  supplier_name: string;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  description?: string;
  // soft-delete flag from backend; some APIs return `is_deleted` boolean
  is_deleted?: boolean;
  status: EntryStatus;
  created_at: string;
  updated_at: string;
  source_document_type?: string;
  source_document_id?: string;
  source_document_number?: string;
}

/* =========================================================================================
   Helper functions
========================================================================================= */
const today = () => new Date().toISOString().slice(0, 10);
const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const pct11 = (dpp: number) => Math.round(dpp * 0.11);
const escapeHtml = (s: string) =>
  String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// No local seed data: UI reads data from server via React Query hooks

/* =========================================================================================
   Component
========================================================================================= */
const ComponentEntry: React.FC = () => {
  const { t: _t } = getTranslation();

  /* ========= Data ========= */
  // React Query hooks
  const getQuery = useGetInputInvoices();
  const createMutation = useCreateInputInvoice();
  const updateMutation = useUpdateInputInvoice();
  const bulkSoftDelete = useBulkSoftDeleteInputInvoice();
  const bulkHardDelete = useBulkHardDeleteInputInvoice();
  const bulkRestore = useBulkRestoreInputInvoice();
  const syncMutation = useSyncFromPurchase();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // small helper to extract readable error message
  function getErrMessage(e: unknown): string {
    // treat only null/undefined as unknown; allow empty string as valid message
    if (e === null || e === undefined) return 'Unknown error';
    if (typeof e === 'string') return e;
    if (e instanceof Error) return e.message;
    try {
      return JSON.stringify(e);
    } catch {
      return String(e);
    }
  }

  // Map backend entity to UI InputInvoice
  const mapEntityToRow = (e: Record<string, unknown>): InputInvoice => {
    const obj = e;
    const invoice_date = String(obj['invoice_date'] ?? '');
    return {
      id: String(obj['id'] ?? ''),
      invoice_number: String(obj['invoice_number'] ?? '-'),
      invoice_date,
      period_yyyy_mm: invoice_date ? invoice_date.slice(0, 7) : '',
      taxpayer_id: String(obj['tenant_id'] ?? ''),
      taxpayer: undefined,
      branch_id: (String(obj['source_db'] ?? '') as string) || null,
      branch: null,
      supplier_name: String(obj['supplier_name'] ?? '-'),
      dpp_total: Number(obj['dpp_total'] ?? 0),
      vat_total: Number(obj['vat_total'] ?? 0),
      grand_total: Number(obj['grand_total'] ?? 0),
      description: String(obj['notes'] ?? ''),
      // map is_deleted from possible backend fields; prefer explicit boolean
      is_deleted: Boolean(
        obj['is_deleted'] ?? obj['deleted'] ?? obj['deleted_at'] ?? false,
      ),
      status: (String(obj['upload_status'] ?? '').toUpperCase() === 'DRAFT'
        ? 'DRAFT'
        : 'SAVED') as EntryStatus,
      created_at: String(obj['created_date'] ?? ''),
      updated_at: String(obj['updated_date'] ?? ''),
      source_document_type: (obj['source_entity_type'] as string) ?? undefined,
      source_document_id: (obj['source_entity_id'] as string) ?? undefined,
      source_document_number:
        (obj['source_entity_number'] as string) ?? undefined,
    };
  };

  const rawData = (getQuery.data ?? []) as unknown as Record<string, unknown>[];
  const entries: InputInvoice[] = rawData.map(mapEntityToRow);

  const toggleSelect = (id: string) =>
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  const clearSelection = () => setSelectedIds(new Set());
  const selectedRows = useMemo(
    () => entries.filter(e => selectedIds.has(e.id)),
    [entries, selectedIds],
  );

  /* ========= Derived ========= */
  const sorted = useMemo(
    () =>
      [...entries].sort((a, b) => {
        if (a.invoice_date !== b.invoice_date)
          return a.invoice_date.localeCompare(b.invoice_date);
        return a.invoice_number.localeCompare(b.invoice_number);
      }),
    [entries],
  );

  // No external filters — table will handle search/filtering internally.
  const filtered = useMemo(() => sorted, [sorted]);

  const totals = useMemo(() => {
    const dpp = filtered.reduce((a, b) => a + b.dpp_total, 0);
    const vat = filtered.reduce((a, b) => a + b.vat_total, 0);
    const grand = filtered.reduce((a, b) => a + b.grand_total, 0);
    return { dpp, vat, grand, count: filtered.length };
  }, [filtered]);

  /* ========= Print & Export ========= */
  const printRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const now = new Date();
    const timestamp = now.toLocaleString('id-ID');
    const summary: string[] = [];
    // No external filters to summarize; table's internal filters/search will be used.

    const thead = `<thead><tr>
      <th style="width:140px">Invoice</th>
      <th style="width:200px">Supplier</th>
      <th style="width:110px" class="num">DPP</th>
      <th style="width:100px" class="num">VAT</th>
      <th style="width:120px" class="num">Grand</th>
      <th style="width:86px">Status</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
        <td>${escapeHtml(r.invoice_number)}</td>
        <td>${escapeHtml(r.supplier_name)}</td>
        <td class="num">${fmt(r.dpp_total)}</td>
        <td class="num">${fmt(r.vat_total)}</td>
        <td class="num">${fmt(r.grand_total)}</td>
        <td>${r.status}</td>
      </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="9" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Input Invoice Report</title>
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
        <h1>Input Invoice Report</h1>
        <div class="meta"><span>Generated: ${timestamp}</span><span>Total Records: ${
          filtered.length
        }</span><span>DPP: Rp ${fmt(totals.dpp)}</span><span>VAT: Rp ${fmt(
          totals.vat,
        )}</span><span>Grand: Rp ${fmt(totals.grand)}</span></div>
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
      <footer>Generated by ERP Taxation Module • ${timestamp}</footer>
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

  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');

    const header = [
      'invoice_id',
      'invoice_number',
      'supplier',
      'dpp',
      'vat',
      'grand',
      'status',
      'description',
    ];

    const rows = filtered.map(r => [
      r.id,
      r.invoice_number,
      r.supplier_name,
      String(r.dpp_total),
      String(r.vat_total),
      String(r.grand_total),
      r.status,
      r.description || '',
    ]);

    const csv = [
      header.join(','),
      ...rows.map(cols =>
        cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.setAttribute('download', `efaktur_input_all.csv`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 300);
  };

  /* ========= CRUD via Modal ========= */
  const [form, setForm] = useState<FormState>({
    id: undefined,
    taxpayer_id: undefined,
    branch_id: null,
    invoice_number: '',
    invoice_date: today(),
    supplier_name: '',
    dpp: '',
    vat: '',
    grand: '',
    autoVat: true,
    description: '',
  });

  // select PO modal removed — using Sync (icon) button instead

  const [showModal, setShowModal] = useState(false);

  const openCreate = () => {
    setForm({
      id: undefined,
      taxpayer_id: undefined,
      branch_id: null,
      invoice_number: '',
      invoice_date: today(),
      supplier_name: '',
      dpp: '',
      vat: '',
      grand: '',
      autoVat: true,
      description: '',
    });
    setShowModal(true);
  };

  const openEdit = (row: InputInvoice) => {
    setForm({
      id: row.id,
      taxpayer_id: undefined,
      branch_id: (row.branch_id as string) || null,
      invoice_number: row.invoice_number,
      invoice_date: row.invoice_date,
      supplier_name: row.supplier_name,
      dpp: String(row.dpp_total),
      vat: String(row.vat_total),
      grand: String(row.grand_total),
      autoVat: false,
      description: row.description || '',
    });
    setShowModal(true);
  };

  const validateForm = (f: FormState) => {
    const errs: string[] = [];
    if (!f.invoice_number.trim()) errs.push('Nomor invoice wajib diisi.');
    if (!f.invoice_date) errs.push('Tanggal invoice wajib diisi.');
    if (!(f.supplier_name ?? '').trim())
      errs.push('Nama supplier wajib diisi.');

    const dpp = Number(f.dpp || 0);
    const vat = Number(f.vat || 0);
    const grand = Number(f.grand || 0);
    if (!(dpp >= 0)) errs.push('DPP tidak valid.');
    if (!(vat >= 0)) errs.push('VAT tidak valid.');
    if (!(grand >= 0)) errs.push('Grand total tidak valid.');

    if (f.autoVat) {
      const should = pct11(dpp);
      if (vat !== should)
        errs.push(`VAT (otomatis) harus 11% dari DPP → ${fmt(should)}.`);
      if (grand !== dpp + should)
        errs.push('Grand harus sama dengan DPP + VAT (otomatis).');
    } else {
      if (grand !== dpp + vat) errs.push('Grand harus sama dengan DPP + VAT.');
    }
    return errs;
  };

  const saveForm = async () => {
    const errs = validateForm(form);
    if (errs.length) {
      Swal.fire('Invalid', errs.join('\n'), 'error');
      return;
    }
    const dpp = Number(form.dpp || 0);
    const vat = Number(form.vat || 0);
    const grand = Number(form.grand || 0);

    if (!form.id) {
      try {
        await createMutation.mutateAsync({
          invoice_number: form.invoice_number.trim(),
          invoice_date: form.invoice_date ?? today(),
          supplier_name: (form.supplier_name ?? '').trim(),
          dpp_total: dpp,
          vat_total: vat,
          grand_total: grand,
          notes: (form.description ?? '').trim() || '',
        });
        await getQuery.refetch();
        Swal.fire('Created', 'Entry baru ditambahkan.', 'success');
      } catch (err) {
        Swal.fire('Error', getErrMessage(err), 'error');
      }
    } else {
      try {
        await updateMutation.mutateAsync({
          id: form.id,
          invoice_number: form.invoice_number.trim(),
          invoice_date: form.invoice_date ?? today(),
          supplier_name: (form.supplier_name ?? '').trim(),
          dpp_total: dpp,
          vat_total: vat,
          grand_total: grand,
          notes: (form.description ?? '').trim() || '',
        });
        await getQuery.refetch();
        Swal.fire('Saved', 'Entry berhasil disimpan.', 'success');
      } catch (err) {
        Swal.fire('Error', getErrMessage(err), 'error');
      }
    }
    setShowModal(false);
  };

  const removeRows = async (targets: InputInvoice[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih entry terlebih dahulu.', 'info');
    const ids = targets.map(t => t.id);
    try {
      await bulkSoftDelete.mutateAsync(ids);
      await getQuery.refetch();
      clearSelection();
      Swal.fire('Removed', `${targets.length} entry dihapus.`, 'success');
    } catch (err: unknown) {
      Swal.fire('Error', getErrMessage(err), 'error');
    }
  };

  /* Per-row operations (to mirror Draft table actions) */
  const removeRow = async (target: InputInvoice) => {
    const res = await Swal.fire({
      title: 'Soft Delete?',
      text: 'Data akan ditandai sebagai deleted.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, lanjut',
      cancelButtonText: 'Batal',
    });
    if (!res.isConfirmed) return;
    try {
      await bulkSoftDelete.mutateAsync([target.id]);
      await getQuery.refetch();
      Swal.fire('Removed', 'Entry dihapus.', 'success');
    } catch (err: unknown) {
      Swal.fire('Error', getErrMessage(err), 'error');
    }
  };

  const hardDeleteRow = async (target: InputInvoice) => {
    const res = await Swal.fire({
      title: 'Hard Delete?',
      text: 'Data akan dihapus permanen!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, hapus',
      cancelButtonText: 'Batal',
    });
    if (!res.isConfirmed) return;
    try {
      await bulkHardDelete.mutateAsync([target.id]);
      await getQuery.refetch();
      Swal.fire('Hard Deleted', 'Entry dihapus permanen.', 'success');
    } catch (err: unknown) {
      Swal.fire('Error', getErrMessage(err), 'error');
    }
  };

  const restoreRow = async (target: InputInvoice) => {
    const res = await Swal.fire({
      title: 'Restore?',
      text: 'Data akan dikembalikan.',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Ya, restore',
      cancelButtonText: 'Batal',
    });
    if (!res.isConfirmed) return;
    try {
      await bulkRestore.mutateAsync([target.id]);
      await getQuery.refetch();
      Swal.fire('Restored', 'Entry berhasil direstore.', 'success');
    } catch (err: unknown) {
      Swal.fire('Error', getErrMessage(err), 'error');
    }
  };

  // Bulk sync: call backend endpoint to import purchase invoices/downpayments
  async function syncFromPurchase(): Promise<void> {
    try {
      const result = await syncMutation.mutateAsync({ types: 'both' });
      await getQuery.refetch();
      type SyncResult = {
        created_count?: number;
        skipped_count?: number;
        created?: number;
        skipped?: number;
      };
      const res = result as unknown as SyncResult | undefined;
      const createdCount = res?.created_count ?? res?.created ?? 0;
      const skipped = res?.skipped_count ?? res?.skipped ?? 0;
      await Swal.fire(
        'Sync Complete',
        `Imported ${createdCount} invoices. ${skipped} skipped.`,
        'success',
      );
    } catch (err: unknown) {
      Swal.fire('Error', getErrMessage(err), 'error');
    }
  }

  /* Select-from-purchase modal removed (sync-only flow) */

  /* ========= Columns (RenderDataTableTaxation) ========= */
  type Row = InputInvoice & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'select',
      title: '',
      render: (row: Row) => (
        <input
          type='checkbox'
          checked={selectedIds.has(row.id as string)}
          onChange={() => toggleSelect(row.id as string)}
        />
      ),
      width: 36,
    },
    {
      accessor: 'invoice_number',
      title: 'Invoice',
      render: (row: Row) => (
        <button
          type='button'
          className='underline decoration-dotted text-left'
          onClick={() => openEdit(row as InputInvoice)}
        >
          <span style={{ minWidth: 140, display: 'inline-block' }}>
            {row.invoice_number}
          </span>
        </button>
      ),
    },
    // invoice_date column removed; table handles period/date via column filters/search
    // taxpayer and branch columns removed from the table display
    {
      accessor: 'supplier_name',
      title: 'Supplier',
      render: (row: Row) => (
        <span style={{ minWidth: 200, display: 'inline-block' }}>
          {row.supplier_name as string}
        </span>
      ),
    },
    {
      accessor: 'dpp_total',
      title: 'DPP',
      render: (row: Row) => (
        <span
          style={{ minWidth: 100, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.dpp_total as number)}
        </span>
      ),
    },
    {
      accessor: 'vat_total',
      title: 'VAT',
      render: (row: Row) => (
        <span
          style={{ minWidth: 90, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.vat_total as number)}
        </span>
      ),
    },
    {
      accessor: 'grand_total',
      title: 'Grand',
      render: (row: Row) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className='text-right block font-medium'
        >
          Rp {fmt(row.grand_total as number)}
        </span>
      ),
    },
    // period column removed from table
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => {
        const r = row as InputInvoice;
        const isDeleted = Boolean((row as Record<string, unknown>)?.is_deleted);
        return (
          <div className='flex items-center gap-1'>
            {!isDeleted && (
              <button
                type='button'
                title='Detail'
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
                onClick={() => openEdit(row as InputInvoice)}
              >
                <IconEye className='h-4.5 w-4.5 text-slate-600' />
              </button>
            )}
            {!isDeleted && (
              <button
                title='Edit'
                aria-label={`Edit ${r.invoice_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
                onClick={() => openEdit(row as InputInvoice)}
              >
                <IconEdit className='h-4.5 w-4.5 text-blue-600' />
              </button>
            )}
            {!isDeleted ? (
              <button
                title='Soft Delete'
                aria-label={`Soft delete ${r.invoice_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-900/30 border border-rose-300 dark:border-rose-700'
                onClick={async () => await removeRow(r)}
              >
                <IconTrashLines className='h-4.5 w-4.5 text-rose-600' />
              </button>
            ) : (
              <>
                <button
                  title='Restore'
                  aria-label={`Restore ${r.invoice_number}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700'
                  onClick={async () => await restoreRow(r)}
                >
                  <IconRefresh className='h-4.5 w-4.5 text-emerald-600' />
                </button>
                <button
                  title='Hard Delete'
                  aria-label={`Hard delete ${r.invoice_number}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-400 dark:border-rose-600'
                  onClick={async () => await hardDeleteRow(r)}
                >
                  <IconTrash className='h-4.5 w-4.5 text-rose-700' />
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  /* ========= Render ========= */
  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>Input Invoice (e-Faktur)</h1>
        <p className='text-sm text-slate-600'>
          Input & kelola invoice pajak masukan. Gunakan tombol Add untuk membuat
          entri, edit dari tabel, lalu ekspor/print bila diperlukan.
        </p>
      </div>

      {/* Top actions */}
      <TopActions<InputInvoice>
        openCreate={openCreate}
        removeRows={removeRows}
        selectedRows={selectedRows}
        syncFromPurchase={syncFromPurchase}
        downloadCSV={downloadCSV}
        handlePrint={handlePrint}
      />

      {/* Table */}
      <div ref={printRef}>
        <RenderDataTableTaxation<Row>
          title='Input Invoices'
          data={filtered as Row[]}
          columns={cols}
          isLoading={getQuery.isLoading}
          toolbarButtons={[
            { key: 'create', show: false },
            { key: 'print', show: false },
          ]}
          sectionOrder={['columns', 'search']}
        />
      </div>

      {/* select PO modal removed */}

      {/* Modal */}
      <ModalEntry
        show={showModal}
        form={form}
        setForm={setForm}
        onClose={() => setShowModal(false)}
        onSave={saveForm}
        pct11={pct11}
      />
    </div>
  );
};

export default ComponentEntry;
