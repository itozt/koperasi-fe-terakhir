'use client';

import { Dialog, Transition } from '@headlessui/react';
import {
  Check as IconChecks,
  Download as IconDownload,
  Eye as IconEye,
  Printer as IconPrinter,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useMemo, useState } from 'react';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';
import IconBtn from '@/components/buttons/icon-btn';

type MatchStatus = 'PENDING' | 'MATCHED' | 'UNMATCHED';

type MatchingRow = {
  id: string;
  invoice_number: string;
  invoice_date: string; // YYYY-MM-DD
  supplier_name: string;
  supplier_npwp: string | null;
  supplier_address?: string | null;
  dpp_total: number;
  vat_total: number;
  grand_total: number;
  source_system?: string | null;
  source_entity_type?: string | null;
  source_entity_id?: string | null;
  validation_status?: 'PENDING' | 'VALID' | 'INVALID' | null;
  validation_errors?: string[] | null;
  upload_status?: string | null;
  notes?: string | null;

  // Matching fields (frontend only)
  matching_status: MatchStatus;
  matched_ref_id?: string | null;
  matched_reason?: string | null;
};

type RegistryRow = {
  ref_id: string;
  invoice_number: string;
  supplier_npwp: string | null;
  invoice_date: string; // YYYY-MM-DD
  dpp_total: number;
  vat_total: number;
  grand_total: number;
};

const fmt = (n: number) => new Intl.NumberFormat('id-ID').format(n);

// Dummy ERP rows (frontend only)
const seedRows: MatchingRow[] = [
  {
    id: 'b875aa83-8ae8-4c00-980c-3b0ddfccfd78',
    invoice_number: 'DPINV-202408050001',
    invoice_date: '2024-08-05',
    supplier_name: 'PT. Gula Merah Nusantara',
    supplier_npwp: '02.345.678.9-012.345',
    supplier_address: null,
    dpp_total: 8_550_000,
    vat_total: 940_500,
    grand_total: 9_490_500,
    source_system: 'ACCOUNT_PAYABLE_BE',
    source_entity_type: 'PURCHASE_DP_INVOICE',
    source_entity_id: '2',
    validation_status: 'PENDING',
    validation_errors: null,
    upload_status: 'DRAFT',
    notes: 'Second down payment invoice for additional raw materials',
    matching_status: 'PENDING',
    matched_ref_id: null,
    matched_reason: null,
  },
  {
    id: '6cd95371-33fd-493c-bef2-75200749b0f6',
    invoice_number: 'DPINV-202407270001',
    invoice_date: '2024-07-27',
    supplier_name: 'PT. Gula Merah Nusantara',
    supplier_npwp: '02.345.678.9-012.345',
    supplier_address: null,
    dpp_total: 12_825_000,
    vat_total: 1_410_750,
    grand_total: 14_235_750,
    source_system: 'ACCOUNT_PAYABLE_BE',
    source_entity_type: 'PURCHASE_DP_INVOICE',
    source_entity_id: '1',
    validation_status: 'PENDING',
    validation_errors: null,
    upload_status: 'DRAFT',
    notes: 'First down payment invoice for additional raw materials',
    matching_status: 'PENDING',
    matched_ref_id: null,
    matched_reason: null,
  },
  {
    id: 'cce0297a-4027-47a6-aefc-bf8581433bd7',
    invoice_number: 'INV-PO202407210001',
    invoice_date: '2024-07-23',
    supplier_name: 'PT. Gula Merah Nusantara',
    supplier_npwp: '02.345.678.9-012.345',
    supplier_address: null,
    dpp_total: 2_740_004_504.5,
    vat_total: 301_400_495,
    grand_total: 3_041_404_999.5,
    source_system: 'ACCOUNT_PAYABLE_BE',
    source_entity_type: 'PURCHASE_INVOICE',
    source_entity_id: 'PO202407210001',
    validation_status: 'PENDING',
    validation_errors: null,
    upload_status: 'DRAFT',
    notes: 'Purchase invoice for PO202407210001',
    matching_status: 'PENDING',
    matched_ref_id: null,
    matched_reason: null,
  },
];

// Dummy external registry (frontend only)
const registry: RegistryRow[] = [
  {
    ref_id: 'REG-20240805-0001',
    invoice_number: 'DPINV-202408050001',
    supplier_npwp: '02.345.678.9-012.345',
    invoice_date: '2024-08-05',
    dpp_total: 8_550_000,
    vat_total: Math.round(8_550_000 * 0.11),
    grand_total: 8_550_000 + Math.round(8_550_000 * 0.11),
  },
  {
    ref_id: 'REG-20240727-0001',
    invoice_number: 'DPINV-202407270001',
    supplier_npwp: '02.345.678.9-012.345',
    invoice_date: '2024-07-27',
    dpp_total: 12_825_000,
    vat_total: Math.round(12_825_000 * 0.11),
    grand_total: 12_825_000 + Math.round(12_825_000 * 0.11),
  },
  {
    ref_id: 'REG-20240723-0003',
    invoice_number: 'INV-PO202407210001',
    supplier_npwp: '02.345.678.9-012.345',
    invoice_date: '2024-07-23',
    dpp_total: 2_740_004_504.5,
    vat_total: Math.round(2_740_004_504.5 * 0.11),
    grand_total: 2_740_004_504.5 + Math.round(2_740_004_504.5 * 0.11),
  },
];

function isAmountClose(a: number, b: number, tolerance = 1): boolean {
  return Math.abs(a - b) <= tolerance;
}

function useMatchingData() {
  const [rows, setRows] = useState<MatchingRow[]>(seedRows);

  const findMatch = (r: MatchingRow) => {
    const candidate = registry.find(
      v =>
        v.invoice_number === r.invoice_number &&
        (v.supplier_npwp || '') === (r.supplier_npwp || '') &&
        v.invoice_date === r.invoice_date,
    );
    if (!candidate)
      return {
        candidate: undefined,
        status: 'UNMATCHED' as MatchStatus,
        reason: 'No registry candidate found',
      };

    const dppOk = isAmountClose(candidate.dpp_total, r.dpp_total);
    const vatOk = isAmountClose(candidate.vat_total, r.vat_total);
    const grandOk = isAmountClose(candidate.grand_total, r.grand_total);
    const status: MatchStatus =
      dppOk && vatOk && grandOk ? 'MATCHED' : 'UNMATCHED';
    const reason =
      status === 'MATCHED'
        ? 'All amounts match'
        : `Mismatch: DPP(${dppOk ? 'OK' : 'X'}), VAT(${
            vatOk ? 'OK' : 'X'
          }), GRAND(${grandOk ? 'OK' : 'X'})`;
    return { candidate, status, reason };
  };

  const matchOne = (id: string) => {
    setRows(prev =>
      prev.map(r => {
        if (r.id !== id) return r;
        const { candidate, status, reason } = findMatch(r);
        return {
          ...r,
          matching_status: status,
          matched_ref_id: candidate?.ref_id ?? null,
          matched_reason: reason,
        };
      }),
    );
  };

  const matchAll = () => {
    setRows(prev =>
      prev.map(r => {
        const { candidate, status, reason } = findMatch(r);
        return {
          ...r,
          matching_status: status,
          matched_ref_id: candidate?.ref_id ?? null,
          matched_reason: reason,
        };
      }),
    );
  };

  return { rows, setRows, matchOne, matchAll };
}

function useFilters(rows: MatchingRow[]) {
  const [status, setStatus] = useState<'ALL' | MatchStatus>('ALL');
  const [month, setMonth] = useState<string>('');

  const filtered = useMemo(() => {
    return rows.filter(r => {
      const statusOk = status === 'ALL' ? true : r.matching_status === status;
      const monthOk = month ? r.invoice_date.startsWith(month) : true;
      return statusOk && monthOk;
    });
  }, [rows, status, month]);

  return { status, setStatus, month, setMonth, filtered };
}

function exportCsv(rows: MatchingRow[]) {
  const headers = [
    'Invoice Number',
    'Invoice Date',
    'Supplier',
    'Supplier NPWP',
    'DPP',
    'VAT',
    'Grand Total',
    'Match Status',
    'Matched Ref',
    'Reason',
  ];
  const lines = rows.map(r => [
    r.invoice_number,
    r.invoice_date,
    r.supplier_name,
    r.supplier_npwp ?? '',
    r.dpp_total,
    r.vat_total,
    r.grand_total,
    r.matching_status,
    r.matched_ref_id ?? '',
    (r.matched_reason ?? '').replace(/\n/g, ' '),
  ]);

  const csv = [headers.join(','), ...lines.map(l => l.join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'matching.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function printPreview(row: MatchingRow, candidate?: RegistryRow) {
  const w = window.open('', '_blank');
  if (!w) return;
  const styles = `
    body { font-family: Arial, sans-serif; padding: 16px; }
    h2 { margin: 0 0 8px 0; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; }
    th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
    th { background: #f7f7f7; }
    .grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
    .badge { display: inline-block; padding: 2px 8px; border-radius: 9999px; background: #eef2ff; color: #3730a3; font-size: 12px; }
  `;
  const html = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Matching Preview</title>
        <style>${styles}</style>
      </head>
      <body>
        <h2>Matching Preview</h2>
        <div><span class="badge">${row.matching_status}</span></div>
        <div class="grid">
          <div>
            <h3>ERP</h3>
            <table>
              <tbody>
                <tr><th>Invoice Number</th><td>${row.invoice_number}</td></tr>
                <tr><th>Invoice Date</th><td>${row.invoice_date}</td></tr>
                <tr><th>Supplier</th><td>${row.supplier_name}</td></tr>
                <tr><th>Supplier NPWP</th><td>${
                  row.supplier_npwp ?? ''
                }</td></tr>
                <tr><th>DPP</th><td>${fmt(row.dpp_total)}</td></tr>
                <tr><th>VAT</th><td>${fmt(row.vat_total)}</td></tr>
                <tr><th>Grand</th><td>${fmt(row.grand_total)}</td></tr>
              </tbody>
            </table>
          </div>
          <div>
            <h3>Registry</h3>
            <table>
              <tbody>
                <tr><th>Ref</th><td>${candidate?.ref_id ?? '-'}</td></tr>
                <tr><th>Invoice Number</th><td>${
                  candidate?.invoice_number ?? '-'
                }</td></tr>
                <tr><th>Invoice Date</th><td>${
                  candidate?.invoice_date ?? '-'
                }</td></tr>
                <tr><th>Supplier NPWP</th><td>${
                  candidate?.supplier_npwp ?? '-'
                }</td></tr>
                <tr><th>DPP</th><td>${
                  candidate ? fmt(candidate.dpp_total) : '-'
                }</td></tr>
                <tr><th>VAT</th><td>${
                  candidate ? fmt(candidate.vat_total) : '-'
                }</td></tr>
                <tr><th>Grand</th><td>${
                  candidate ? fmt(candidate.grand_total) : '-'
                }</td></tr>
              </tbody>
            </table>
          </div>
        </div>
        <div style="margin-top: 8px"><strong>Reason:</strong> ${(
          row.matched_reason ?? ''
        ).replace(/\n/g, ' ')}</div>
        <script>window.print();</script>
      </body>
    </html>
  `;
  w.document.open();
  w.document.write(html);
  w.document.close();
}

export default function ComponentMatching() {
  const { rows, matchOne, matchAll } = useMatchingData();
  const { status, setStatus, month, setMonth, filtered } = useFilters(rows);

  const [preview, setPreview] = useState<{
    row: MatchingRow;
    candidate?: RegistryRow;
  } | null>(null);

  const onPreview = (row: MatchingRow) => {
    const candidate = registry.find(
      v =>
        v.invoice_number === row.invoice_number &&
        (v.supplier_npwp || '') === (row.supplier_npwp || '') &&
        v.invoice_date === row.invoice_date,
    );
    setPreview({ row, candidate });
  };

  // Table columns for RenderDataTableTaxation
  type Row = MatchingRow & { [k: string]: unknown };
  const cols = [
    {
      accessor: 'invoice_number',
      title: 'Invoice',
      render: (row: Row) => (
        <div style={{ minWidth: 160 }}>
          <div className='font-medium'>{row.invoice_number as string}</div>
          <div className='text-xs text-gray-500'>
            {row.invoice_date as string}
          </div>
        </div>
      ),
    },
    {
      accessor: 'supplier_name',
      title: 'Supplier',
      render: (row: Row) => (
        <div style={{ minWidth: 220 }}>
          <div className='font-medium'>{String(row.supplier_name || '')}</div>
          <div className='text-xs text-gray-500'>
            {String(row.supplier_npwp || '')}
          </div>
        </div>
      ),
    },
    {
      accessor: 'dpp_total',
      title: 'DPP',
      render: (row: Row) => (
        <span style={{ minWidth: 110 }} className='block text-right'>
          {fmt(Number(row.dpp_total || 0))}
        </span>
      ),
    },
    {
      accessor: 'vat_total',
      title: 'VAT',
      render: (row: Row) => (
        <span style={{ minWidth: 100 }} className='block text-right'>
          {fmt(Number(row.vat_total || 0))}
        </span>
      ),
    },
    {
      accessor: 'grand_total',
      title: 'Grand',
      render: (row: Row) => (
        <span
          style={{ minWidth: 130 }}
          className='block text-right font-medium'
        >
          {fmt(Number(row.grand_total || 0))}
        </span>
      ),
    },
    {
      accessor: 'matching_status',
      title: 'Status',
      render: (row: Row) => {
        const st = row.matching_status as MatchStatus;
        const cls =
          st === 'MATCHED'
            ? 'inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700'
            : st === 'UNMATCHED'
              ? 'inline-flex items-center rounded-full bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700'
              : 'inline-flex items-center rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700';
        return (
          <span style={{ minWidth: 110 }}>
            <span className={cls}>{st}</span>
          </span>
        );
      },
    },
    {
      accessor: 'matched_info',
      title: 'Matched Info',
      render: (row: Row) => (
        <div className='text-xs text-gray-600' style={{ minWidth: 220 }}>
          {row.matched_ref_id ? (
            <>
              <div>Ref: {String(row.matched_ref_id)}</div>
              <div className='text-[11px] text-gray-500'>
                {String(row.matched_reason || '')}
              </div>
            </>
          ) : (
            <span className='text-gray-400'>-</span>
          )}
        </div>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: Row) => (
        <div className='flex items-center gap-2'>
          <IconBtn
            title='Preview'
            onClick={() => onPreview(row as MatchingRow)}
            aria-label='Preview'
          >
            <IconEye className='h-5 w-5' />
          </IconBtn>
          <IconBtn
            title='Match this row'
            onClick={() => matchOne(String(row.id))}
            aria-label='Match this row'
          >
            <IconChecks className='h-5 w-5' />
          </IconBtn>
          <IconBtn
            title='Print'
            onClick={() =>
              printPreview(
                row as MatchingRow,
                registry.find(
                  v => v.ref_id === String(row.matched_ref_id || ''),
                ),
              )
            }
            aria-label='Print'
          >
            <IconPrinter className='h-5 w-5' />
          </IconBtn>
        </div>
      ),
    },
  ];

  return (
    <div className='space-y-4'>
      <div className='flex items-center justify-between'>
        <h1 className='text-xl font-semibold'>Matching - Input Tax Invoices</h1>
        <div className='flex items-center gap-2'>
          <IconBtn title='Export CSV' onClick={() => exportCsv(filtered)}>
            <IconDownload className='h-5 w-5' />
            <span className='ml-1'>CSV</span>
          </IconBtn>
          <IconBtn title='Match all' onClick={matchAll}>
            <IconChecks className='h-5 w-5' />
            <span className='ml-1'>Match all</span>
          </IconBtn>
        </div>
      </div>

      <div className='grid grid-cols-1 md:grid-cols-3 gap-3'>
        <div className='flex flex-col'>
          <label className='text-sm text-gray-600'>Status</label>
          <select
            className='mt-1 rounded border-gray-300'
            value={status}
            onChange={(e: React.ChangeEvent<HTMLSelectElement>) =>
              setStatus(e.target.value as 'ALL' | MatchStatus)
            }
          >
            <option value='ALL'>All</option>
            <option value='PENDING'>Pending</option>
            <option value='MATCHED'>Matched</option>
            <option value='UNMATCHED'>Unmatched</option>
          </select>
        </div>
        <div className='flex flex-col'>
          <label className='text-sm text-gray-600'>Month</label>
          <input
            type='month'
            className='mt-1 rounded border-gray-300'
            value={month}
            onChange={e => setMonth(e.target.value)}
          />
        </div>
      </div>

      <RenderDataTableTaxation
        title='Matching — Input Tax Invoices'
        data={filtered as Row[]}
        columns={cols}
        isLoading={false}
        toolbarButtons={[
          { key: 'create', show: false },
          { key: 'print', show: false },
        ]}
        sectionOrder={['columns', 'search']}
      />

      <Transition appear show={!!preview} as={Fragment}>
        <Dialog
          as='div'
          className='relative z-50'
          onClose={() => setPreview(null)}
        >
          <Transition.Child
            as={Fragment}
            enter='ease-out duration-300'
            enterFrom='opacity-0'
            enterTo='opacity-100'
            leave='ease-in duration-200'
            leaveFrom='opacity-100'
            leaveTo='opacity-0'
          >
            <div className='fixed inset-0 bg-black/25' />
          </Transition.Child>

          <div className='fixed inset-0 overflow-y-auto'>
            <div className='flex min-h-full items-center justify-center p-4'>
              <Transition.Child
                as={Fragment}
                enter='ease-out duration-300'
                enterFrom='opacity-0 scale-95'
                enterTo='opacity-100 scale-100'
                leave='ease-in duration-200'
                leaveFrom='opacity-100 scale-100'
                leaveTo='opacity-0 scale-95'
              >
                <Dialog.Panel className='w-full max-w-5xl transform overflow-hidden rounded bg-white p-4 text-left align-middle shadow-xl transition-all'>
                  <div className='flex items-center justify-between'>
                    <Dialog.Title className='text-lg font-medium'>
                      Preview Matching
                    </Dialog.Title>
                    <IconBtn
                      title='Close'
                      onClick={() => setPreview(null)}
                      aria-label='Close'
                    >
                      <IconX className='h-5 w-5' />
                    </IconBtn>
                  </div>

                  {preview && (
                    <div className='mt-4 space-y-4'>
                      <div className='flex items-center gap-2'>
                        <span className='text-sm text-gray-600'>Status:</span>
                        <span className='inline-flex items-center rounded-full bg-indigo-50 px-2 py-0.5 text-xs font-medium text-indigo-700'>
                          {preview.row.matching_status}
                        </span>
                        {preview.row.matched_ref_id && (
                          <span className='text-xs text-gray-500'>
                            Ref: {preview.row.matched_ref_id}
                          </span>
                        )}
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='rounded border p-3'>
                          <h3 className='font-medium mb-2'>ERP</h3>
                          <div className='grid grid-cols-3 gap-2 text-sm'>
                            <div className='text-gray-500'>Invoice</div>
                            <div className='col-span-2'>
                              {preview.row.invoice_number}
                            </div>
                            <div className='text-gray-500'>Date</div>
                            <div className='col-span-2'>
                              {preview.row.invoice_date}
                            </div>
                            <div className='text-gray-500'>Supplier</div>
                            <div className='col-span-2'>
                              {preview.row.supplier_name}
                            </div>
                            <div className='text-gray-500'>NPWP</div>
                            <div className='col-span-2'>
                              {preview.row.supplier_npwp}
                            </div>
                            <div className='text-gray-500'>DPP</div>
                            <div className='col-span-2'>
                              {fmt(preview.row.dpp_total)}
                            </div>
                            <div className='text-gray-500'>VAT</div>
                            <div className='col-span-2'>
                              {fmt(preview.row.vat_total)}
                            </div>
                            <div className='text-gray-500'>Grand</div>
                            <div className='col-span-2'>
                              {fmt(preview.row.grand_total)}
                            </div>
                          </div>
                        </div>

                        <div className='rounded border p-3'>
                          <h3 className='font-medium mb-2'>Registry</h3>
                          <div className='grid grid-cols-3 gap-2 text-sm'>
                            <div className='text-gray-500'>Ref</div>
                            <div className='col-span-2'>
                              {preview.candidate?.ref_id ?? '-'}
                            </div>
                            <div className='text-gray-500'>Invoice</div>
                            <div className='col-span-2'>
                              {preview.candidate?.invoice_number ?? '-'}
                            </div>
                            <div className='text-gray-500'>Date</div>
                            <div className='col-span-2'>
                              {preview.candidate?.invoice_date ?? '-'}
                            </div>
                            <div className='text-gray-500'>NPWP</div>
                            <div className='col-span-2'>
                              {preview.candidate?.supplier_npwp ?? '-'}
                            </div>
                            <div className='text-gray-500'>DPP</div>
                            <div className='col-span-2'>
                              {preview.candidate
                                ? fmt(preview.candidate.dpp_total)
                                : '-'}
                            </div>
                            <div className='text-gray-500'>VAT</div>
                            <div className='col-span-2'>
                              {preview.candidate
                                ? fmt(preview.candidate.vat_total)
                                : '-'}
                            </div>
                            <div className='text-gray-500'>Grand</div>
                            <div className='col-span-2'>
                              {preview.candidate
                                ? fmt(preview.candidate.grand_total)
                                : '-'}
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className='rounded border p-3 text-sm'>
                        <div className='text-gray-600'>Reason</div>
                        <div className='text-gray-800'>
                          {preview.row.matched_reason || '-'}
                        </div>
                      </div>

                      <div className='flex items-center justify-end gap-2'>
                        <IconBtn
                          title='Print'
                          onClick={() =>
                            printPreview(preview.row, preview.candidate)
                          }
                        >
                          <IconPrinter className='h-5 w-5' />
                          <span className='ml-1'>Print</span>
                        </IconBtn>
                        <IconBtn title='Close' onClick={() => setPreview(null)}>
                          <IconX className='h-5 w-5' />
                          <span className='ml-1'>Close</span>
                        </IconBtn>
                      </div>
                    </div>
                  )}
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
