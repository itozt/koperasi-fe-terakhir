import { Edit as IconEdit } from 'lucide-react';
import {
  Eye as IconEye,
  RefreshCw as IconRefresh,
  Trash as IconTrash,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import Swal from 'sweetalert2';

import type { SerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import { getInvoiceTypeFromSerial, parseDottedSerial } from './utils';

// Decimal string helpers to perform safe arithmetic without BigInt (for older targets)
function decimalSubtract(a: string, b: string): string | null {
  // subtract b from a, both are decimal digit strings, return result without leading zeros
  // assume non-negative result expected; return null if a < b
  const aa = a.replace(/^0+/, '') || '0';
  const bb = b.replace(/^0+/, '') || '0';
  if (aa.length < bb.length || (aa.length === bb.length && aa < bb))
    return null;
  const aDigits = aa.split('').map(c => parseInt(c, 10));
  const bDigits = bb
    .padStart(aa.length, '0')
    .split('')
    .map(c => parseInt(c, 10));
  const res: number[] = new Array(aDigits.length).fill(0);
  let carry = 0;
  for (let i = aDigits.length - 1; i >= 0; --i) {
    let d = aDigits[i] - bDigits[i] - carry;
    if (d < 0) {
      d += 10;
      carry = 1;
    } else {
      carry = 0;
    }
    res[i] = d;
  }
  // join and trim
  const out = res.join('').replace(/^0+/, '') || '0';
  return out;
}

function decimalAddOne(s: string): string {
  const digits = s.split('').map(c => parseInt(c, 10));
  let carry = 1;
  for (let i = digits.length - 1; i >= 0; --i) {
    const sum = digits[i] + carry;
    digits[i] = sum % 10;
    carry = Math.floor(sum / 10);
    if (!carry) break;
  }
  if (carry) digits.unshift(carry);
  return digits.join('');
}

type TableRow = SerialRange & { [key: string]: unknown };

interface IProps {
  data?: SerialRange[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TableRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  deleteFunc?: (row: TableRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TableRow) => void | Promise<void>;
  restoreFunc?: (row: TableRow) => void | Promise<void>;
  onCreate?: () => void;
}

const badge = (st: string) => {
  const cls =
    st === 'AVAILABLE'
      ? 'bg-emerald-100 text-emerald-800'
      : st === 'PARTIALLY_USED'
        ? 'bg-amber-100 text-amber-800'
        : st === 'EXHAUSTED'
          ? 'bg-slate-100 text-slate-800'
          : 'bg-sky-100 text-sky-800';
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {st}
    </span>
  );
};

const VATSerialRangesTable = ({
  data,
  isLoading,
  refetch,
  exportCSV,
  onEditRow,
  onBulkInsert,
  onPrint,
  tableRef: _tableRef,
  deleteFunc,
  hardDeleteFunc,
  restoreFunc,
  onCreate,
}: IProps) => {
  const cols = [
    {
      accessor: 'prefix',
      title: 'Prefix',
      render: (row: TableRow) => {
        const prefFromApi = (row.prefix as string) || '';
        let pref = prefFromApi;
        if (!pref) {
          // fallback derive from start_serial if API doesn't send prefix
          const s = String(row.start_serial || '');
          const parts = s.split('.');
          pref = parts.length >= 2 ? `${parts[0]}.${parts[1]}` : '';
        }
        return (
          <span style={{ minWidth: 90, display: 'inline-block' }}>
            {pref || '—'}
          </span>
        );
      },
    },
    {
      accessor: 'start_serial',
      title: 'Start Serial',
      render: (row: TableRow) => (
        <span style={{ minWidth: 130, display: 'inline-block' }}>
          {row.start_serial as string}
        </span>
      ),
    },
    {
      accessor: 'invoice_type',
      title: 'Invoice Type',
      render: (row: TableRow) => {
        const s = String(row.start_serial || '');
        const t = getInvoiceTypeFromSerial(s);
        return (
          <span style={{ minWidth: 120, display: 'inline-block' }}>
            {t.label}
          </span>
        );
      },
    },
    {
      accessor: 'end_serial',
      title: 'End Serial',
      render: (row: TableRow) => (
        <span style={{ minWidth: 130, display: 'inline-block' }}>
          {row.end_serial as string}
        </span>
      ),
    },
    {
      accessor: 'effective_from',
      title: 'Effective From',
      render: (row: TableRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {(row.effective_from as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'effective_to',
      title: 'Effective To',
      render: (row: TableRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {(row.effective_to as string) || '—'}
        </span>
      ),
    },
    {
      accessor: 'count',
      title: 'Count',
      render: (row: TableRow) => {
        const apiCount =
          typeof row.count === 'number' ? (row.count as number) : undefined;
        let count: number | null = apiCount ?? null;
        if (count == null) {
          // fallback derive if API omitted
          const s = parseDottedSerial(String(row.start_serial || ''));
          const e = parseDottedSerial(String(row.end_serial || ''));
          if (s != null && e != null) {
            // parseDottedSerial now returns digit-strings; use decimal string arithmetic to compute e - s + 1
            const diffStr = decimalSubtract(e, s);
            if (diffStr != null) {
              const diffPlusOne = decimalAddOne(diffStr);
              // convert to number when safely within JS number range
              if (diffPlusOne.length <= 15) {
                const asNum = Number(diffPlusOne);
                count = Number.isFinite(asNum) ? asNum : null;
              } else {
                // too large to represent safely as number in UI
                count = null;
              }
            } else {
              count = null;
            }
          } else {
            count = null;
          }
        }
        return (
          <span
            style={{ minWidth: 90, display: 'inline-block' }}
            className='text-right block'
          >
            {count != null ? new Intl.NumberFormat('id-ID').format(count) : '—'}
          </span>
        );
      },
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: TableRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {badge(String(row.status))}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: 'Notes',
      render: (row: TableRow) => {
        const raw = row.notes as unknown;
        const text =
          typeof raw === 'string'
            ? raw
            : raw != null
              ? JSON.stringify(raw)
              : '';
        return (
          <span
            title={text}
            style={{ minWidth: 200, display: 'inline-block' }}
            className='text-slate-700'
          >
            {text || '—'}
          </span>
        );
      },
    },
    {
      accessor: 'is_deleted',
      title: 'Deleted',
      render: (row: TableRow) => (
        <span style={{ minWidth: 70, display: 'inline-block' }}>
          {row.is_deleted ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: TableRow) => {
        const r = row as SerialRange;
        return (
          <div className='flex items-center gap-1'>
            {!r.is_deleted && (
              <Link
                href={`/taxation/vat/output_invoice/serial_ranges/${r.id}`}
                title='Detail'
                aria-label={`Detail ${r.id}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
              >
                <IconEye className='h-4.5 w-4.5 text-slate-600 dark:text-slate-300' />
              </Link>
            )}
            {!r.is_deleted && (
              <button
                title='Edit'
                aria-label={`Edit ${r.id}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
                onClick={() => onEditRow?.(row)}
              >
                <IconEdit className='h-4.5 w-4.5 text-blue-600 dark:text-blue-400' />
              </button>
            )}
            {!r.is_deleted ? (
              <button
                title='Soft Delete'
                aria-label={`Soft Delete ${r.id}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-900/30 border border-rose-300 dark:border-rose-700'
                onClick={async () => {
                  try {
                    if (!deleteFunc)
                      throw new Error('Delete function not available');
                    const res = await Swal.fire({
                      title: 'Soft Delete?',
                      text: 'Data akan ditandai sebagai deleted.',
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonText: 'Ya, lanjut',
                      cancelButtonText: 'Batal',
                    });
                    if (res.isConfirmed) {
                      await deleteFunc(row);
                      await refetch?.();
                      Swal.fire(
                        'Deleted',
                        'Range ditandai deleted.',
                        'success',
                      );
                    }
                  } catch (err: unknown) {
                    const msg =
                      err && typeof err === 'object' && 'message' in err
                        ? String((err as { message?: string }).message)
                        : 'Soft delete failed';
                    Swal.fire('Error', msg, 'error');
                  }
                }}
              >
                <IconTrash className='h-4.5 w-4.5 text-rose-600 dark:text-rose-400' />
              </button>
            ) : (
              <>
                <button
                  title='Restore'
                  aria-label={`Restore ${r.id}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700'
                  onClick={async () => {
                    try {
                      if (!restoreFunc)
                        throw new Error('Restore function not available');
                      const res = await Swal.fire({
                        title: 'Restore?',
                        text: 'Data akan dikembalikan.',
                        icon: 'question',
                        showCancelButton: true,
                        confirmButtonText: 'Ya, restore',
                        cancelButtonText: 'Batal',
                      });
                      if (res.isConfirmed) {
                        await restoreFunc(row);
                        await refetch?.();
                        Swal.fire('Restored', 'Range dipulihkan.', 'success');
                      }
                    } catch (err: unknown) {
                      const msg =
                        err && typeof err === 'object' && 'message' in err
                          ? String((err as { message?: string }).message)
                          : 'Restore failed';
                      Swal.fire('Error', msg, 'error');
                    }
                  }}
                >
                  <IconRefresh className='h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400' />
                </button>
                <button
                  title='Hard Delete'
                  aria-label={`Hard Delete ${r.id}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-400 dark:border-rose-600'
                  onClick={async () => {
                    try {
                      if (!hardDeleteFunc)
                        throw new Error('Hard delete function not available');
                      const res = await Swal.fire({
                        title: 'Hard Delete?',
                        text: 'Data akan dihapus permanen!',
                        icon: 'warning',
                        showCancelButton: true,
                        confirmButtonText: 'Ya, hapus',
                        cancelButtonText: 'Batal',
                      });
                      if (res.isConfirmed) {
                        await hardDeleteFunc(row);
                        await refetch?.();
                        Swal.fire(
                          'Removed',
                          'Range dihapus permanen.',
                          'success',
                        );
                      }
                    } catch (err: unknown) {
                      const msg =
                        err && typeof err === 'object' && 'message' in err
                          ? String((err as { message?: string }).message)
                          : 'Hard delete failed';
                      Swal.fire('Error', msg, 'error');
                    }
                  }}
                >
                  <IconTrash className='h-4.5 w-4.5 text-rose-700 dark:text-rose-500' />
                </button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <RenderDataTableTaxation<TableRow>
      title='Invoice Serial Ranges'
      data={(data || []) as TableRow[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      exportCSV={exportCSV}
      toolbarButtons={[
        { key: 'create', show: false, onClick: onCreate },
        { key: 'bulk-insert', show: false, onClick: onBulkInsert },
        { key: 'print', show: false, onClick: onPrint },
        { key: 'export-txt', show: false },
        { key: 'export-csv', show: false },
        {
          key: 'bulk',
          show: false,
          label: 'Bulk Insert',
          onClick: onBulkInsert,
        },
      ]}
      sectionOrder={['toolbar', 'columns', 'search']}
      primaryKeyField='id'
      detailPath='/taxation/vat/output_invoice/serial_ranges'
    />
  );
};

export default VATSerialRangesTable;
