'use client';

import { Eye } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { Currency } from '@/hooks/general_ledger/new/currency/types';

import type {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';

// ============================================================================
// TYPES
// ============================================================================

interface CurrencyTableProps {
  data: Currency[];
  isLoading: boolean;
  onOpenDetail: (item: Currency) => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSearch: (query: string) => void;
  onServerSortChange: (field: string, direction: 'asc' | 'desc') => void;
  serverSortBy?: string;
  serverSortOrder?: 'asc' | 'desc';
  meta?: ApiResponseMeta;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenDetail: (item: Currency) => void,
): DataTableColumn<Currency>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'code',
        title: t('code'),
        sortable: true,
        render: row => (
          <span className='font-mono text-sm font-bold text-orange-600 dark:text-orange-400'>
            {row.code}
          </span>
        ),
      },
      {
        accessor: 'name',
        title: t('name'),
        sortable: true,
        render: row => (
          <span className='text-sm font-semibold text-stone-800 dark:text-stone-50'>
            {row.name}
          </span>
        ),
      },
      {
        accessor: 'symbol',
        title: t('symbol'),
        render: row => (
          <span className='font-mono text-sm font-bold text-stone-600 dark:text-stone-200'>
            {row.symbol || '-'}
          </span>
        ),
      },
      {
        accessor: 'is_base_currency',
        title: t('is_base_currency'),
        render: row => (
          <span
            className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-xs font-bold ${
              row.is_base_currency
                ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200'
                : 'bg-stone-50 text-stone-500 dark:bg-stone-800/50 dark:text-stone-400'
            }`}
          >
            {row.is_base ? t('yes') : t('no')}
          </span>
        ),
      },
      {
        accessor: 'is_active',
        title: t('is_active'),
        render: row => (
          <span
            className={`inline-flex items-center justify-center rounded-md px-2.5 py-1 text-xs font-bold ${
              row.is_active
                ? 'bg-green-100 text-green-800 dark:bg-green-900/40 dark:text-green-200'
                : 'bg-red-100 text-red-800 dark:bg-red-900/40 dark:text-red-200'
            }`}
          >
            {row.is_active ? t('active') : t('inactive')}
          </span>
        ),
      },
      {
        accessor: 'updated_at',
        title: t('last_updated'),
        sortable: true,
        render: row => (
          <span className='text-xs font-medium text-stone-600 dark:text-stone-400'>
            {row.updated_at
              ? new Date(row.updated_at).toLocaleDateString()
              : '-'}
          </span>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: row => (
          <Button
            size='sm'
            variant='ghost'
            onClick={() => onOpenDetail(row)}
            className='h-8 gap-2 font-semibold text-orange-600 hover:bg-orange-50 hover:text-orange-700 dark:text-orange-400 dark:hover:bg-orange-900/20 dark:hover:text-orange-300'
          >
            <Eye className='h-4 w-4' />
            {t('view_details')}
          </Button>
        ),
      },
    ],
    [onOpenDetail, t],
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CurrencyTable: React.FC<CurrencyTableProps> = ({
  data,
  isLoading,
  onOpenDetail,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSearch,
  onServerSortChange,
  serverSortBy,
  serverSortOrder,
  meta,
}) => {
  const columns = useColumns(onOpenDetail);

  return (
    <RenderDataTable<Currency>
      data={data}
      columns={columns}
      isLoading={isLoading}
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSearch={onServerSearch}
      onServerSortChange={onServerSortChange}
      serverSortBy={serverSortBy}
      serverSortOrder={serverSortOrder}
      paginationMode='server'
      meta={meta}
      enableRowSelection={false}
    />
  );
};

export default CurrencyTable;
