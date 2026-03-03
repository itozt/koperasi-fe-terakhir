import {
  Edit as IconEdit,
  Eye as IconEye,
  RefreshCw as IconRefresh,
  Trash as IconTrash,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import Swal from 'sweetalert2';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

import type { InvoiceSerialNumber } from '../component-vat-serial-number-list';

type TableRow = InvoiceSerialNumber & { [key: string]: unknown };

interface IProps {
  data?: InvoiceSerialNumber[];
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
      ? 'bg-sky-100 text-sky-800'
      : st === 'RESERVED'
        ? 'bg-amber-100 text-amber-800'
        : st === 'USED'
          ? 'bg-emerald-100 text-emerald-800'
          : 'bg-rose-100 text-rose-800';
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
    >
      {st}
    </span>
  );
};

const VATSerialNumberListTable = ({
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
  const formatDate = (val: unknown) => {
    if (!val) return '-';
    try {
      if (val instanceof Date) return val.toISOString().substring(0, 10);
      const s = String(val);
      if (/^\d{4}-\d{2}-\d{2}/.test(s)) return s.substring(0, 10);
      const d = new Date(s);
      if (!isNaN(d.getTime())) return d.toISOString().substring(0, 10);
      return s;
    } catch {
      return String(val);
    }
  };

  const cols = [
    {
      accessor: 'serial_number',
      title: 'Serial',
      render: (row: TableRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.serial_number as string}
        </span>
      ),
    },
    {
      accessor: 'range_id',
      title: 'Range',
      render: (row: TableRow) => (
        <span style={{ minWidth: 200, display: 'inline-block' }}>
          {row.range
            ? `${row.range.start_serial} - ${row.range.end_serial}`
            : (row.range_id as string)}
        </span>
      ),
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
      accessor: 'reserved_at',
      title: 'Reserved At',
      render: (row: TableRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {formatDate(row.reserved_at)}
        </span>
      ),
    },
    {
      accessor: 'used_at',
      title: 'Used At',
      render: (row: TableRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {formatDate(row.used_at)}
        </span>
      ),
    },
    {
      accessor: 'invoice_id',
      title: 'Invoice',
      render: (row: TableRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {(row.invoice_id as string) || '-'}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: 'Notes',
      render: (row: TableRow) => (
        <span
          title={(row.notes as string) || ''}
          style={{ minWidth: 200, display: 'inline-block' }}
          className='text-slate-700'
        >
          {(row.notes as string) || '—'}
        </span>
      ),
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
        const r = row as InvoiceSerialNumber;
        return (
          <div className='flex items-center gap-1'>
            {!r.is_deleted && (
              <Link
                href={`/taxation/vat/output_invoice/serial_number_list/${r.id}`}
                title='Detail'
                aria-label={`Detail ${r.serial_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
              >
                <IconEye className='h-4.5 w-4.5 text-slate-600 dark:text-slate-300' />
              </Link>
            )}
            {!r.is_deleted && (
              <button
                title='Edit'
                aria-label={`Edit ${r.serial_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
                onClick={() => onEditRow?.(row)}
              >
                <IconEdit className='h-4.5 w-4.5 text-blue-600 dark:text-blue-400' />
              </button>
            )}
            {!r.is_deleted ? (
              <button
                title='Soft Delete'
                aria-label={`Soft delete ${r.serial_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-50 dark:hover:bg-rose-900/30 border border-rose-300 dark:border-rose-700'
                onClick={async () => {
                  if (!deleteFunc) return;
                  const res = await Swal.fire({
                    title: 'Soft Delete?',
                    text: 'Data akan ditandai sebagai deleted.',
                    icon: 'warning',
                    showCancelButton: true,
                    confirmButtonText: 'Ya, lanjut',
                    cancelButtonText: 'Batal',
                  });
                  if (res.isConfirmed) await deleteFunc(row);
                }}
              >
                <IconTrash className='h-4.5 w-4.5 text-rose-600 dark:text-rose-400' />
              </button>
            ) : (
              <>
                <button
                  title='Restore'
                  aria-label={`Restore ${r.serial_number}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-emerald-50 dark:hover:bg-emerald-900/30 border border-emerald-300 dark:border-emerald-700'
                  onClick={async () => {
                    if (!restoreFunc) return;
                    const res = await Swal.fire({
                      title: 'Restore?',
                      text: 'Data akan dikembalikan.',
                      icon: 'question',
                      showCancelButton: true,
                      confirmButtonText: 'Ya, restore',
                      cancelButtonText: 'Batal',
                    });
                    if (res.isConfirmed) await restoreFunc(row);
                  }}
                >
                  <IconRefresh className='h-4.5 w-4.5 text-emerald-600 dark:text-emerald-400' />
                </button>
                <button
                  title='Hard Delete'
                  aria-label={`Hard delete ${r.serial_number}`}
                  className='h-7 w-7 flex items-center justify-center rounded hover:bg-rose-100 dark:hover:bg-rose-900/40 border border-rose-400 dark:border-rose-600'
                  onClick={async () => {
                    if (!hardDeleteFunc) return;
                    const res = await Swal.fire({
                      title: 'Hard Delete?',
                      text: 'Data akan dihapus permanen!',
                      icon: 'warning',
                      showCancelButton: true,
                      confirmButtonText: 'Ya, hapus',
                      cancelButtonText: 'Batal',
                    });
                    if (res.isConfirmed) await hardDeleteFunc(row);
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
      title='Invoice Serial Numbers'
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
      detailPath='/taxation/vat/output_invoice/serial_number_list'
    />
  );
};

export default VATSerialNumberListTable;
