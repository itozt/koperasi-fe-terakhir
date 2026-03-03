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
import React, { Fragment, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

/* =========================================================================================
   Masters (selaras dengan modul lain)
========================================================================================= */
type TaxpayerLite = { id: string; tax_number: string; company_name: string };
type BranchLite = { id: string; branch_code: string; branch_name: string };

const taxpayers: TaxpayerLite[] = [
  {
    id: 'tp-100',
    tax_number: '01.234.567.8-901.000',
    company_name: 'PT Alpha',
  },
  { id: 'tp-200', tax_number: '02.987.654.3-210.000', company_name: 'PT Beta' },
];

const branches: Record<string, BranchLite[]> = {
  'tp-100': [
    { id: 'b-100-01', branch_code: '001', branch_name: 'Jakarta' },
    { id: 'b-100-02', branch_code: '002', branch_name: 'Surabaya' },
  ],
  'tp-200': [{ id: 'b-200-01', branch_code: '001', branch_name: 'Bandung' }],
};

const tpLabel = (t?: TaxpayerLite) =>
  t ? `${t.tax_number} - ${t.company_name}` : '';
const brLabel = (b?: BranchLite | null) =>
  b ? `${b.branch_code} - ${b.branch_name}` : '—';

/* =========================================================================================
   Types & helpers
========================================================================================= */
type ReceiptStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

type VatReturnReceipt = {
  id: string;
  taxpayer_id: string;
  taxpayer?: TaxpayerLite;
  branch_id?: string | null;
  branch?: BranchLite | null;

  period_yyyy_mm: string; // YYYY-MM
  receipt_number: string; // nomor bukti penerimaan
  total_vat: number; // nilai PPN yang dilaporkan (agregat)
  status: ReceiptStatus;
  review_note?: string | null; // alasan reject/notes

  created_at: string;
  updated_at: string;
};

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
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
   Dummy data realistis (selaras kasus Submission/Validation)
   - nomor mengikuti pola: <KODE-WP>/PPN/<YYYY-MM>/<seq>
   - status campuran PENDING/APPROVED/REJECTED
========================================================================================= */
const mk = (args: {
  id: string;
  tp: 'tp-100' | 'tp-200';
  br?: string | null;
  period: string;
  num: string;
  vat: number;
  status: ReceiptStatus;
  note?: string | null;
  created?: string;
  updated?: string;
}): VatReturnReceipt => {
  const t = taxpayers.find(x => x.id === args.tp);
  const b =
    (args.br
      ? (branches[args.tp]?.find(x => x.id === args.br) ?? null)
      : null) || null;
  const dt = (d?: string) =>
    d ? new Date(d).toISOString() : new Date().toISOString();
  return {
    id: args.id,
    taxpayer_id: args.tp,
    taxpayer: t,
    branch_id: args.br || null,
    branch: b,
    period_yyyy_mm: args.period,
    receipt_number: args.num,
    total_vat: args.vat,
    status: args.status,
    review_note: args.note ?? null,
    created_at: dt(args.created),
    updated_at: dt(args.updated),
  };
};

const seed: VatReturnReceipt[] = [
  // PT Alpha — Januari/Februari
  mk({
    id: 'RCP-ALP-202501-001',
    tp: 'tp-100',
    br: 'b-100-01',
    period: '2025-01',
    num: 'ALP/PPN/2025-01/RCP-001',
    vat: 2_035_000, // contoh agregasi 11% dari DPP total
    status: 'PENDING',
    created: '2025-02-28T10:10:00Z',
    updated: '2025-02-28T10:10:00Z',
  }),
  mk({
    id: 'RCP-ALP-202501-002',
    tp: 'tp-100',
    br: 'b-100-02',
    period: '2025-01',
    num: 'ALP/PPN/2025-01/RCP-002',
    vat: 797_500,
    status: 'APPROVED',
    note: 'Receipt verified by tax officer',
    created: '2025-02-28T11:00:00Z',
    updated: '2025-02-28T11:30:00Z',
  }),
  mk({
    id: 'RCP-ALP-202502-001',
    tp: 'tp-100',
    br: 'b-100-01',
    period: '2025-02',
    num: 'ALP/PPN/2025-02/RCP-001',
    vat: 2_409_000,
    status: 'REJECTED',
    note: 'Mismatch totals vs submission',
    created: '2025-03-31T12:10:00Z',
    updated: '2025-03-31T12:40:00Z',
  }),
  // PT Beta — Januari/Februari
  mk({
    id: 'RCP-BTA-202501-001',
    tp: 'tp-200',
    br: 'b-200-01',
    period: '2025-01',
    num: 'BTA/PPN/2025-01/RCP-001',
    vat: 1_353_000,
    status: 'PENDING',
    created: '2025-02-28T09:20:00Z',
    updated: '2025-02-28T09:20:00Z',
  }),
  mk({
    id: 'RCP-BTA-202502-001',
    tp: 'tp-200',
    br: 'b-200-01',
    period: '2025-02',
    num: 'BTA/PPN/2025-02/RCP-001',
    vat: 715_000,
    status: 'APPROVED',
    note: 'OK for archiving',
    created: '2025-03-31T09:50:00Z',
    updated: '2025-03-31T10:05:00Z',
  }),
  // Periode sebelumnya
  mk({
    id: 'RCP-ALP-202412-001',
    tp: 'tp-100',
    br: 'b-100-02',
    period: '2024-12',
    num: 'ALP/PPN/2024-12/RCP-001',
    vat: 1_078_000,
    status: 'APPROVED',
    note: 'Late receipt accepted',
    created: '2025-01-31T10:10:00Z',
    updated: '2025-01-31T10:20:00Z',
  }),
];

/* =========================================================================================
   Small UI atom
========================================================================================= */
const IconBtn: React.FC<
  React.PropsWithChildren<{
    title: string;
    onClick?: () => void;
    disabled?: boolean;
    className?: string;
  }>
> = ({ children, title, onClick, disabled, className }) => (
  <button
    type='button'
    aria-label={title}
    title={title}
    disabled={disabled}
    onClick={onClick}
    className={`btn btn-outline-secondary btn-sm p-2 rounded-full ${
      className ?? ''
    }`}
  >
    {children}
  </button>
);

/* =========================================================================================
   Component
========================================================================================= */
const ComponentReceipt: React.FC = () => {
  const { t: _t } = getTranslation();

  /* ========= Filters ========= */
  const [tpId, setTpId] = useState<string>('');
  const [branchId, setBranchId] = useState<string>('');
  const [period, setPeriod] = useState<string>(''); // kosong → multi-periode
  const [statusFilter, setStatusFilter] = useState<ReceiptStatus | ''>('');
  const [search, setSearch] = useState<string>('');

  /* ========= Data ========= */
  const [rows, setRows] = useState<VatReturnReceipt[]>(seed);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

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

  /* ========= Derived ========= */
  // Natural sort by period → taxpayer → receipt_number
  const collator = useMemo(
    () => new Intl.Collator('id', { numeric: true, sensitivity: 'base' }),
    [],
  );

  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        if (a.period_yyyy_mm !== b.period_yyyy_mm)
          return collator.compare(a.period_yyyy_mm, b.period_yyyy_mm);
        if (
          (a.taxpayer?.company_name || '') !== (b.taxpayer?.company_name || '')
        )
          return collator.compare(
            a.taxpayer?.company_name || '',
            b.taxpayer?.company_name || '',
          );
        return collator.compare(a.receipt_number, b.receipt_number);
      }),
    [rows, collator],
  );

  const filtered = useMemo(() => {
    const s = search.toLowerCase().trim();
    return sorted.filter(r => {
      if (tpId && r.taxpayer_id !== tpId) return false;
      if (branchId && (r.branch_id || '') !== branchId) return false;
      if (period && r.period_yyyy_mm !== period) return false;
      if (statusFilter && r.status !== statusFilter) return false;

      if (s) {
        const hay = `${r.id} ${r.receipt_number} ${r.period_yyyy_mm} ${
          r.review_note || ''
        } ${r.taxpayer?.company_name || ''} ${
          r.branch ? `${r.branch.branch_code} ${r.branch.branch_name}` : ''
        }`.toLowerCase();
        if (!hay.includes(s)) return false;
      }
      return true;
    });
  }, [sorted, tpId, branchId, period, statusFilter, search]);

  const totals = useMemo(() => {
    const count = filtered.length;
    const sumVat = filtered.reduce((a, b) => a + b.total_vat, 0);
    const by = (st: ReceiptStatus) =>
      filtered.filter(r => r.status === st).length;
    return {
      count,
      vat: sumVat,
      pending: by('PENDING'),
      approved: by('APPROVED'),
      rejected: by('REJECTED'),
    };
  }, [filtered]);

  const selectedRows = useMemo(
    () => filtered.filter(r => selectedIds.has(r.id)),
    [filtered, selectedIds],
  );

  /* ========= Actions ========= */
  const approveRows = async (targets: VatReturnReceipt[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');

    const ids = new Set(targets.map(t => t.id));
    let processed = 0;
    setRows(prev =>
      prev.map(r => {
        if (!ids.has(r.id) || r.status !== 'PENDING') return r;
        processed++;
        return {
          ...r,
          status: 'APPROVED' as const,
          review_note: r.review_note || 'Approved',
          updated_at: new Date().toISOString(),
        };
      }),
    );
    Swal.fire('Approved', `${processed} receipt disetujui.`, 'success');
    clearSelection();
  };

  const rejectRows = async (targets: VatReturnReceipt[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');

    const { value: reason, isConfirmed } = await Swal.fire({
      title: 'Reject Receipt',
      input: 'text',
      inputLabel: 'Alasan (opsional)',
      inputPlaceholder: 'Mis. Dokumen pendukung belum lengkap',
      showCancelButton: true,
      confirmButtonText: 'Reject',
      confirmButtonColor: '#ef4444',
    });
    if (!isConfirmed) return;

    const ids = new Set(targets.map(t => t.id));
    let processed = 0;
    setRows(prev =>
      prev.map(r => {
        if (!ids.has(r.id) || r.status !== 'PENDING') return r;
        processed++;
        return {
          ...r,
          status: 'REJECTED' as const,
          review_note: reason || 'Rejected',
          updated_at: new Date().toISOString(),
        };
      }),
    );
    Swal.fire('Rejected', `${processed} receipt ditolak.`, 'error');
    clearSelection();
  };

  const removeRows = async (targets: VatReturnReceipt[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');

    const { isConfirmed } = await Swal.fire({
      title: 'Delete Receipts',
      text: `Yakin ingin menghapus ${targets.length} baris? Tindakan ini tidak dapat dibatalkan.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Delete',
      confirmButtonColor: '#ef4444',
    });
    if (!isConfirmed) return;

    const ids = new Set(targets.map(t => t.id));
    setRows(prev => prev.filter(r => !ids.has(r.id)));
    clearSelection();
    Swal.fire('Removed', `${targets.length} receipt dihapus.`, 'success');
  };

  /* ========= CSV ========= */
  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');

    const header = [
      'receipt_id',
      'receipt_number',
      'taxpayer',
      'branch',
      'period',
      'total_vat',
      'status',
      'review_note',
      'created_at',
      'updated_at',
    ];
    const rowsCsv = filtered.map(r => [
      r.id,
      r.receipt_number,
      tpLabel(r.taxpayer) || r.taxpayer_id,
      brLabel(r.branch || null),
      r.period_yyyy_mm,
      String(r.total_vat),
      r.status,
      (r.review_note || '').replace(/"/g, '""'),
      r.created_at,
      r.updated_at,
    ]);

    const csv = [
      header.join(','),
      ...rowsCsv.map(cols =>
        cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');

    downloadText(
      `vat_return_receipts_${(period || 'all').replace('-', '')}.csv`,
      csv,
      'text/csv;charset=utf-8;',
    );
  };

  /* ========= Print ========= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date().toLocaleString('id-ID');
    const summary: string[] = [];
    if (tpId)
      summary.push(`Taxpayer: ${tpLabel(taxpayers.find(t => t.id === tpId))}`);
    if (branchId)
      summary.push(
        `Branch: ${brLabel(
          (tpId ? branches[tpId] : []).find(b => b.id === branchId) || null,
        )}`,
      );
    if (period) summary.push(`Period: ${period}`);
    if (statusFilter) summary.push(`Status: ${statusFilter}`);
    if (search) summary.push(`Search: "${escapeHtml(search)}"`);

    const thead = `<thead><tr>
      <th style="width:180px">Receipt No.</th>
      <th style="width:160px">Receipt ID</th>
      <th style="width:220px">Taxpayer</th>
      <th style="width:140px">Branch</th>
      <th style="width:86px">Period</th>
      <th style="width:120px" class="num">Total VAT</th>
      <th style="width:120px">Status</th>
      <th style="width:240px">Review Note</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
          <td>${escapeHtml(r.receipt_number)}</td>
          <td>${escapeHtml(r.id)}</td>
          <td>${escapeHtml(tpLabel(r.taxpayer) || r.taxpayer_id)}</td>
          <td>${escapeHtml(brLabel(r.branch || null))}</td>
          <td>${r.period_yyyy_mm}</td>
          <td class="num">Rp ${fmt(r.total_vat)}</td>
          <td>${r.status}</td>
          <td>${escapeHtml(r.review_note || '—')}</td>
        </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>VAT Return Receipt</title>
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
        <h1>VAT Return Receipt</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total: ${totals.count}</span>
          <span>Total VAT: Rp ${fmt(totals.vat)}</span>
          <span>Pending: ${totals.pending}</span>
          <span>Approved: ${totals.approved}</span>
          <span>Rejected: ${totals.rejected}</span>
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

  /* ========= Filters panel (seragam) ========= */
  const Filters = (
    <div className='space-y-4 rounded-lg border border-slate-200 dark:border-slate-700 p-4 bg-white dark:bg-slate-800 shadow-sm'>
      <h3 className='text-lg font-semibold'>Filters</h3>
      <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4'>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Taxpayer</label>
          <DropdownApiSearch<TaxpayerLite>
            label=''
            value={tpId}
            dropdownMenuWidth={600}
            onChange={item => {
              const v = typeof item === 'string' ? item : (item?.id ?? '');
              setTpId(v);
              setBranchId('');
            }}
            placeholder='Choose taxpayer...'
            useApiHook={() => ({
              data: taxpayers,
              isLoading: false,
              error: undefined,
            })}
            getOptions={d => (Array.isArray(d) ? d : [])}
            getLabel={it => `${it.tax_number} - ${it.company_name}`}
            getValue={it => it.id}
            searchFilter={(it, s) =>
              it.tax_number.toLowerCase().includes(s.toLowerCase()) ||
              it.company_name.toLowerCase().includes(s.toLowerCase())
            }
          />
        </div>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Branch</label>
          <DropdownApiSearch<BranchLite>
            label=''
            value={branchId}
            dropdownMenuWidth={520}
            onChange={item =>
              setBranchId(typeof item === 'string' ? item : (item?.id ?? ''))
            }
            placeholder={tpId ? 'Choose branch...' : 'Select taxpayer first'}
            useApiHook={() => ({
              data: tpId ? branches[tpId] || [] : [],
              isLoading: false,
              error: undefined,
            })}
            getOptions={d => (Array.isArray(d) ? d : [])}
            getLabel={it => `${it.branch_code} - ${it.branch_name}`}
            getValue={it => it.id}
            disabled={!tpId}
            searchFilter={(it, s) =>
              it.branch_code.toLowerCase().includes(s.toLowerCase()) ||
              it.branch_name.toLowerCase().includes(s.toLowerCase())
            }
          />
        </div>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Tax Period (YYYY-MM)</label>
          <input
            className='form-input w-full'
            type='month'
            value={period}
            onChange={e => setPeriod(e.target.value)}
          />
        </div>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Status</label>
          <select
            className='form-select w-full'
            value={statusFilter}
            onChange={e =>
              setStatusFilter((e.target.value as ReceiptStatus) || '')
            }
          >
            <option value=''>All</option>
            {(['PENDING', 'APPROVED', 'REJECTED'] as ReceiptStatus[]).map(s => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4'>
        <div className='min-w-0'>
          <label className='text-xs block mb-1'>Search</label>
          <input
            className='form-input w-full'
            type='text'
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder='Receipt No / ID / Period / Note / Taxpayer / Branch'
          />
        </div>
        <div className='text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-2'>
          <span>
            <span className='font-semibold'>Total:</span> {totals.count}
          </span>
          <span>
            <span className='font-semibold'>Total VAT:</span> Rp{' '}
            {fmt(totals.vat)}
          </span>
          <span>
            <span className='font-semibold'>Pending:</span> {totals.pending}
          </span>
          <span>
            <span className='font-semibold'>Approved:</span> {totals.approved}
          </span>
          <span>
            <span className='font-semibold'>Rejected:</span> {totals.rejected}
          </span>
        </div>
        <div className='flex items-end gap-2 md:justify-end'>
          <button
            className='btn btn-outline-secondary whitespace-nowrap'
            onClick={() => {
              setTpId('');
              setBranchId('');
              setPeriod('');
              setStatusFilter('');
              setSearch('');
            }}
          >
            Reset Filters
          </button>
        </div>
      </div>
    </div>
  );

  /* ========= Top actions (seragam) ========= */
  const TopActions = (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <IconBtn
        title='Approve Selected'
        onClick={() => approveRows(selectedRows)}
        disabled={!selectedRows.length}
      >
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn
        title='Approve All (Filtered)'
        onClick={() => approveRows(filtered)}
        disabled={!filtered.length}
      >
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn
        title='Reject Selected'
        onClick={() => rejectRows(selectedRows)}
        disabled={!selectedRows.length}
      >
        <IconTrashLines className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Download CSV' onClick={downloadCSV}>
        <IconDownload className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn
        title='Remove Selected'
        onClick={() => removeRows(selectedRows)}
        disabled={!selectedRows.length}
      >
        <IconTrashLines className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Print' onClick={handlePrint}>
        <IconPrinter className='h-5 w-5' />
      </IconBtn>
    </div>
  );

  /* ========= Table ========= */
  type Row = VatReturnReceipt & { [k: string]: unknown };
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
      accessor: 'receipt_number',
      title: 'Receipt No.',
      render: (row: Row) => (
        <span
          className='underline decoration-dotted'
          style={{ minWidth: 180, display: 'inline-block' }}
        >
          {row.receipt_number as string}
        </span>
      ),
    },
    {
      accessor: 'id',
      title: 'Receipt ID',
      render: (row: Row) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.id as string}
        </span>
      ),
    },
    {
      accessor: 'taxpayer',
      title: 'Taxpayer',
      render: (row: Row) => (
        <span style={{ minWidth: 220, display: 'inline-block' }}>
          {tpLabel(row.taxpayer as TaxpayerLite) || (row.taxpayer_id as string)}
        </span>
      ),
    },
    {
      accessor: 'branch',
      title: 'Branch',
      render: (row: Row) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {brLabel((row.branch as BranchLite) || null)}
        </span>
      ),
    },
    {
      accessor: 'period_yyyy_mm',
      title: 'Period',
      render: (row: Row) => (
        <span style={{ minWidth: 86, display: 'inline-block' }}>
          {row.period_yyyy_mm}
        </span>
      ),
    },
    {
      accessor: 'total_vat',
      title: 'Total VAT',
      render: (row: Row) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className='text-right block font-medium'
        >
          Rp {fmt(row.total_vat as number)}
        </span>
      ),
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: Row) => {
        const st = row.status as ReceiptStatus;
        const cls =
          st === 'APPROVED'
            ? 'bg-emerald-100 text-emerald-800'
            : st === 'REJECTED'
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
      accessor: 'review_note',
      title: 'Review Note',
      render: (row: Row) => (
        <span
          style={{ minWidth: 240, display: 'inline-block' }}
          className='text-slate-700'
          title={(row.review_note as string) || ''}
        >
          {(row.review_note as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'meta',
      title: 'Meta',
      render: (row: Row) => (
        <div className='text-[11px] text-slate-500' style={{ minWidth: 220 }}>
          <div>
            Created:{' '}
            {(row.created_at as string).replace('T', ' ').replace('Z', '')}
          </div>
          <div>
            Updated:{' '}
            {(row.updated_at as string).replace('T', ' ').replace('Z', '')}
          </div>
        </div>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => {
        const r = row as VatReturnReceipt;
        return (
          <div className='flex items-center gap-1'>
            <IconBtn
              title='Preview'
              onClick={() => setPreview([{ row: r }])}
              className='!p-1.5'
            >
              <IconEye className='h-4.5 w-4.5 text-blue-600' />
            </IconBtn>
            <IconBtn
              title='Approve'
              onClick={() => approveRows([r])}
              className='!p-1.5'
              disabled={r.status !== 'PENDING'}
            >
              <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
            </IconBtn>
            <IconBtn
              title='Reject'
              onClick={() => rejectRows([r])}
              className='!p-1.5'
              disabled={r.status !== 'PENDING'}
            >
              <IconTrashLines className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
          </div>
        );
      },
    },
  ];

  /* ========= Preview modal ========= */
  const [preview, setPreview] = useState<{ row: VatReturnReceipt }[] | null>(
    null,
  );
  const PreviewModal = (
    <Transition appear show={!!preview} as={Fragment}>
      <Dialog open={!!preview} onClose={() => setPreview(null)} as='div'>
        <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Receipt Preview</h5>
                <button
                  onClick={() => setPreview(null)}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-3 text-sm'>
                {preview?.map(({ row }) => (
                  <div key={row.id} className='rounded border p-3'>
                    <div className='font-medium'>
                      {row.receipt_number} • {row.period_yyyy_mm}
                    </div>
                    <div className='text-[12px] text-slate-600'>
                      {tpLabel(row.taxpayer)} • {brLabel(row.branch || null)}
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-3 gap-3 mt-2'>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Amounts</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>Total VAT: Rp {fmt(row.total_vat)}</div>
                          <div>Period: {row.period_yyyy_mm}</div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Status</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>{row.status}</div>
                          <div>Review: {row.review_note || '—'}</div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Meta</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>Receipt ID: {row.id}</div>
                          <div>Taxpayer ID: {row.taxpayer_id}</div>
                          <div>Branch ID: {row.branch_id || '—'}</div>
                          <div>Created: {row.created_at}</div>
                          <div>Updated: {row.updated_at}</div>
                        </div>
                      </div>
                    </div>

                    <div className='mt-2'>
                      {row.status === 'APPROVED' ? (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800'>
                          APPROVED
                        </span>
                      ) : row.status === 'REJECTED' ? (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-rose-100 text-rose-800'>
                          REJECTED
                        </span>
                      ) : (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800'>
                          PENDING
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
              <div className='px-5 pb-5 flex justify-end'>
                <button
                  className='btn btn-primary'
                  onClick={() => setPreview(null)}
                >
                  Close
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );

  /* ========= Render ========= */
  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>VAT Return Receipt</h1>
        <p className='text-sm text-slate-600'>
          Lihat & kelola bukti penerimaan pelaporan PPN per WP/cabang & periode.
          Gunakan tombol Approve/Reject untuk memproses.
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
        <RenderDataTableTaxation<Row>
          title='VAT Return — Receipt'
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

      {/* Preview Modal */}
      {PreviewModal}
    </div>
  );
};

export default ComponentReceipt;
