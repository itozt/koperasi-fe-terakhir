'use client';

import { Dialog, Transition } from '@headlessui/react';
import {
  Check as IconChecks,
  Download as IconDownload,
  Eye as IconEye,
  Printer as IconPrinter,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { InputTaxInvoiceEntity } from '@/hooks/taxation/vat/input_invoice/entry/types';
/* =========================================================================================
   API hooks
========================================================================================= */
import useGetInputInvoices from '@/hooks/taxation/vat/input_invoice/entry/useGetInputInvoices';
import exportValidationErrors from '@/hooks/taxation/vat/input_invoice/validation/useExportValidationErrors';
import useValidateInvoices from '@/hooks/taxation/vat/input_invoice/validation/useValidateInvoices';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import IconBtn from '@/components/buttons/icon-btn';

import AxiosService from '@/services/axiosService';

// tpLabel / brLabel removed — taxpayer/branch not shown in detail modal per UX request

/* =========================================================================================
   Types & helpers
========================================================================================= */
type VStatus = 'PENDING' | 'VALID' | 'INVALID';

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);

// AP detail shape (partial) — keep broad but typed to avoid `any`
type APDetail = {
  invoice_number?: string;
  code?: string;
  supplier_name?: string;
  vendor_name?: string;
  dpp_total?: number;
  sub_total?: number;
  vat_total?: number;
  [k: string]: unknown;
};

type DetailRecordWithAP = InputTaxInvoiceEntity & {
  ap_detail?: APDetail | null;
  source_entity_id?: string | number | null;
};

// Extend row shape to include backend validation_errors and supplier_npwp
type RowWithValidation = InputTaxInvoiceEntity & {
  validation_errors?: string[] | null;
  supplier_npwp?: string | null;
};

// AP response wrapper and data types (partial, safe)
type APResponse = {
  data?: APData | null;
  message?: string;
  isSuccess?: boolean;
  status?: number;
};

type APData = {
  pkid?: number;
  code?: string;
  invoice_number?: string;
  invoice_date?: string;
  due_date?: string;
  received_date?: string;
  sub_total?: string | number;
  total?: string | number;
  dp_percent?: string | number;
  dp_paid_amount?: string | number;
  dp_stage?: string;
  remaining_payments?: string | number;
  paid?: string | number;
  description?: string;
  payment_status?: string;
  purchaseOrder?: {
    pkid?: number;
    code?: string;
    total_amount?: string | number;
    discount_amount?: string | number;
    delivery_cost?: string | number;
    tax?: string | number;
    supplier?: {
      name?: string;
      npwp?: string;
      address?: string;
      contact_number?: string;
      email?: string;
    } | null;
    purchaseOrderDetails?: Array<{
      pkid?: number;
      quantity?: string | number;
      price_per_item?: string | number;
      total_price?: string | number;
      description?: string | null;
      item?: { name?: string; code?: string } | null;
    }> | null;
  } | null;
  [k: string]: unknown;
};

const parseNumber = (v: unknown): number => {
  if (v == null) return 0;
  if (typeof v === 'number') return v;
  if (typeof v === 'string') {
    const cleaned = v.replace(/[,\s]/g, '');
    const n = Number(cleaned);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
};

/* =========================================================================================
   Validation rules
========================================================================================= */
// validation is performed by backend; local validators removed

/* =========================================================================================
   Component
========================================================================================= */
const ComponentValidation: React.FC = () => {
  const { t: _t } = getTranslation();

  /* ========= Filters (removed from UI) ========= */
  // Filters UI removed per request. Keep default state values internally if needed.

  /* ========= Data (via API) ========= */
  const { data: apiRows, isLoading: _rowsLoading } = useGetInputInvoices();
  const validateMutation = useValidateInvoices();
  const [detailLoading, setDetailLoading] = useState(false);
  const [errPreview, setErrPreview] = useState<RowWithValidation[] | null>(
    null,
  );

  /* ========= Derived ========= */
  const sorted = useMemo(() => {
    const list = Array.isArray(apiRows)
      ? (apiRows as InputTaxInvoiceEntity[])
      : [];
    return [...list].sort(
      (a: InputTaxInvoiceEntity, b: InputTaxInvoiceEntity) => {
        if (a.invoice_date !== b.invoice_date)
          return String(a.invoice_date).localeCompare(String(b.invoice_date));
        return String(a.invoice_number).localeCompare(String(b.invoice_number));
      },
    );
  }, [apiRows]);

  // Filters UI removed: show all sorted rows by default
  const filtered = useMemo(() => sorted, [sorted]);

  const totals = useMemo(() => {
    const dpp = filtered.reduce(
      (a: number, b: InputTaxInvoiceEntity) => a + Number(b.dpp_total || 0),
      0,
    );
    const vat = filtered.reduce(
      (a: number, b: InputTaxInvoiceEntity) => a + Number(b.vat_total || 0),
      0,
    );
    const grand = filtered.reduce(
      (a: number, b: InputTaxInvoiceEntity) => a + Number(b.grand_total || 0),
      0,
    );
    return { count: filtered.length, dpp, vat, grand };
  }, [filtered]);

  // selection removed — no per-row selection in UI

  /* ========= Actions ========= */
  const applyValidation = async (targets: InputTaxInvoiceEntity[]) => {
    if (!targets || targets.length === 0) {
      Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
      return 0;
    }
    try {
      const ids = targets.map(t => t.id);
      const res = await validateMutation.mutateAsync(ids);
      // backend returns per-id validation results; compute invalid count
      type ValidationResult = { validation_status?: string };
      const invalidCount = Array.isArray(res)
        ? (res as ValidationResult[]).filter(
            r => String(r.validation_status).toUpperCase() === 'INVALID',
          ).length
        : 0;
      return invalidCount;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      Swal.fire('Error', msg || 'Validation failed', 'error');
      return 0;
    }
  };

  const previewErrors = async (targets: InputTaxInvoiceEntity[]) => {
    if (!targets || targets.length === 0) {
      Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
      return;
    }
    const ids = targets.map(t => t.id);
    try {
      const resp = await AxiosService.AxiosServiceTaxation.get(
        'tax/input-tax-invoice/errors',
        {
          params: { ids },
        },
      );
      const rows: RowWithValidation[] = (resp.data?.data ||
        []) as RowWithValidation[];
      if (!rows.length)
        return Swal.fire(
          'Info',
          'Tidak ada error pada pilihan saat ini.',
          'info',
        );
      setErrPreview(rows);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      Swal.fire('Error', msg || 'Gagal memuat preview', 'error');
    }
  };

  const downloadErrorsCsv = async () => {
    // use export API with filter validation_only
    try {
      const resp = await exportValidationErrors({ validation_only: true });
      const blob = resp.data as Blob;
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.setAttribute('download', `efaktur_input_validation_errors_all.csv`);
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 300);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      Swal.fire('Error', msg || 'Failed to export CSV', 'error');
    }
  };

  /* ========= Print ========= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    // Filters removed from UI; print summary will show totals only
    summary.push(`Total Records: ${filtered.length}`);

    const thead = `<thead><tr>
      <th style="width:160px">Invoice</th>
      <th style="width:100px">Date</th>
      <th style="width:240px">Supplier</th>
      <th style="width:160px">Supplier NPWP</th>
      <th style="width:110px" class="num">DPP</th>
      <th style="width:100px" class="num">VAT</th>
      <th style="width:130px" class="num">Grand</th>
      <th style="width:110px">Status</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(r => {
        const supName = String(r.supplier_name ?? '').replace(/</g, '&lt;');
        const dpp = Number(r.dpp_total ?? 0);
        const vat = Number(r.vat_total ?? 0);
        const grand = Number(r.grand_total ?? 0);
        return `<tr>
    <td>${r.invoice_number}</td>
    <td>${r.invoice_date}</td>
    <td>${supName}</td>
    <td>${r.supplier_npwp ?? ''}</td>
    <td class="num">${fmt(dpp)}</td>
    <td class="num">${fmt(vat)}</td>
    <td class="num">${fmt(grand)}</td>
    <td>${r.validation_status ?? ''}</td>
      </tr>`;
      })
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="11" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Input Invoice Validation</title>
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
        <h1>Input Invoice Validation</h1>
        <div class="meta"><span>Generated: ${now}</span><span>Total Records: ${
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

  /* ========= Filters UI (konsisten) ========= */
  /* ========= Filters (removed from UI) ========= */
  const Filters = (
    <div className='rounded-lg border border-slate-200 dark:border-slate-700 p-3 bg-white dark:bg-slate-800 shadow-sm'>
      <div className='text-sm text-slate-600 flex flex-wrap gap-6'>
        <div>
          <span className='font-semibold'>Total:</span> {totals.count}
        </div>
        <div>
          <span className='font-semibold'>DPP:</span> Rp {fmt(totals.dpp)}
        </div>
        <div>
          <span className='font-semibold'>VAT:</span> Rp {fmt(totals.vat)}
        </div>
        <div>
          <span className='font-semibold'>Grand:</span> Rp {fmt(totals.grand)}
        </div>
      </div>
    </div>
  );

  /* ========= Top actions ========= */
  const TopActions = (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <IconBtn
        title='Validate All'
        onClick={async () => {
          const invalid = await applyValidation(filtered);
          Swal.fire(
            'Validation Complete',
            invalid
              ? `${invalid} baris INVALID. Lihat kolom Errors.`
              : 'Semua baris VALID.',
            invalid ? 'warning' : 'success',
          );
        }}
      >
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn title='Preview Errors' onClick={() => previewErrors(filtered)}>
        <IconEye className='h-5 w-5 text-blue-600' />
      </IconBtn>
      <IconBtn title='Download Errors CSV' onClick={downloadErrorsCsv}>
        <IconDownload className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Print' onClick={handlePrint}>
        <IconPrinter className='h-5 w-5' />
      </IconBtn>
    </div>
  );

  /* ========= Table (RenderDataTableTaxation) ========= */
  type Row = InputTaxInvoiceEntity & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'invoice_number',
      title: 'Invoice',
      render: (row: Row) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.invoice_number as string}
        </span>
      ),
    },
    {
      accessor: 'invoice_date',
      title: 'Date',
      render: (row: Row) => (
        <span style={{ minWidth: 98, display: 'inline-block' }}>
          {row.invoice_date}
        </span>
      ),
    },
    {
      accessor: 'supplier_name',
      title: 'Supplier',
      render: (row: Row) => {
        const r = row as InputTaxInvoiceEntity;
        return (
          <span style={{ minWidth: 200, display: 'inline-block' }}>
            {String(r.supplier_name ?? '')}
          </span>
        );
      },
    },
    {
      accessor: 'supplier_npwp',
      title: 'Supplier NPWP',
      render: (row: Row) => {
        const r = row as RowWithValidation;
        return (
          <span style={{ minWidth: 160, display: 'inline-block' }}>
            {String(r.supplier_npwp ?? '')}
          </span>
        );
      },
    },
    {
      accessor: 'dpp_total',
      title: 'DPP',
      render: (row: Row) => {
        const r = row as InputTaxInvoiceEntity;
        return (
          <span
            style={{ minWidth: 100, display: 'inline-block' }}
            className='text-right block'
          >
            Rp {fmt(Number(r.dpp_total ?? 0))}
          </span>
        );
      },
    },
    {
      accessor: 'vat_total',
      title: 'VAT',
      render: (row: Row) => {
        const r = row as InputTaxInvoiceEntity;
        return (
          <span
            style={{ minWidth: 90, display: 'inline-block' }}
            className='text-right block'
          >
            Rp {fmt(Number(r.vat_total ?? 0))}
          </span>
        );
      },
    },
    {
      accessor: 'grand_total',
      title: 'Grand',
      render: (row: Row) => {
        const r = row as InputTaxInvoiceEntity;
        return (
          <span
            style={{ minWidth: 120, display: 'inline-block' }}
            className='text-right block font-medium'
          >
            Rp {fmt(Number(r.grand_total ?? 0))}
          </span>
        );
      },
    },
    {
      accessor: 'validation_status',
      title: 'Status',
      render: (row: Row) => {
        const st = row.validation_status as VStatus;
        const cls =
          st === 'VALID'
            ? 'bg-emerald-100 text-emerald-800'
            : st === 'INVALID'
              ? 'bg-rose-100 text-rose-800'
              : 'bg-amber-100 text-amber-800';
        return (
          <span style={{ minWidth: 110, display: 'inline-block' }}>
            <span
              className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
            >
              {st}
            </span>
          </span>
        );
      },
    },
    {
      accessor: 'errors',
      title: 'Errors',
      render: (row: Row) => {
        const r = row as RowWithValidation;
        const errs =
          (r.validation_errors as string[]) ||
          (r.error_summary as string[]) ||
          [];
        return errs.length ? (
          <div
            className='text-[11px] text-rose-700 space-y-0.5'
            style={{ minWidth: 220 }}
          >
            {errs.slice(0, 2).map((e, i) => (
              <div key={i}>• {e}</div>
            ))}
            {errs.length > 2 && <div>+{errs.length - 2} more</div>}
          </div>
        ) : (
          <span className='text-slate-400' style={{ minWidth: 220 }}>
            —
          </span>
        );
      },
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => (
        <div className='flex items-center gap-2'>
          <IconBtn
            title='Preview'
            onClick={async () => {
              try {
                setDetailLoading(true);
                const resp = await AxiosService.AxiosServiceTaxation.get(
                  `tax/input-tax-invoice/${row.id}`,
                );
                const payload = resp?.data?.data || resp?.data || null;
                if (payload) setDetailRecord(payload as InputTaxInvoiceEntity);
                else Swal.fire('Info', 'Detail not available', 'info');
              } catch (e: unknown) {
                const msg = e instanceof Error ? e.message : String(e);
                Swal.fire('Error', msg || 'Gagal memuat detail', 'error');
              } finally {
                setDetailLoading(false);
              }
            }}
            className='!p-1.5'
          >
            <IconEye className='h-4.5 w-4.5 text-blue-600' />
          </IconBtn>
          <IconBtn
            title='Validate'
            onClick={async () => {
              try {
                setDetailLoading(true);
                const invalid = await applyValidation([
                  row as InputTaxInvoiceEntity,
                ]);
                Swal.fire(
                  'Validation Complete',
                  invalid
                    ? `${invalid} baris INVALID. Lihat kolom Errors.`
                    : 'Baris berhasil divalidasi: VALID.',
                  invalid ? 'warning' : 'success',
                );
              } finally {
                setDetailLoading(false);
              }
            }}
            className='!p-1.5'
          >
            <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
          </IconBtn>
        </div>
      ),
    },
  ];

  /* ========= Error preview modal ========= */
  /* errPreview declared above */
  /* ========= Detail modal (per-row) ========= */
  const [detailRecord, setDetailRecord] =
    useState<InputTaxInvoiceEntity | null>(null);
  // typed accessor to avoid casting to `any` in the JSX
  const selected = detailRecord as DetailRecordWithAP | null;

  /* ========= Render ========= */
  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>
          Validate Input Invoices (e-Faktur)
        </h1>
        <p className='text-sm text-slate-600'>
          Validasi data pajak masukan berdasarkan aturan umum (NPWP pemasok,
          konsistensi 11% dari DPP, dan kesesuaian Grand Total). Gunakan tombol
          Validate untuk memproses.
        </p>
      </div>

      {/* Filters */}
      {Filters}

      {/* Top actions */}
      {TopActions}

      {/* Table */}
      <div ref={printRef}>
        <RenderDataTableTaxation<Row>
          title='Input Invoices — Validation'
          data={filtered as Row[]}
          columns={cols}
          isLoading={false}
          toolbarButtons={[
            { key: 'create', show: false },
            { key: 'print', show: false },
          ]}
          sectionOrder={['columns', 'search']}
        />
      </div>

      {/* Error Preview Modal */}
      <Transition appear show={!!errPreview} as={Fragment}>
        <Dialog
          open={!!errPreview}
          onClose={() => setErrPreview(null)}
          as='div'
        >
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Preview Errors</h5>
                  <button
                    onClick={() => setErrPreview(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5'>
                  {errPreview && errPreview.length ? (
                    <div className='space-y-3 text-sm'>
                      {errPreview.map((r: RowWithValidation) => (
                        <div key={r.id} className='rounded border p-3'>
                          <div className='font-medium'>
                            {r.invoice_number} • {r.invoice_date}
                          </div>
                          <div className='text-slate-600 text-[12px]'>
                            Supplier: {r.supplier_name} ({r.supplier_npwp || ''}
                            )
                          </div>
                          <div className='mt-2 text-[12px] text-rose-700'>
                            {Array.isArray(r.validation_errors) &&
                            r.validation_errors.length ? (
                              <ul className='list-disc pl-5'>
                                {r.validation_errors.map(
                                  (e: string, i: number) => (
                                    <li key={i}>{e}</li>
                                  ),
                                )}
                              </ul>
                            ) : (
                              <span className='text-emerald-700'>
                                No errors
                              </span>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className='text-sm text-slate-600'>
                      Tidak ada data error untuk ditampilkan.
                    </div>
                  )}

                  <div className='mt-4 flex justify-end'>
                    <button
                      className='btn btn-primary'
                      onClick={() => setErrPreview(null)}
                    >
                      Close
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>

      {/* Detail Modal (per-row) */}
      <Transition appear show={!!detailRecord} as={Fragment}>
        <Dialog
          open={!!detailRecord}
          onClose={() => setDetailRecord(null)}
          as='div'
        >
          <div className='fixed inset-0 z-[999] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>Record Details</h5>
                  <button
                    onClick={() => setDetailRecord(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5'>
                  {detailRecord ? (
                    <div className='space-y-5 text-sm'>
                      {/* Invoice summary cards */}
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='rounded-lg border bg-white p-4 shadow-sm'>
                          <div className='flex items-start justify-between'>
                            <div>
                              <div className='text-xs text-slate-500'>
                                Invoice Number
                              </div>
                              <div className='font-semibold text-slate-900'>
                                {detailRecord.invoice_number}
                              </div>
                            </div>
                            {detailRecord.validation_status ? (
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  String(
                                    detailRecord.validation_status,
                                  ).toUpperCase() === 'VALID'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : 'bg-amber-100 text-amber-800'
                                }`}
                              >
                                {detailRecord.validation_status}
                              </span>
                            ) : null}
                          </div>
                          <div className='mt-3 grid grid-cols-2 gap-3'>
                            <div>
                              <div className='text-xs text-slate-500'>Date</div>
                              <div>{detailRecord.invoice_date || '-'}</div>
                            </div>
                            <div>
                              <div className='text-xs text-slate-500'>
                                Serial
                              </div>
                              <div>{detailRecord.serial_number || '-'}</div>
                            </div>
                          </div>
                        </div>
                        <div className='rounded-lg border bg-white p-4 shadow-sm'>
                          <div className='text-xs text-slate-500'>Supplier</div>
                          <div className='font-medium text-slate-900'>
                            {detailRecord.supplier_name || '-'}
                          </div>
                          <div className='text-xs text-slate-500'>
                            {detailRecord.supplier_tax_id || ''}
                          </div>
                          <div className='mt-3 text-xs text-slate-500'>
                            Notes
                          </div>
                          <div className='text-slate-700'>
                            {detailRecord.description || '-'}
                          </div>
                        </div>
                      </div>

                      {/* Metric chips */}
                      <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                        <div className='rounded-lg border bg-emerald-50 p-3'>
                          <div className='text-xs text-emerald-700'>DPP</div>
                          <div className='text-lg font-semibold text-emerald-900'>
                            Rp {fmt(Number(detailRecord.dpp_total ?? 0))}
                          </div>
                        </div>
                        <div className='rounded-lg border bg-sky-50 p-3'>
                          <div className='text-xs text-sky-700'>VAT</div>
                          <div className='text-lg font-semibold text-sky-900'>
                            Rp {fmt(Number(detailRecord.vat_total ?? 0))}
                          </div>
                        </div>
                        <div className='rounded-lg border bg-indigo-50 p-3'>
                          <div className='text-xs text-indigo-700'>
                            Grand Total
                          </div>
                          <div className='text-lg font-semibold text-indigo-900'>
                            Rp {fmt(Number(detailRecord.grand_total ?? 0))}
                          </div>
                        </div>
                      </div>

                      {/* Account Payable detail (from AP service) */}
                      {selected?.ap_detail
                        ? (() => {
                            const apResp =
                              selected.ap_detail as unknown as APResponse;
                            const ap = apResp?.data as APData | undefined;
                            if (!ap) return null;
                            const po = ap.purchaseOrder ?? undefined;
                            return (
                              <div className='mt-4 rounded-lg border p-4 bg-white shadow-sm'>
                                <div className='text-sm font-medium mb-2'>
                                  Account Payable (Source) Detail
                                </div>
                                <div className='grid grid-cols-1 gap-3'>
                                  <div className='grid grid-cols-2 gap-4'>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        AP Code
                                      </div>
                                      <div className='font-semibold'>
                                        {ap.code ?? ap.invoice_number ?? '-'}
                                      </div>
                                    </div>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        AP PKID
                                      </div>
                                      <div>{ap.pkid ?? '-'}</div>
                                    </div>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        Invoice Date
                                      </div>
                                      <div>{ap.invoice_date ?? '-'}</div>
                                    </div>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        Due / Received
                                      </div>
                                      <div>
                                        {ap.due_date ?? '-'} /{' '}
                                        {ap.received_date ?? '-'}
                                      </div>
                                    </div>
                                  </div>

                                  <div className='grid grid-cols-2 gap-4 border-t pt-3'>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        Total (AP)
                                      </div>
                                      <div className='font-semibold'>
                                        Rp {fmt(parseNumber(ap.total))}
                                      </div>
                                    </div>
                                    <div>
                                      <div className='text-xs text-slate-500'>
                                        Paid / Remaining
                                      </div>
                                      <div>
                                        Rp{' '}
                                        {fmt(
                                          parseNumber(
                                            ap.paid ?? ap.dp_paid_amount,
                                          ),
                                        )}{' '}
                                        / Rp{' '}
                                        {fmt(
                                          parseNumber(ap.remaining_payments),
                                        )}
                                      </div>
                                    </div>
                                  </div>

                                  {/* DP / payment info */}
                                  <div className='pt-2 border-t'>
                                    <div className='text-xs text-slate-500'>
                                      Down Payment
                                    </div>
                                    <div className='flex gap-6 items-center mt-1'>
                                      <div>
                                        <div className='text-[13px]'>
                                          DP Percent
                                        </div>
                                        <div className='text-sm'>
                                          {String(ap.dp_percent ?? '-')}%
                                        </div>
                                      </div>
                                      <div>
                                        <div className='text-[13px]'>
                                          DP Paid Amount
                                        </div>
                                        <div className='text-sm'>
                                          Rp{' '}
                                          {fmt(parseNumber(ap.dp_paid_amount))}
                                        </div>
                                      </div>
                                      <div>
                                        <div className='text-[13px]'>
                                          DP Stage
                                        </div>
                                        <div className='text-sm'>
                                          {ap.dp_stage ?? '-'}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Purchase Order summary */}
                                  {po ? (
                                    <div className='pt-2 border-t'>
                                      <div className='text-xs text-slate-500'>
                                        Purchase Order
                                      </div>
                                      <div className='mt-2 grid grid-cols-2 gap-4'>
                                        <div>
                                          <div className='text-[13px] font-medium'>
                                            {po.code ?? '-'}
                                          </div>
                                          <div className='text-sm text-slate-600 mt-1'>
                                            {po.supplier?.name ?? '-'}
                                          </div>
                                          <div className='text-xs text-slate-500'>
                                            {po.supplier?.npwp ?? ''}
                                          </div>
                                        </div>
                                        <div>
                                          <div className='text-xs text-slate-500'>
                                            PO Total
                                          </div>
                                          <div className='font-semibold'>
                                            Rp{' '}
                                            {fmt(
                                              parseNumber(po.total_amount ?? 0),
                                            )}
                                          </div>
                                        </div>
                                      </div>

                                      {/* Items table */}
                                      {Array.isArray(po.purchaseOrderDetails) &&
                                      po.purchaseOrderDetails.length ? (
                                        <div className='mt-3 overflow-auto'>
                                          <table className='w-full text-sm'>
                                            <thead>
                                              <tr className='text-left text-xs text-slate-500'>
                                                <th className='pb-2'>Item</th>
                                                <th className='pb-2'>Qty</th>
                                                <th className='pb-2 text-right'>
                                                  Price
                                                </th>
                                                <th className='pb-2 text-right'>
                                                  Total
                                                </th>
                                              </tr>
                                            </thead>
                                            <tbody>
                                              {po.purchaseOrderDetails.map(
                                                (d, i) => (
                                                  <tr
                                                    key={d.pkid ?? i}
                                                    className='border-t'
                                                  >
                                                    <td className='py-2'>
                                                      {d.item?.name ??
                                                        d.description ??
                                                        '-'}
                                                    </td>
                                                    <td className='py-2'>
                                                      {d.quantity ?? '-'}
                                                    </td>
                                                    <td className='py-2 text-right'>
                                                      Rp{' '}
                                                      {fmt(
                                                        parseNumber(
                                                          d.price_per_item,
                                                        ),
                                                      )}
                                                    </td>
                                                    <td className='py-2 text-right'>
                                                      Rp{' '}
                                                      {fmt(
                                                        parseNumber(
                                                          d.total_price,
                                                        ),
                                                      )}
                                                    </td>
                                                  </tr>
                                                ),
                                              )}
                                            </tbody>
                                          </table>
                                        </div>
                                      ) : null}
                                    </div>
                                  ) : null}
                                </div>
                              </div>
                            );
                          })()
                        : null}
                    </div>
                  ) : null}
                  {/* Action buttons moved to bottom */}
                  <div className='mt-4 flex justify-end gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      onClick={() => setDetailRecord(null)}
                      disabled={detailLoading}
                    >
                      Close
                    </button>
                    <button
                      className='btn btn-primary flex items-center gap-2'
                      onClick={async () => {
                        if (!detailRecord) return;
                        try {
                          setDetailLoading(true);
                          const invalid = await applyValidation([detailRecord]);
                          Swal.fire(
                            'Validation Complete',
                            invalid
                              ? `${invalid} baris INVALID. Lihat kolom Errors.`
                              : 'Baris berhasil divalidasi: VALID.',
                            invalid ? 'warning' : 'success',
                          );
                          setDetailRecord(null);
                        } finally {
                          setDetailLoading(false);
                        }
                      }}
                      disabled={detailLoading}
                    >
                      {detailLoading ? (
                        <svg
                          className='h-4 w-4 animate-spin'
                          viewBox='0 0 24 24'
                        >
                          <circle
                            className='opacity-25'
                            cx='12'
                            cy='12'
                            r='10'
                            stroke='currentColor'
                            strokeWidth='4'
                            fill='none'
                          />
                          <path
                            className='opacity-75'
                            fill='currentColor'
                            d='M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z'
                          />
                        </svg>
                      ) : null}
                      Validate Record
                    </button>
                  </div>
                </div>
              </Dialog.Panel>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
};

export default ComponentValidation;
