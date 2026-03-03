'use client';

import { Dialog, Transition } from '@headlessui/react';
import {
  Download as IconDownload,
  Eye as IconEye,
  Printer as IconPrinter,
  X as IconX,
} from 'lucide-react';
import React, { useMemo, useRef, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

/* =========================================================================================
   Dummy masters (disamakan dengan halaman lain)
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
   Types & dummy data (sedikit disesuaikan agar konsisten)
========================================================================================= */
type InvoiceStatus = 'PENDING' | 'APPROVED' | 'POSTED' | 'CANCELLED';

type Invoice = {
  id: string;
  invoice_number: string;
  invoice_date: string;
  period_yyyy_mm: string;

  taxpayer_id: string;
  taxpayer?: TaxpayerLite;

  branch_id?: string | null;
  branch?: BranchLite | null;

  customer_name?: string;
  amount: number;
  vat_amount: number;
  status: InvoiceStatus;
  serial_number?: string | null;

  created_at: string;
  updated_at: string;
};

const seed: Invoice[] = [
  {
    id: 'INV-ALP-001',
    invoice_number: 'INV/ALP/001',
    invoice_date: '2025-01-05',
    period_yyyy_mm: '2025-01',
    taxpayer_id: 'tp-100',
    taxpayer: taxpayers[0],
    branch_id: 'b-100-01',
    branch: branches['tp-100'][0],
    customer_name: 'PT Pelanggan Prima',
    amount: 1_000_000,
    vat_amount: 110_000,
    status: 'APPROVED',
    serial_number: '010.23-12345678',
    created_at: '2025-01-05T10:00:00Z',
    updated_at: '2025-01-06T10:00:00Z',
  },
  {
    id: 'INV-ALP-002',
    invoice_number: 'INV/ALP/002',
    invoice_date: '2025-01-10',
    period_yyyy_mm: '2025-01',
    taxpayer_id: 'tp-100',
    taxpayer: taxpayers[0],
    branch_id: 'b-100-02',
    branch: branches['tp-100'][1],
    customer_name: 'CV Nusantara',
    amount: 500_000,
    vat_amount: 55_000,
    status: 'POSTED',
    serial_number: '010.23-87654321',
    created_at: '2025-01-10T10:00:00Z',
    updated_at: '2025-01-11T10:00:00Z',
  },
  {
    id: 'INV-ALP-003',
    invoice_number: 'INV/ALP/003',
    invoice_date: '2025-01-15',
    period_yyyy_mm: '2025-01',
    taxpayer_id: 'tp-200',
    taxpayer: taxpayers[1],
    branch_id: 'b-200-01',
    branch: branches['tp-200'][0],
    customer_name: 'PT Beta Client',
    amount: 2_000_000,
    vat_amount: 220_000,
    status: 'CANCELLED',
    serial_number: '010.23-54321678',
    created_at: '2025-01-15T10:00:00Z',
    updated_at: '2025-01-16T10:00:00Z',
  },
  {
    id: 'INV-ALP-004',
    invoice_number: 'INV/ALP/004',
    invoice_date: '2025-01-20',
    period_yyyy_mm: '2025-01',
    taxpayer_id: 'tp-100',
    taxpayer: taxpayers[0],
    branch_id: 'b-100-01',
    branch: branches['tp-100'][0],
    customer_name: 'UD Sumber Rejeki',
    amount: 1_200_000,
    vat_amount: 132_000,
    status: 'PENDING',
    serial_number: '010.23-98765432',
    created_at: '2025-01-20T10:00:00Z',
    updated_at: '2025-01-21T10:00:00Z',
  },
];

/* =========================================================================================
   Utils & small UI atoms
========================================================================================= */
const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);

const badgeForStatus = (s: InvoiceStatus) =>
  ({
    PENDING: 'bg-amber-100 text-amber-800',
    APPROVED: 'bg-blue-100 text-blue-800',
    POSTED: 'bg-emerald-100 text-emerald-800',
    CANCELLED: 'bg-rose-100 text-rose-800',
  })[s];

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
const ComponentHistory: React.FC = () => {
  const { t: _t } = getTranslation();

  /* ========= Filters ========= */
  const [tpId, setTpId] = useState<string>('');
  const [branchId, setBranchId] = useState<string>('');
  const [period, setPeriod] = useState<string>('2025-01');
  const [statusFilter, setStatusFilter] = useState<InvoiceStatus[]>([]);
  const [search, setSearch] = useState<string>('');

  /* ========= Data ========= */
  const [invoices] = useState<Invoice[]>(seed);

  /* ========= Derived (sorted + filtered) ========= */
  const sorted = useMemo(
    () =>
      [...invoices].sort((a, b) => {
        if (a.invoice_date !== b.invoice_date)
          return a.invoice_date.localeCompare(b.invoice_date);
        return a.invoice_number.localeCompare(b.invoice_number);
      }),
    [invoices],
  );

  const filtered = useMemo(() => {
    return sorted.filter(r => {
      if (tpId && r.taxpayer_id !== tpId) return false;
      if (branchId && (r.branch_id || '') !== branchId) return false;
      if (period && r.period_yyyy_mm !== period) return false;
      if (statusFilter.length && !statusFilter.includes(r.status)) return false;
      if (search) {
        const s = search.toLowerCase();
        if (
          !(
            r.invoice_number.toLowerCase().includes(s) ||
            (r.customer_name || '').toLowerCase().includes(s) ||
            (r.serial_number || '').toLowerCase().includes(s)
          )
        )
          return false;
      }
      return true;
    });
  }, [sorted, tpId, branchId, period, statusFilter, search]);

  /* ========= Printing & Export ========= */
  const printRef = useRef<HTMLDivElement>(null);
  const handlePrint = () => {
    const now = new Date();
    const timestamp = now.toLocaleString('id-ID');
    // Build summary text
    const summary: string[] = [];
    if (tpId)
      summary.push(`Taxpayer: ${tpLabel(taxpayers.find(t => t.id === tpId))}`);
    if (branchId)
      summary.push(
        `Branch: ${brLabel(
          branches[tpId]?.find(b => b.id === branchId) || null,
        )}`,
      );
    if (period) summary.push(`Period: ${period}`);
    if (statusFilter[0]) summary.push(`Status: ${statusFilter[0]}`);
    if (search) summary.push(`Search: "${search}"`);

    // Build table HTML manually for stable print layout
    const tableHead = `<thead><tr>
      <th style="width:130px">Invoice</th>
      <th style="width:80px">Date</th>
      <th style="width:220px">Taxpayer</th>
      <th style="width:140px">Branch</th>
      <th style="width:180px">Customer</th>
      <th style="width:110px" class="num">Amount</th>
      <th style="width:100px" class="num">VAT</th>
      <th style="width:110px">Status</th>
      <th style="width:140px">Serial</th>
    </tr></thead>`;
    const tableBody = `<tbody>${filtered
      .map(
        r => `<tr>
          <td>${r.invoice_number}</td>
          <td>${r.invoice_date}</td>
          <td>${(tpLabel(r.taxpayer) || r.taxpayer_id) ?? ''}</td>
          <td>${brLabel(r.branch || null)}</td>
          <td>${(r.customer_name || '').replace(/</g, '&lt;')}</td>
          <td class="num">${fmt(r.amount)}</td>
          <td class="num">${fmt(r.vat_amount)}</td>
          <td><span class="badge status-${r.status.toLowerCase()}">${
            r.status
          }</span></td>
          <td>${r.serial_number || '—'}</td>
        </tr>`,
      )
      .join('')}
      ${
        filtered.length === 0
          ? `<tr><td colspan="9" style="text-align:center;padding:24px;color:#64748b;font-style:italic">No data for current filter</td></tr>`
          : ''
      }
    </tbody>`;
    const html = `<!DOCTYPE html><html><head><title>Invoice History Print</title>
      <meta charset="utf-8" />
      <style>
        @page { size: A4 landscape; margin: 14mm 14mm 16mm 14mm; }
        html,body { font-family: system-ui,-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,"Noto Sans",sans-serif; font-size:12px; color:#0f172a; }
        h1 { font-size:18px; margin:0 0 4px; font-weight:600; letter-spacing:.5px; }
        .meta { font-size:11px; color:#475569; margin-bottom:12px; display:flex; flex-wrap:wrap; gap:12px; }
        .summary { background:#f1f5f9; border:1px solid #e2e8f0; padding:8px 10px; border-radius:6px; margin:0 0 14px; display:flex; flex-wrap:wrap; gap:10px; }
        table { width:100%; border-collapse:separate; border-spacing:0; box-shadow:0 0 0 1px #e2e8f0; border-radius:8px; overflow:hidden; }
        thead th { background:#f8fafc; color:#0f172a; font-weight:600; text-align:left; padding:8px 10px; font-size:11px; border-bottom:1px solid #e2e8f0; position:sticky; top:0; }
        tbody td { padding:6px 10px; border-bottom:1px solid #f1f5f9; vertical-align:top; }
        tbody tr:nth-child(even) td { background:#fcfdfe; }
        tbody tr:hover td { background:#f1f5f9; }
        .num { text-align:right; white-space:nowrap; }
        .badge { display:inline-block; padding:2px 6px; border-radius:4px; font-size:10px; line-height:1.2; font-weight:600; letter-spacing:.25px; }
        .badge.status-pending { background:#fef3c7; color:#92400e; }
        .badge.status-approved { background:#dbeafe; color:#1e3a8a; }
        .badge.status-posted { background:#d1fae5; color:#065f46; }
        .badge.status-cancelled { background:#ffe4e6; color:#9f1239; }
        footer { margin-top:14px; font-size:10px; color:#64748b; text-align:right; }
        .watermark { position:fixed; inset:0; display:flex; align-items:center; justify-content:center; font-size:48px; font-weight:700; color:#0f172a0d; pointer-events:none; user-select:none; }
        @media print { .watermark { font-size:72px; } }
      </style>
    </head><body>
      <div class="watermark">CONFIDENTIAL</div>
      <header>
        <h1>Invoice History Report</h1>
        <div class="meta"><span>Generated: ${timestamp}</span><span>Total Records: ${
          filtered.length
        }</span></div>
        ${
          summary.length
            ? `<div class="summary">${summary
                .map(s => `<span>${s}</span>`)
                .join('')}</div>`
            : ''
        }
      </header>
      <main>
        <table>${tableHead}${tableBody}</table>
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
    if (!filtered.length) {
      Swal.fire('Info', 'Tidak ada data pada filter saat ini.', 'info');
      return;
    }
    const header = [
      'invoice_id',
      'invoice_number',
      'invoice_date',
      'period',
      'taxpayer',
      'branch',
      'customer',
      'serial',
      'status',
      'amount',
      'vat',
    ];
    const rows = filtered.map(r => [
      r.id,
      r.invoice_number,
      r.invoice_date,
      r.period_yyyy_mm,
      tpLabel(r.taxpayer),
      brLabel(r.branch || null),
      r.customer_name || '',
      r.serial_number || '',
      r.status,
      String(r.amount),
      String(r.vat_amount),
    ]);
    const csv = [
      header.join(','),
      ...rows.map(row =>
        row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(','),
      ),
    ].join('\n');
    downloadText(
      `efaktur_history_${(period || 'all').replace('-', '')}.csv`,
      csv,
      'text/csv;charset=utf-8;',
    );
  };

  /* ========= Detail modal ========= */
  const [detail, setDetail] = useState<Invoice | null>(null);

  /* ========= Columns (RenderDataTableTaxation) ========= */
  type Row = Invoice & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'invoice_number',
      title: 'Invoice',
      render: (row: Row) => (
        <button
          type='button'
          className='underline decoration-dotted text-left'
          onClick={() => setDetail(row)}
        >
          <span style={{ minWidth: 140, display: 'inline-block' }}>
            {row.invoice_number}
          </span>
        </button>
      ),
    },
    {
      accessor: 'invoice_date',
      title: 'Date',
      render: (row: Row) => (
        <span style={{ minWidth: 100, display: 'inline-block' }}>
          {row.invoice_date}
        </span>
      ),
    },
    {
      accessor: 'taxpayer',
      title: 'Taxpayer',
      render: (row: Row) => (
        <span style={{ minWidth: 220, display: 'inline-block' }}>
          {tpLabel(row.taxpayer as TaxpayerLite) || row.taxpayer_id}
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
      accessor: 'customer_name',
      title: 'Customer',
      render: (row: Row) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {(row.customer_name as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'amount',
      title: 'Amount',
      render: (row: Row) => (
        <span
          style={{ minWidth: 110, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.amount as number)}
        </span>
      ),
    },
    {
      accessor: 'vat_amount',
      title: 'VAT',
      render: (row: Row) => (
        <span
          style={{ minWidth: 100, display: 'inline-block' }}
          className='text-right block'
        >
          Rp {fmt(row.vat_amount as number)}
        </span>
      ),
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: Row) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          <span
            className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${badgeForStatus(
              row.status as InvoiceStatus,
            )}`}
          >
            {row.status as string}
          </span>
        </span>
      ),
    },
    {
      accessor: 'serial_number',
      title: 'Serial',
      render: (row: Row) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {(row.serial_number as string) || (
            <span className='text-slate-400'>—</span>
          )}
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => (
        <div className='flex items-center gap-2'>
          <IconBtn title='View Details' onClick={() => setDetail(row)}>
            <IconEye className='h-5 w-5 text-blue-600' />
          </IconBtn>
        </div>
      ),
    },
  ];

  /* ========= Filters panel (mirip halaman lain) ========= */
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
              const v = e.target.value as InvoiceStatus | '';
              setStatusFilter(v ? [v] : []);
            }}
          >
            <option value=''>All</option>
            {(
              ['PENDING', 'APPROVED', 'POSTED', 'CANCELLED'] as InvoiceStatus[]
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
            placeholder='Invoice / Customer / Serial'
          />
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

  /* ========= Top Actions (konsisten) ========= */
  const TopActions = (
    <div className='flex flex-wrap gap-3 mt-2 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/40 border border-slate-200 dark:border-slate-700'>
      <IconBtn title='Download CSV' onClick={downloadCSV}>
        <IconDownload className='h-5 w-5 text-rose-600' />
      </IconBtn>
      <IconBtn title='Print' onClick={handlePrint}>
        <IconPrinter className='h-5 w-5' />
      </IconBtn>
    </div>
  );

  return (
    <div className='space-y-6'>
      {/* Heading */}
      <div className='space-y-1'>
        <h1 className='text-xl font-semibold'>
          Invoice History (e-Faktur Output)
        </h1>
        <p className='text-sm text-slate-600'>
          Riwayat invoice output beserta status, serial, dan nilai pajaknya.
        </p>
      </div>

      {/* Filters */}
      {Filters}

      {/* Top Actions */}
      {TopActions}

      {/* Table */}
      <div
        ref={printRef}
        className='rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 p-4 shadow-sm'
      >
        <RenderDataTableTaxation<Row>
          title='History'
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

      {/* Detail Modal */}
      <Transition appear show={!!detail} as={React.Fragment}>
        <Dialog open={!!detail} onClose={() => setDetail(null)} as='div'>
          <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
            <div className='flex min-h-screen items-start justify-center px-4'>
              <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>
                    Invoice Detail — {detail?.invoice_number}
                  </h5>
                  <button
                    onClick={() => setDetail(null)}
                    className='text-white-dark hover:text-dark'
                  >
                    <IconX />
                  </button>
                </div>
                <div className='p-5 space-y-4 text-sm'>
                  {detail && (
                    <>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-3'>
                        <div>
                          <span className='text-slate-500'>Taxpayer:</span>{' '}
                          <span className='font-medium'>
                            {tpLabel(detail.taxpayer)}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Branch:</span>{' '}
                          <span className='font-medium'>
                            {brLabel(detail.branch || null)}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Invoice Date:</span>{' '}
                          <span className='font-medium'>
                            {detail.invoice_date}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Period:</span>{' '}
                          <span className='font-medium'>
                            {detail.period_yyyy_mm}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Customer:</span>{' '}
                          <span className='font-medium'>
                            {detail.customer_name || '—'}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Serial:</span>{' '}
                          <span className='font-medium'>
                            {detail.serial_number || '—'}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Amount:</span>{' '}
                          <span className='font-medium'>
                            Rp {fmt(detail.amount)}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>VAT:</span>{' '}
                          <span className='font-medium'>
                            Rp {fmt(detail.vat_amount)}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Status:</span>{' '}
                          <span
                            className={`align-middle inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${badgeForStatus(
                              detail.status,
                            )}`}
                          >
                            {detail.status}
                          </span>
                        </div>
                        <div>
                          <span className='text-slate-500'>Updated:</span>{' '}
                          <span className='font-medium'>
                            {detail.updated_at}
                          </span>
                        </div>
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

export default ComponentHistory;
