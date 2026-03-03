import {
  Edit as IconEdit,
  Eye as IconEye,
  RefreshCw as IconRefresh,
  Trash as IconTrash,
} from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { OutputTaxInvoiceEntity } from '@/hooks/taxation/vat/output_invoice/draft/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

type TableRow = OutputTaxInvoiceEntity & { [key: string]: unknown };

interface IProps {
  data?: OutputTaxInvoiceEntity[];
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

const badge = (st?: string, desc?: string) => {
  const s = st || '';
  const cls =
    s === 'DRAFT'
      ? 'bg-amber-100 text-amber-800'
      : s === 'POSTED'
        ? 'bg-emerald-100 text-emerald-800'
        : s === 'CANCELLED'
          ? 'bg-rose-100 text-rose-800'
          : 'bg-slate-100 text-slate-800';
  return (
    <span
      className={`inline-block rounded px-2 py-0.5 text-[11px] font-semibold ${cls}`}
      title={desc || s}
    >
      {s || '—'}
    </span>
  );
};

const OutputTaxInvoiceDraftTable = ({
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
  const { t } = getTranslation();

  // Removed monetary & date helpers; minimal columns do not require them.

  const cols = [
    {
      accessor: 'invoice_number',
      title: t('invoice_number') || 'Invoice Number',
      render: (row: TableRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.invoice_number as string}
        </span>
      ),
    },
    {
      accessor: 'upload_status',
      title: t('upload_status') || 'Upload Status',
      render: (row: TableRow) => {
        type UploadStatusRel = {
          id: string;
          code: string;
          category: string;
          description: string;
        };
        const us = row.upload_status_info as UploadStatusRel | undefined;
        // upload_status should be a primitive string per API contract; defensively handle if it's not.
        const raw = row.upload_status as unknown;
        const code = (typeof raw === 'string' && raw) || (us && us.code) || '';
        return (
          <span style={{ minWidth: 110, display: 'inline-block' }}>
            {badge(code, us?.description)}
          </span>
        );
      },
    },
    {
      accessor: 'payment_status',
      title: t('payment_status') || 'Payment Status',
      render: (row: TableRow) => {
        type Rel = { data?: { payment_status?: unknown } } | undefined;
        const invRel: Rel = row.relatedSalesInvoice as Rel;
        const dpRel: Rel = row.relatedSalesDownPaymentInvoice as Rel;
        const raw = invRel?.data?.payment_status ?? dpRel?.data?.payment_status;
        const ps = raw == null ? '' : String(raw);
        return (
          <span style={{ minWidth: 120, display: 'inline-block' }}>
            {ps ? (
              <span className='inline-block rounded bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-700'>
                {String(ps)}
              </span>
            ) : (
              '—'
            )}
          </span>
        );
      },
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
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
      title: t('action') || 'Actions',
      render: (row: TableRow) => {
        const r = row as OutputTaxInvoiceEntity;
        return (
          <div className='flex items-center gap-1'>
            {!r.is_deleted && (
              <Link
                href={`/taxation/vat/output_invoice/draft/${r.id}`}
                title='Detail'
                aria-label={`Detail ${r.invoice_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
              >
                <IconEye className='h-4.5 w-4.5 text-slate-600 dark:text-slate-300' />
              </Link>
            )}
            {!r.is_deleted && (
              <button
                title='Edit'
                aria-label={`Edit ${r.invoice_number}`}
                className='h-7 w-7 flex items-center justify-center rounded hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-300 dark:border-slate-600'
                onClick={() => onEditRow?.(row)}
              >
                <IconEdit className='h-4.5 w-4.5 text-blue-600 dark:text-blue-400' />
              </button>
            )}
            {!r.is_deleted ? (
              <button
                title='Soft Delete'
                aria-label={`Soft delete ${r.invoice_number}`}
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
                  aria-label={`Restore ${r.invoice_number}`}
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
                  aria-label={`Hard delete ${r.invoice_number}`}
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
      title={t('output_tax_invoices_draft') || 'Output Tax Invoices (Draft)'}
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
      ]}
      sectionOrder={['toolbar', 'columns', 'search']}
      primaryKeyField='id'
      detailPath='/taxation/vat/output_invoice/draft'
    />
  );
};

export default OutputTaxInvoiceDraftTable;
