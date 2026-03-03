// src/components/apps/taxation/vat/input_invoice/credibility/component-credibility.tsx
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

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

/* =========================================================================================
   Masters (selaras dengan halaman lain)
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
   Types & realistic dummy data
========================================================================================= */
type CredStatus = 'CHECKING' | 'VALID' | 'INVALID';

type CredibilityRow = {
  id: string;
  invoice_number: string;
  invoice_date: string; // YYYY-MM-DD
  period_yyyy_mm: string; // YYYY-MM

  taxpayer_id: string;
  taxpayer?: TaxpayerLite;

  branch_id?: string | null;
  branch?: BranchLite | null;

  supplier_name: string;
  supplier_tax_id: string; // NPWP pemasok (dummy format)
  serial_number: string; // Nomor Seri Faktur Pajak pemasok

  dpp_total: number;
  vat_total: number;
  grand_total: number;

  description?: string;

  credibility_status: CredStatus;
  credibility_score: number; // 0..100
  risk_flags: string[]; // list kode risiko
  last_checked_at?: string | null;

  created_at: string;
  updated_at: string;
};

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);
const pct11 = (dpp: number) => Math.round(dpp * 0.11);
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

const SERIAL_RE = /^0\d{2}\.\d{2}-\d{8}$/; // contoh: 010.25-12345678
const NPWP_LIKE = /^\d{2}\.\d{3}\.\d{3}\.\d-\d{3}\.\d{3}$/; // dummy NPWP pattern
const BLACKLISTED_SUPPLIERS = new Set(['03.000.000.0-000.000']); // contoh blacklist pemasok

const mk = (args: {
  id: string;
  inv: string;
  date: string; // YYYY-MM-DD
  tp: 'tp-100' | 'tp-200';
  br?: string | null;
  supplier: string;
  supplier_npwp: string;
  serial: string;
  dpp: number;
  desc?: string;
}): CredibilityRow => {
  const vat = pct11(args.dpp);
  const per = args.date.slice(0, 7);
  const brObj =
    (args.br
      ? (branches[args.tp]?.find(b => b.id === args.br) ?? null)
      : null) || null;
  return {
    id: args.id,
    invoice_number: args.inv,
    invoice_date: args.date,
    period_yyyy_mm: per,
    taxpayer_id: args.tp,
    taxpayer: taxpayers.find(t => t.id === args.tp),
    branch_id: args.br || null,
    branch: brObj,
    supplier_name: args.supplier,
    supplier_tax_id: args.supplier_npwp,
    serial_number: args.serial,
    dpp_total: args.dpp,
    vat_total: vat,
    grand_total: args.dpp + vat,
    description: args.desc || '',
    credibility_status: 'CHECKING',
    credibility_score: 0,
    risk_flags: [],
    last_checked_at: null,
    created_at: new Date(`${args.date}T10:00:00Z`).toISOString(),
    updated_at: new Date(`${args.date}T15:00:00Z`).toISOString(),
  };
};

// Seed data — “realistic” variasi kasus
const seed: CredibilityRow[] = [
  // Normal (VALID)
  mk({
    id: 'CRD-ALP-001',
    inv: 'INP/ALP/0001',
    date: '2025-01-06',
    tp: 'tp-100',
    br: 'b-100-01',
    supplier: 'PT Vendor Satu',
    supplier_npwp: '01.234.567.8-912.000',
    serial: '010.25-12345678',
    dpp: 1_000_000,
    desc: 'Pembelian ATK Januari',
  }),
  // VAT mismatch + grand mismatch (INVALID)
  {
    ...mk({
      id: 'CRD-ALP-002',
      inv: 'INP/ALP/0002',
      date: '2025-01-09',
      tp: 'tp-100',
      br: 'b-100-02',
      supplier: 'CV Media Digital',
      supplier_npwp: '02.333.444.5-666.000',
      serial: '010.25-87654321',
      dpp: 2_500_000,
      desc: 'Biaya iklan digital',
    }),
    vat_total: 100_000,
    grand_total: 2_600_000,
  } as CredibilityRow,
  // Serial format salah + NPWP invalid (INVALID)
  {
    ...mk({
      id: 'CRD-BTA-001',
      inv: 'INP/BTA/0001',
      date: '2025-01-14',
      tp: 'tp-200',
      br: 'b-200-01',
      supplier: 'PT Peralatan Industri',
      supplier_npwp: '031112223000000', // invalid
      serial: '01025-88880001', // invalid
      dpp: 5_000_000,
      desc: 'Suku cadang mesin',
    }),
  } as CredibilityRow,
  // Duplikat serial per pemasok + periode (INVALID)
  mk({
    id: 'CRD-ALP-DUP-1',
    inv: 'INP/ALP/0100',
    date: '2025-01-20',
    tp: 'tp-100',
    br: 'b-100-01',
    supplier: 'UD Maju Bersama',
    supplier_npwp: '01.999.888.7-100.000',
    serial: '010.25-99990001',
    dpp: 300_000,
    desc: 'Materai & biaya admin',
  }),
  {
    ...mk({
      id: 'CRD-ALP-DUP-2',
      inv: 'INP/ALP/0101',
      date: '2025-01-22',
      tp: 'tp-100',
      br: 'b-100-01',
      supplier: 'UD Maju Bersama',
      supplier_npwp: '01.999.888.7-100.000',
      serial: '010.25-99990001', // duplicate
      dpp: 310_000,
      desc: 'Materai tambahan',
    }),
  } as CredibilityRow,
  // Blacklisted supplier + amount spike (INVALID karena blacklist)
  mk({
    id: 'CRD-BTA-BLK',
    inv: 'INP/BTA/0099',
    date: '2025-01-18',
    tp: 'tp-200',
    br: 'b-200-01',
    supplier: 'CV Risiko Tinggi',
    supplier_npwp: '03.000.000.0-000.000', // in blacklist
    serial: '010.25-70001234',
    dpp: 50_000_000, // spike
    desc: 'Pengadaan jasa outsourcing',
  }),
  // Periode sebelumnya (VALID)
  mk({
    id: 'CRD-ALP-DEC',
    inv: 'INP/ALP/0990',
    date: '2024-12-29',
    tp: 'tp-100',
    br: 'b-100-02',
    supplier: 'PT Telekomunikasi Karya',
    supplier_npwp: '02.777.111.9-333.000',
    serial: '010.24-11112222',
    dpp: 980_000,
    desc: 'Internet & telepon Desember',
  }),
];

/* =========================================================================================
   Credibility evaluation
========================================================================================= */
type EvalResult = {
  status: CredStatus;
  score: number;
  flags: string[];
};

function evaluateCredibility(
  all: CredibilityRow[],
  targets: CredibilityRow[],
): Map<string, EvalResult> {
  const byKey: Record<string, string[]> = {}; // duplicate serial per supplier & period
  const keyOf = (r: CredibilityRow) =>
    `${r.supplier_tax_id}|${r.period_yyyy_mm}|${r.serial_number}`;
  all.forEach(r => {
    const k = keyOf(r);
    byKey[k] = byKey[k] || [];
    byKey[k].push(r.id);
  });

  // median DPP per supplier (untuk deteksi spike)
  const dppBySupplier: Record<string, number[]> = {};
  all.forEach(r => {
    const arr = (dppBySupplier[r.supplier_tax_id] ||= []);
    arr.push(r.dpp_total);
  });
  const median = (arr: number[]) => {
    const a = [...arr].sort((x, y) => x - y);
    const n = a.length;
    if (!n) return 0;
    return n % 2 ? a[(n - 1) / 2] : Math.round((a[n / 2 - 1] + a[n / 2]) / 2);
    // rounding for display
  };

  const medBySupplier: Record<string, number> = {};
  Object.keys(dppBySupplier).forEach(
    k => (medBySupplier[k] = median(dppBySupplier[k])),
  );

  const results = new Map<string, EvalResult>();

  targets.forEach(r => {
    const flags: string[] = [];
    let score = 100;

    // Hard validations
    if (!SERIAL_RE.test(r.serial_number)) flags.push('INVALID_SERIAL_FORMAT');
    if (!NPWP_LIKE.test(r.supplier_tax_id))
      flags.push('INVALID_SUPPLIER_TAX_ID');
    if (r.vat_total !== pct11(r.dpp_total)) flags.push('VAT_NOT_11_PERCENT');
    if (r.grand_total !== r.dpp_total + r.vat_total)
      flags.push('GRAND_NOT_EQUAL_DPP_PLUS_VAT');

    // Duplicate serial per supplier + period
    const dup = byKey[keyOf(r)] || [];
    if (dup.length > 1) flags.push('DUPLICATE_SERIAL_IN_SUPPLIER_PERIOD');

    // Blacklist
    if (BLACKLISTED_SUPPLIERS.has(r.supplier_tax_id))
      flags.push('SUPPLIER_BLACKLISTED');

    // Amount spike vs supplier median (≥ 3x median dianggap spike)
    const med = medBySupplier[r.supplier_tax_id] || 0;
    if (med > 0 && r.dpp_total >= 3 * med)
      flags.push('AMOUNT_SPIKE_VS_SUPPLIER_MEDIAN');

    // Penalty scoring (sederhana)
    const severe = new Set([
      'INVALID_SERIAL_FORMAT',
      'INVALID_SUPPLIER_TAX_ID',
      'VAT_NOT_11_PERCENT',
      'GRAND_NOT_EQUAL_DPP_PLUS_VAT',
      'DUPLICATE_SERIAL_IN_SUPPLIER_PERIOD',
      'SUPPLIER_BLACKLISTED',
    ]);
    const mild = new Set(['AMOUNT_SPIKE_VS_SUPPLIER_MEDIAN']);

    flags.forEach(f => {
      if (severe.has(f)) score -= 18;
      else if (mild.has(f)) score -= 8;
      else score -= 5;
    });

    if (score < 0) score = 0;

    const status: CredStatus = flags.some(f => severe.has(f))
      ? 'INVALID'
      : 'VALID';

    results.set(r.id, { status, score, flags });
  });

  return results;
}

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
const ComponentCredibility: React.FC = () => {
  /* ========= Filters ========= */
  const [tpId, setTpId] = useState<string>('');
  const [branchId, setBranchId] = useState<string>('');
  const [period, setPeriod] = useState<string>('2025-01');
  const [statusFilter, setStatusFilter] = useState<CredStatus[]>([]);
  const [search, setSearch] = useState<string>('');

  /* ========= Data ========= */
  const [rows, setRows] = useState<CredibilityRow[]>(seed);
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

  const selectedRows = useMemo(
    () => rows.filter(r => selectedIds.has(r.id)),
    [rows, selectedIds],
  );

  /* ========= Derived ========= */
  const sorted = useMemo(
    () =>
      [...rows].sort((a, b) => {
        if (a.invoice_date !== b.invoice_date)
          return a.invoice_date.localeCompare(b.invoice_date);
        return a.invoice_number.localeCompare(b.invoice_number);
      }),
    [rows],
  );

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (tpId && r.taxpayer_id !== tpId) return false;
      if (branchId && (r.branch_id || '') !== branchId) return false;
      if (period && r.period_yyyy_mm !== period) return false;
      if (statusFilter.length && !statusFilter.includes(r.credibility_status))
        return false;
      if (search) {
        const s = search.toLowerCase();
        if (
          !(
            r.invoice_number.toLowerCase().includes(s) ||
            r.supplier_name.toLowerCase().includes(s) ||
            r.supplier_tax_id.toLowerCase().includes(s) ||
            r.serial_number.toLowerCase().includes(s) ||
            (r.description || '').toLowerCase().includes(s)
          )
        )
          return false;
      }
      return true;
    });
  }, [sorted, tpId, branchId, period, statusFilter, search]);

  const totals = useMemo(() => {
    const dpp = filtered.reduce((a, b) => a + b.dpp_total, 0);
    const vat = filtered.reduce((a, b) => a + b.vat_total, 0);
    const grand = filtered.reduce((a, b) => a + b.grand_total, 0);
    const valid = filtered.filter(r => r.credibility_status === 'VALID').length;
    const invalid = filtered.filter(
      r => r.credibility_status === 'INVALID',
    ).length;
    const checking = filtered.filter(
      r => r.credibility_status === 'CHECKING',
    ).length;
    const avgScore = filtered.length
      ? Math.round(
          filtered.reduce((a, b) => a + (b.credibility_score || 0), 0) /
            filtered.length,
        )
      : 0;
    return {
      count: filtered.length,
      dpp,
      vat,
      grand,
      valid,
      invalid,
      checking,
      avgScore,
    };
  }, [filtered]);

  /* ========= Actions ========= */
  const runCheck = (targets: CredibilityRow[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    const results = evaluateCredibility(rows, targets);

    setRows(prev =>
      prev.map(r => {
        const res = results.get(r.id);
        if (!res) return r;
        return {
          ...r,
          credibility_status: res.status,
          credibility_score: res.score,
          risk_flags: res.flags,
          last_checked_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };
      }),
    );

    const invalid = targets.filter(
      t => (results.get(t.id)?.status || 'VALID') === 'INVALID',
    ).length;
    const valid = targets.length - invalid;
    Swal.fire(
      'Credibility Check Complete',
      `${valid} VALID • ${invalid} INVALID`,
      invalid ? (valid ? 'info' : 'error') : 'success',
    );
  };

  const previewRows = (targets: CredibilityRow[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    const results = evaluateCredibility(rows, targets);
    const enriched = targets.map(r => {
      const res = results.get(r.id);
      return {
        row: r,
        eval: res || { status: 'CHECKING', score: 0, flags: ['NO_EVAL'] },
      };
    });
    setPreview(enriched);
  };

  const removeRows = (targets: CredibilityRow[]) => {
    if (!targets.length)
      return Swal.fire('Info', 'Pilih baris terlebih dahulu.', 'info');
    setRows(prev => prev.filter(r => !targets.find(t => t.id === r.id)));
    clearSelection();
    Swal.fire('Removed', `${targets.length} baris dihapus.`, 'success');
  };

  const downloadCSV = () => {
    if (!filtered.length)
      return Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');

    const header = [
      'invoice_id',
      'invoice_number',
      'invoice_date',
      'period',
      'taxpayer',
      'branch',
      'supplier',
      'supplier_tax_id',
      'serial',
      'dpp',
      'vat',
      'grand',
      'cred_status',
      'cred_score',
      'risk_flags',
      'last_checked_at',
    ];

    const rowsCsv = filtered.map(r => [
      r.id,
      r.invoice_number,
      r.invoice_date,
      r.period_yyyy_mm,
      tpLabel(r.taxpayer) || r.taxpayer_id,
      brLabel(r.branch || null),
      r.supplier_name,
      r.supplier_tax_id,
      r.serial_number,
      String(r.dpp_total),
      String(r.vat_total),
      String(r.grand_total),
      r.credibility_status,
      String(r.credibility_score || 0),
      (r.risk_flags || []).join('|'),
      r.last_checked_at || '',
    ]);

    const csv = [
      header.join(','),
      ...rowsCsv.map(cols =>
        cols.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');

    downloadText(
      `efaktur_input_credibility_${(period || 'all').replace('-', '')}.csv`,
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
    if (statusFilter[0]) summary.push(`Status: ${statusFilter[0]}`);
    if (search) summary.push(`Search: "${escapeHtml(search)}"`);

    const thead = `<thead><tr>
      <th style="width:140px">Invoice</th>
      <th style="width:92px">Date</th>
      <th style="width:220px">Taxpayer</th>
      <th style="width:140px">Branch</th>
      <th style="width:200px">Supplier</th>
      <th style="width:160px">Supplier Tax ID</th>
      <th style="width:140px">Serial</th>
      <th style="width:100px" class="num">DPP</th>
      <th style="width:90px" class="num">VAT</th>
      <th style="width:120px" class="num">Grand</th>
      <th style="width:80px" class="num">Score</th>
      <th style="width:110px">Status</th>
    </tr></thead>`;

    const tbody = `<tbody>${filtered
      .map(
        r => `<tr>
        <td>${escapeHtml(r.invoice_number)}</td>
        <td>${r.invoice_date}</td>
        <td>${escapeHtml(tpLabel(r.taxpayer) || r.taxpayer_id)}</td>
        <td>${escapeHtml(brLabel(r.branch || null))}</td>
        <td>${escapeHtml(r.supplier_name)}</td>
        <td>${escapeHtml(r.supplier_tax_id)}</td>
        <td>${escapeHtml(r.serial_number)}</td>
        <td class="num">${fmt(r.dpp_total)}</td>
        <td class="num">${fmt(r.vat_total)}</td>
        <td class="num">${fmt(r.grand_total)}</td>
        <td class="num">${r.credibility_score || 0}</td>
        <td>${r.credibility_status}</td>
      </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="12" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;

    const html = `<!DOCTYPE html><html><head><title>Input Invoice — Credibility</title>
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
        <h1>Input Invoice — Credibility</h1>
        <div class="meta"><span>Generated: ${now}</span><span>Total Records: ${
          filtered.length
        }</span><span>DPP: Rp ${fmt(totals.dpp)}</span><span>VAT: Rp ${fmt(
          totals.vat,
        )}</span><span>Grand: Rp ${fmt(totals.grand)}</span><span>Avg Score: ${
          totals.avgScore
        }</span><span>Valid: ${totals.valid}</span><span>Invalid: ${
          totals.invalid
        }</span><span>Checking: ${totals.checking}</span></div>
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
            value={statusFilter[0] || ''}
            onChange={e => {
              const v = e.target.value as CredStatus | '';
              setStatusFilter(v ? [v] : []);
            }}
          >
            <option value=''>All</option>
            {(['CHECKING', 'VALID', 'INVALID'] as CredStatus[]).map(s => (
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
            placeholder='Invoice / Supplier / Serial / Tax ID / Notes'
          />
        </div>
        <div className='text-xs text-slate-600 flex items-center'>
          <span className='mr-4'>
            <span className='font-semibold'>Total:</span> {totals.count}
          </span>
          <span className='mr-4'>
            <span className='font-semibold'>Valid:</span> {totals.valid}
          </span>
          <span className='mr-4'>
            <span className='font-semibold'>Invalid:</span> {totals.invalid}
          </span>
          <span className='mr-4'>
            <span className='font-semibold'>Checking:</span> {totals.checking}
          </span>
          <span>
            <span className='font-semibold'>Avg Score:</span> {totals.avgScore}
          </span>
        </div>
        <div className='flex items-end gap-2'>
          <button
            className='btn btn-outline-secondary'
            onClick={() => {
              setTpId('');
              setBranchId('');
              setPeriod('2025-01');
              setStatusFilter([]);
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
      <IconBtn title='Check Selected' onClick={() => runCheck(selectedRows)}>
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn title='Check All (Filtered)' onClick={() => runCheck(filtered)}>
        <IconChecks className='h-5 w-5 text-emerald-600' />
      </IconBtn>
      <IconBtn
        title='Preview Evaluation'
        onClick={() =>
          previewRows(selectedRows.length ? selectedRows : filtered)
        }
      >
        <IconEye className='h-5 w-5 text-blue-600' />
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

  /* ========= Table ========= */
  type Row = CredibilityRow & { [k: string]: unknown };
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
        <span
          className='underline decoration-dotted'
          style={{ minWidth: 140, display: 'inline-block' }}
        >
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
      accessor: 'supplier_name',
      title: 'Supplier',
      render: (row: Row) => (
        <span style={{ minWidth: 200, display: 'inline-block' }}>
          {row.supplier_name as string}
        </span>
      ),
    },
    {
      accessor: 'supplier_tax_id',
      title: 'Supplier Tax ID',
      render: (row: Row) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.supplier_tax_id}
        </span>
      ),
    },
    {
      accessor: 'serial_number',
      title: 'Serial',
      render: (row: Row) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.serial_number}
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
      accessor: 'credibility_score',
      title: 'Score',
      render: (row: Row) => (
        <span
          style={{ minWidth: 80, display: 'inline-block' }}
          className='text-right block'
        >
          {(row.credibility_score as number) || 0}
        </span>
      ),
    },
    {
      accessor: 'credibility_status',
      title: 'Status',
      render: (row: Row) => {
        const st = row.credibility_status as CredStatus;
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
      accessor: 'risk_flags',
      title: 'Flags',
      render: (row: Row) => {
        const flags = (row.risk_flags as string[]) || [];
        return flags.length ? (
          <div
            className='text-[11px] text-rose-700 space-y-0.5'
            style={{ minWidth: 220 }}
          >
            {flags.slice(0, 2).map((e, i) => (
              <div key={i}>• {e}</div>
            ))}
            {flags.length > 2 && <div>+{flags.length - 2} more</div>}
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
        <div className='flex items-center gap-1'>
          <IconBtn
            title='Evaluate'
            onClick={() => runCheck([row as CredibilityRow])}
            className='!p-1.5'
          >
            <IconChecks className='h-4.5 w-4.5 text-emerald-600' />
          </IconBtn>
          <IconBtn
            title='Preview'
            onClick={() => previewRows([row as CredibilityRow])}
            className='!p-1.5'
          >
            <IconEye className='h-4.5 w-4.5 text-blue-600' />
          </IconBtn>
          <IconBtn
            title='Remove'
            onClick={() => removeRows([row as CredibilityRow])}
            className='!p-1.5'
          >
            <IconTrashLines className='h-4.5 w-4.5 text-rose-600' />
          </IconBtn>
        </div>
      ),
    },
  ];

  /* ========= Preview modal ========= */
  const [preview, setPreview] = useState<
    { row: CredibilityRow; eval: EvalResult }[] | null
  >(null);

  const PreviewModal = (
    <Transition appear show={!!preview} as={Fragment}>
      <Dialog open={!!preview} onClose={() => setPreview(null)} as='div'>
        <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Credibility Preview</h5>
                <button
                  onClick={() => setPreview(null)}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-3 text-sm'>
                {preview?.map(({ row, eval: ev }) => (
                  <div key={row.id} className='rounded border p-3'>
                    <div className='font-medium'>
                      {row.invoice_number} • {row.invoice_date} •{' '}
                      {row.serial_number}
                    </div>
                    <div className='text-[12px] text-slate-600'>
                      {tpLabel(row.taxpayer)} • {brLabel(row.branch || null)} •
                      Supplier: {row.supplier_name} ({row.supplier_tax_id})
                    </div>

                    <div className='grid grid-cols-1 md:grid-cols-3 gap-3 mt-2'>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Amounts</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>DPP: Rp {fmt(row.dpp_total)}</div>
                          <div>VAT: Rp {fmt(row.vat_total)}</div>
                          <div>Grand: Rp {fmt(row.grand_total)}</div>
                          <div>Period: {row.period_yyyy_mm}</div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Result</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>Status: {ev.status}</div>
                          <div>Score: {ev.score}</div>
                          <div>
                            Flags: {ev.flags.length ? ev.flags.join(', ') : '—'}
                          </div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-2'>
                        <div className='font-semibold mb-1'>Meta</div>
                        <div className='text-[12px] space-y-0.5'>
                          <div>Created: {row.created_at}</div>
                          <div>Updated: {row.updated_at}</div>
                          <div>Last Checked: {row.last_checked_at || '—'}</div>
                        </div>
                      </div>
                    </div>

                    <div className='mt-2'>
                      {ev.status === 'VALID' ? (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-emerald-100 text-emerald-800'>
                          VALID
                        </span>
                      ) : ev.status === 'INVALID' ? (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-rose-100 text-rose-800'>
                          INVALID
                        </span>
                      ) : (
                        <span className='inline-block rounded px-2 py-0.5 text-[11px] font-semibold bg-amber-100 text-amber-800'>
                          CHECKING
                        </span>
                      )}
                      <span className='ml-2 text-[12px] text-slate-600'>
                        Score: {ev.score}
                      </span>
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
        <h1 className='text-xl font-semibold'>
          Credibility Check — Input Invoices (e-Faktur)
        </h1>
        <p className='text-sm text-slate-600'>
          Evaluasi kredibilitas pajak masukan berbasis aturan umum (format
          serial & NPWP, konsistensi 11%, periode, duplikasi serial, blacklist
          pemasok, dan anomali nilai). Gunakan tombol Check untuk memproses.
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
        <RenderDataTableTaxation
          title='Input Invoices — Credibility'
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

export default ComponentCredibility;
