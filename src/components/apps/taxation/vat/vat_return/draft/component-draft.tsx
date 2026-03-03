'use client';

import { Dialog, Transition } from '@headlessui/react';
import {
  Check as IconChecks,
  Download as IconDownload,
  Eye as IconEye,
  Plus as IconPlus,
  Printer as IconPrinter,
  Trash2 as IconTrashLines,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';
// (icons imported from lucide-react above)

// =========================================================================================
// Masters (konsisten dengan modul lain)
// =========================================================================================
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

// =========================================================================================
// Types & helpers
// =========================================================================================
type DraftStatus = 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';

type VatReturnDraft = {
  id: string;
  taxpayer_id: string;
  taxpayer?: TaxpayerLite;
  branch_id?: string | null;
  branch?: BranchLite | null;
  period_yyyy_mm: string; // YYYY-MM
  total_taxable: number; // DPP
  total_vat: number; // 11% dari DPP
  description?: string;
  status: DraftStatus;
  created_at: string;
  updated_at: string;
};

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const pct11 = (dpp: number) => Math.round(dpp * 0.11);
const id6 = () => Math.random().toString(36).slice(2, 8).toUpperCase();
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

// =========================================================================================
// Dummy data realistis
// =========================================================================================
const mk = (args: {
  id: string;
  tp: 'tp-100' | 'tp-200';
  br?: string | null;
  period: string; // YYYY-MM
  dpp: number;
  notes?: string;
  status: DraftStatus;
  created?: string;
  updated?: string;
}): VatReturnDraft => {
  const brObj =
    (args.br
      ? (branches[args.tp]?.find(b => b.id === args.br) ?? null)
      : null) || null;
  const vat = pct11(args.dpp);
  const dt = (d: string) =>
    d ? new Date(d).toISOString() : new Date().toISOString();
  return {
    id: args.id,
    taxpayer_id: args.tp,
    taxpayer: taxpayers.find(t => t.id === args.tp),
    branch_id: args.br || null,
    branch: brObj,
    period_yyyy_mm: args.period,
    total_taxable: args.dpp,
    total_vat: vat,
    description: args.notes || '',
    status: args.status,
    created_at: dt(args.created || ''),
    updated_at: dt(args.updated || ''),
  };
};

const seed: VatReturnDraft[] = [
  // PT Alpha
  mk({
    id: 'VRD-ALP-202501-01',
    tp: 'tp-100',
    br: 'b-100-01',
    period: '2025-01',
    dpp: 18_500_000,
    notes: 'Konsolidasi pusat (Jakarta) — Januari',
    status: 'DRAFT',
  }),
  mk({
    id: 'VRD-ALP-202501-02',
    tp: 'tp-100',
    br: 'b-100-02',
    period: '2025-01',
    dpp: 7_250_000,
    notes: 'Cabang Surabaya — Januari',
    status: 'SUBMITTED',
  }),
  mk({
    id: 'VRD-ALP-202502-01',
    tp: 'tp-100',
    br: 'b-100-01',
    period: '2025-02',
    dpp: 21_900_000,
    notes: 'Konsolidasi pusat (Jakarta) — Februari',
    status: 'APPROVED',
  }),
  // PT Beta
  mk({
    id: 'VRD-BTA-202501-01',
    tp: 'tp-200',
    br: 'b-200-01',
    period: '2025-01',
    dpp: 12_300_000,
    notes: 'Bandung — Januari',
    status: 'APPROVED',
  }),
  mk({
    id: 'VRD-BTA-202502-01',
    tp: 'tp-200',
    br: 'b-200-01',
    period: '2025-02',
    dpp: 6_500_000,
    notes: 'Bandung — Februari (perbaikan dokumen)',
    status: 'REJECTED',
  }),
  // Periode sebelumnya
  mk({
    id: 'VRD-ALP-202412-01',
    tp: 'tp-100',
    br: 'b-100-02',
    period: '2024-12',
    dpp: 9_800_000,
    notes: 'Surabaya — Desember',
    status: 'APPROVED',
  }),
];

// =========================================================================================
// Small UI atom
// =========================================================================================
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

// =========================================================================================
// Component
// =========================================================================================
const ComponentDraft: React.FC = () => {
  const { t: _t } = getTranslation();

  // ===== Filters =====
  const [tpId, setTpId] = useState<string>('');
  const [branchId, setBranchId] = useState<string>('');
  const [period, setPeriod] = useState<string>(''); // kosong → tampil multi-periode (seperti halaman lain)
  const [statusFilter, setStatusFilter] = useState<DraftStatus | ''>('');
  const [search, setSearch] = useState<string>('');

  // ===== Data =====
  const [rows, setRows] = useState<VatReturnDraft[]>(seed);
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

  // ===== Derived =====
  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        if (a.period_yyyy_mm !== b.period_yyyy_mm)
          return a.period_yyyy_mm.localeCompare(b.period_yyyy_mm);
        // fallback by taxpayer then id
        if (
          (a.taxpayer?.company_name || '') !== (b.taxpayer?.company_name || '')
        )
          return (a.taxpayer?.company_name || '').localeCompare(
            b.taxpayer?.company_name || '',
          );
        return a.id.localeCompare(b.id);
      }),
    [rows],
  );

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (tpId && r.taxpayer_id !== tpId) return false;
      if (branchId && (r.branch_id || '') !== branchId) return false;
      if (period && r.period_yyyy_mm !== period) return false;
      if (statusFilter && r.status !== statusFilter) return false;
      if (search) {
        const s = search.toLowerCase();
        const hit =
          r.period_yyyy_mm.toLowerCase().includes(s) ||
          (r.description || '').toLowerCase().includes(s) ||
          (r.taxpayer?.company_name || '').toLowerCase().includes(s) ||
          (r.branch
            ? `${r.branch.branch_code} ${r.branch.branch_name}`.toLowerCase()
            : ''
          ).includes(s) ||
          r.id.toLowerCase().includes(s);
        if (!hit) return false;
      }
      return true;
    });
  }, [sorted, tpId, branchId, period, statusFilter, search]);

  const totals = useMemo(() => {
    const taxable = filtered.reduce((a, b) => a + b.total_taxable, 0);
    const vat = filtered.reduce((a, b) => a + b.total_vat, 0);
    const count = filtered.length;
    const by = (st: DraftStatus) =>
      filtered.filter(r => r.status === st).length;
    return {
      count,
      taxable,
      vat,
      draft: by('DRAFT'),
      submitted: by('SUBMITTED'),
      approved: by('APPROVED'),
      rejected: by('REJECTED'),
    };
  }, [filtered]);

  const selectedRows = useMemo(
    () => filtered.filter(r => selectedIds.has(r.id)),
    [filtered, selectedIds],
  );

  // =====================================================================================
  // Print
  // =====================================================================================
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
      <th style="width:140px">Draft ID</th>
      <th style="width:220px">Taxpayer</th>
      <th style="width:140px">Branch</th>
      <th style="width:86px">Period</th>
      <th style="width:120px" class="num">Taxable (DPP)</th>
      <th style="width:100px" class="num">VAT (11%)</th>
      <th style="width:100px">Status</th>
      <th style="width:220px">Notes</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
        <td>${escapeHtml(r.id)}</td>
        <td>${escapeHtml(tpLabel(r.taxpayer) || r.taxpayer_id)}</td>
        <td>${escapeHtml(brLabel(r.branch || null))}</td>
        <td>${r.period_yyyy_mm}</td>
        <td class="num">${fmt(r.total_taxable)}</td>
        <td class="num">${fmt(r.total_vat)}</td>
        <td>${r.status}</td>
        <td>${escapeHtml(r.description || '')}</td>
      </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="8" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>VAT Return Drafts</title>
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
        <h1>VAT Return Drafts</h1>
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total: ${totals.count}</span>
          <span>Taxable (DPP): Rp ${fmt(totals.taxable)}</span>
          <span>VAT: Rp ${fmt(totals.vat)}</span>
          <span>Draft: ${totals.draft}</span>
          <span>Submitted: ${totals.submitted}</span>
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

  // =====================================================================================
  // CSV
  // =====================================================================================
  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');

    const header = [
      'draft_id',
      'taxpayer',
      'branch',
      'period',
      'total_taxable',
      'total_vat',
      'status',
      'notes',
      'created_at',
      'updated_at',
    ];

    const rowsCsv = filtered.map(r => [
      r.id,
      tpLabel(r.taxpayer) || r.taxpayer_id,
      brLabel(r.branch || null),
      r.period_yyyy_mm,
      String(r.total_taxable),
      String(r.total_vat),
      r.status,
      (r.description || '').replace(/"/g, '""'),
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
      `vat_return_drafts_${(period || 'all').replace('-', '')}.csv`,
      csv,
      'text/csv;charset=utf-8;',
    );
  };

  // =====================================================================================
  // CRUD via Modal
  // =====================================================================================
  type FormState = {
    id?: string;
    taxpayer_id: string;
    branch_id: string;
    period_yyyy_mm: string;
    total_taxable: string;
    total_vat: string;
    autoVat: boolean;
    description: string;
  };

  const [form, setForm] = useState<FormState>({
    id: undefined,
    taxpayer_id: '',
    branch_id: '',
    period_yyyy_mm: '',
    total_taxable: '',
    total_vat: '',
    autoVat: true,
    description: '',
  });

  const [showModal, setShowModal] = useState(false);

  const openCreate = () => {
    setForm({
      id: undefined,
      taxpayer_id: tpId || '',
      branch_id: branchId || '',
      period_yyyy_mm: period || '',
      total_taxable: '',
      total_vat: '',
      autoVat: true,
      description: '',
    });
    setShowModal(true);
  };

  const openEdit = (row: VatReturnDraft) => {
    setForm({
      id: row.id,
      taxpayer_id: row.taxpayer_id,
      branch_id: row.branch_id || '',
      period_yyyy_mm: row.period_yyyy_mm,
      total_taxable: String(row.total_taxable),
      total_vat: String(row.total_vat),
      autoVat: false,
      description: row.description || '',
    });
    setShowModal(true);
  };

  const validateForm = (f: FormState) => {
    const errs: string[] = [];
    if (!f.taxpayer_id) errs.push('Taxpayer wajib dipilih.');
    if (!f.period_yyyy_mm) errs.push('Periode (YYYY-MM) wajib dipilih.');
    const dpp = Number(f.total_taxable || 0);
    const vat = Number(f.total_vat || 0);
    if (!(dpp > 0)) errs.push('Total Taxable (DPP) harus > 0.');
    if (!(vat >= 0)) errs.push('Total VAT tidak valid.');
    if (f.autoVat) {
      const should = pct11(dpp);
      if (vat !== should)
        errs.push(`VAT (otomatis) harus 11% dari DPP → ${fmt(should)}.`);
    }
    return errs;
  };

  const saveForm = () => {
    const errs = validateForm(form);
    if (errs.length) {
      Swal.fire('Invalid', errs.join('\n'), 'error');
      return;
    }
    const dpp = Number(form.total_taxable || 0);
    const vat = Number(form.total_vat || 0);

    if (!form.id) {
      const newRow: VatReturnDraft = {
        id: `VRD-${id6()}`,
        taxpayer_id: form.taxpayer_id,
        taxpayer: taxpayers.find(t => t.id === form.taxpayer_id),
        branch_id: form.branch_id || null,
        branch:
          (form.branch_id
            ? branches[form.taxpayer_id]?.find(b => b.id === form.branch_id)
            : null) || null,
        period_yyyy_mm: form.period_yyyy_mm,
        total_taxable: dpp,
        total_vat: vat,
        description: form.description.trim() || '',
        status: 'DRAFT',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };
      setRows(prev => [newRow, ...prev]);
      Swal.fire('Created', 'Draft baru ditambahkan.', 'success');
    } else {
      setRows(prev =>
        prev.map(r =>
          r.id === form.id
            ? {
                ...r,
                taxpayer_id: form.taxpayer_id,
                taxpayer: taxpayers.find(t => t.id === form.taxpayer_id),
                branch_id: form.branch_id || null,
                branch:
                  (form.branch_id
                    ? branches[form.taxpayer_id]?.find(
                        b => b.id === form.branch_id,
                      )
                    : null) || null,
                period_yyyy_mm: form.period_yyyy_mm,
                total_taxable: dpp,
                total_vat: vat,
                description: form.description.trim() || '',
                // Kalau edit, status kita anggap tetap (kecuali kebijakan lain)
                updated_at: new Date().toISOString(),
              }
            : r,
        ),
      );
      Swal.fire('Saved', 'Draft berhasil disimpan.', 'success');
    }
    setShowModal(false);
  };

  // =====================================================================================
  // Actions (batch & per-row)
  // =====================================================================================
  const updateStatus = (
    targets: VatReturnDraft[],
    to: DraftStatus,
    label: string,
  ) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    setRows(prev =>
      prev.map(r => {
        if (!targets.find(t => t.id === r.id)) return r;
        // aturan sederhana: APPROVED/REJECTED hanya dari SUBMITTED; SUBMITTED hanya dari DRAFT
        if (to === 'SUBMITTED' && r.status !== 'DRAFT') return r;
        if (
          (to === 'APPROVED' || to === 'REJECTED') &&
          r.status !== 'SUBMITTED'
        )
          return r;
        return { ...r, status: to, updated_at: new Date().toISOString() };
      }),
    );
    Swal.fire(label, `${targets.length} baris diproses.`, 'success');
    clearSelection();
  };

  const removeRows = (targets: VatReturnDraft[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    setRows(prev => prev.filter(r => !targets.find(t => t.id === r.id)));
    clearSelection();
    Swal.fire('Removed', `${targets.length} draft dihapus.`, 'success');
  };

  // =====================================================================================
  // Filters panel (seragam)
  // =====================================================================================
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
              setStatusFilter((e.target.value as DraftStatus) || '')
            }
          >
            <option value=''>All</option>
            {(
              ['DRAFT', 'SUBMITTED', 'APPROVED', 'REJECTED'] as DraftStatus[]
            ).map(s => (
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
            placeholder='Period / Notes / Taxpayer / Branch / ID'
          />
        </div>
        <div className='text-xs text-slate-600 flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-1 xl:col-span-2'>
          <span>
            <span className='font-semibold'>Total:</span> {totals.count}
          </span>
          <span>
            <span className='font-semibold'>Taxable:</span> Rp{' '}
            {fmt(totals.taxable)}
          </span>
          <span>
            <span className='font-semibold'>VAT:</span> Rp {fmt(totals.vat)}
          </span>
          <span>
            <span className='font-semibold'>Draft:</span> {totals.draft}
          </span>
          <span>
            <span className='font-semibold'>Submitted:</span> {totals.submitted}
          </span>
          <span>
            <span className='font-semibold'>Approved:</span> {totals.approved}
          </span>
          <span>
            <span className='font-semibold'>Rejected:</span> {totals.rejected}
          </span>
        </div>
        <div className='flex items-end gap-2 md:justify-end md:col-span-1 xl:col-span-1'>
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

  // =====================================================================================
  // Top actions (selaras)
  // =====================================================================================
  const TopActions = (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <button
        className='btn btn-primary btn-sm flex items-center gap-2'
        onClick={openCreate}
      >
        <IconPlus className='h-5 w-5' /> Add Draft
      </button>
      <IconBtn
        title='Submit Selected'
        onClick={() => updateStatus(selectedRows, 'SUBMITTED', 'Submitted')}
      >
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn
        title='Approve Selected'
        onClick={() => updateStatus(selectedRows, 'APPROVED', 'Approved')}
      >
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn
        title='Reject Selected'
        onClick={() => updateStatus(selectedRows, 'REJECTED', 'Rejected')}
      >
        <IconChecks className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Download CSV' onClick={downloadCSV}>
        <IconDownload className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Remove Selected' onClick={() => removeRows(selectedRows)}>
        <IconTrashLines className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Print' onClick={handlePrint}>
        <IconPrinter className='h-5 w-5' />
      </IconBtn>
    </div>
  );

  // =====================================================================================
  // Table (RenderDataTableTaxation)
  // =====================================================================================
  type Row = VatReturnDraft & { [k: string]: unknown };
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
      accessor: 'id',
      title: 'Draft ID',
      render: (row: Row) => (
        <button
          type='button'
          className='underline decoration-dotted text-left'
          onClick={() => openEdit(row as VatReturnDraft)}
        >
          <span style={{ minWidth: 140, display: 'inline-block' }}>
            {row.id as string}
          </span>
        </button>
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
      accessor: 'total_taxable',
      title: 'Taxable (DPP)',
      render: (row: Row) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.total_taxable as number)}
        </span>
      ),
    },
    {
      accessor: 'total_vat',
      title: 'VAT (11%)',
      render: (row: Row) => (
        <span
          style={{ minWidth: 100, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.total_vat as number)}
        </span>
      ),
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: Row) => {
        const st = row.status as DraftStatus;
        const cls =
          st === 'APPROVED'
            ? 'bg-emerald-100 text-emerald-800'
            : st === 'REJECTED'
              ? 'bg-rose-100 text-rose-800'
              : st === 'SUBMITTED'
                ? 'bg-blue-100 text-blue-800'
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
      accessor: 'description',
      title: 'Notes',
      render: (row: Row) => (
        <span
          style={{ minWidth: 220, display: 'inline-block' }}
          className='text-slate-700'
        >
          {(row.description as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => {
        const r = row as VatReturnDraft;
        return (
          <div className='flex items-center gap-1'>
            <IconBtn
              title='View / Edit'
              onClick={() => openEdit(r)}
              className='!p-1.5'
            >
              <IconEye className='h-4.5 w-4.5 text-blue-600' />
            </IconBtn>
            <IconBtn
              title='Submit'
              onClick={() => updateStatus([r], 'SUBMITTED', 'Submitted')}
              className='!p-1.5'
              disabled={r.status !== 'DRAFT'}
            >
              <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
            </IconBtn>
            <IconBtn
              title='Approve'
              onClick={() => updateStatus([r], 'APPROVED', 'Approved')}
              className='!p-1.5'
              disabled={r.status !== 'SUBMITTED'}
            >
              <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
            </IconBtn>
            <IconBtn
              title='Reject'
              onClick={() => updateStatus([r], 'REJECTED', 'Rejected')}
              className='!p-1.5'
              disabled={r.status !== 'SUBMITTED'}
            >
              <IconChecks className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
            <IconBtn
              title='Remove'
              onClick={() => removeRows([r])}
              className='!p-1.5'
            >
              <IconTrashLines className='h-4.5 w-4.5 text-rose-600' />
            </IconBtn>
          </div>
        );
      },
    },
  ];

  // =====================================================================================
  // Modal
  // =====================================================================================
  const Modal = (
    <Transition appear show={showModal} as={Fragment}>
      <Dialog open={showModal} onClose={() => setShowModal(false)} as='div'>
        <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {form.id ? 'Edit Draft' : 'Create Draft'}
                </h5>
                <button
                  onClick={() => setShowModal(false)}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-4 text-sm'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div className='min-w-0'>
                    <label className='text-xs block mb-1'>Taxpayer</label>
                    <DropdownApiSearch<TaxpayerLite>
                      label=''
                      value={form.taxpayer_id}
                      dropdownMenuWidth={600}
                      onChange={item => {
                        const v =
                          typeof item === 'string' ? item : (item?.id ?? '');
                        setForm(s => ({ ...s, taxpayer_id: v, branch_id: '' }));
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
                      value={form.branch_id}
                      dropdownMenuWidth={520}
                      onChange={item =>
                        setForm(s => ({
                          ...s,
                          branch_id:
                            typeof item === 'string' ? item : (item?.id ?? ''),
                        }))
                      }
                      placeholder={
                        form.taxpayer_id
                          ? 'Choose branch...'
                          : 'Select taxpayer first'
                      }
                      useApiHook={() => ({
                        data: form.taxpayer_id
                          ? branches[form.taxpayer_id] || []
                          : [],
                        isLoading: false,
                        error: undefined,
                      })}
                      getOptions={d => (Array.isArray(d) ? d : [])}
                      getLabel={it => `${it.branch_code} - ${it.branch_name}`}
                      getValue={it => it.id}
                      disabled={!form.taxpayer_id}
                      searchFilter={(it, s) =>
                        it.branch_code
                          .toLowerCase()
                          .includes(s.toLowerCase()) ||
                        it.branch_name.toLowerCase().includes(s.toLowerCase())
                      }
                    />
                  </div>
                  <div>
                    <label className='text-xs block mb-1'>
                      Tax Period (YYYY-MM)
                    </label>
                    <input
                      className='form-input w-full'
                      type='month'
                      value={form.period_yyyy_mm}
                      onChange={e =>
                        setForm(s => ({ ...s, period_yyyy_mm: e.target.value }))
                      }
                    />
                  </div>
                  <div />
                  <div>
                    <label className='text-xs block mb-1'>
                      Total Taxable (DPP)
                    </label>
                    <input
                      className='form-input w-full'
                      type='number'
                      min={0}
                      value={form.total_taxable}
                      onChange={e => {
                        const dpp = e.target.value;
                        if (form.autoVat) {
                          const v = String(pct11(Number(dpp || 0)));
                          setForm(s => ({
                            ...s,
                            total_taxable: dpp,
                            total_vat: v,
                          }));
                        } else setForm(s => ({ ...s, total_taxable: dpp }));
                      }}
                    />
                  </div>
                  <div>
                    <label className='text-xs block mb-1'>Total VAT</label>
                    <input
                      className='form-input w-full'
                      type='number'
                      min={0}
                      value={form.total_vat}
                      onChange={e => {
                        const vat = e.target.value;
                        setForm(s => ({ ...s, total_vat: vat }));
                      }}
                    />
                    <label className='inline-flex items-center gap-2 text-[11px] mt-1'>
                      <input
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.autoVat}
                        onChange={e => {
                          const auto = e.target.checked;
                          if (auto) {
                            const d = Number(form.total_taxable || 0);
                            const v = pct11(d);
                            setForm(s => ({
                              ...s,
                              autoVat: true,
                              total_vat: String(v),
                            }));
                          } else {
                            setForm(s => ({ ...s, autoVat: false }));
                          }
                        }}
                      />
                      Hitung otomatis 11%
                    </label>
                  </div>
                </div>

                <div>
                  <label className='text-xs block mb-1'>Notes</label>
                  <input
                    className='form-input w-full'
                    value={form.description}
                    onChange={e =>
                      setForm(s => ({ ...s, description: e.target.value }))
                    }
                    placeholder='Keterangan (opsional)'
                  />
                </div>

                <div className='flex justify-end gap-2'>
                  <button
                    className='btn btn-outline-secondary'
                    onClick={() => setShowModal(false)}
                  >
                    Cancel
                  </button>
                  <button className='btn btn-primary' onClick={saveForm}>
                    {form.id ? 'Save' : 'Create'}
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );

  // =====================================================================================
  // Render
  // =====================================================================================
  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>VAT Return Drafts</h1>
        <p className='text-sm text-slate-600'>
          Kelola & proses draft SPT PPN per WP/cabang & periode. Gunakan tombol
          Add untuk membuat draft, Submit untuk kirim, lalu Approve/Reject
          sesuai alur kontrol.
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
          title='VAT Return Drafts'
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

      {/* Modal */}
      {Modal}
    </div>
  );
};

export default ComponentDraft;
