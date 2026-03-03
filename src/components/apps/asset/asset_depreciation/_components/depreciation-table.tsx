'use client';

import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { DataTableColumn } from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';

// ============================================================================
// TYPES
// ============================================================================

export interface AssetDepreciationInfo {
  id: number;
  year: number;
  monthly_depreciation: number;
  annual_depreciation: number;
  accumulated_depreciation: number;
  book_value: number;
  asset_id: number;
  asset?: {
    id: number;
    name: string;
    code_of_asset: string;
    type_of_asset: string;
    price: number;
    quantity: number;
    total_price: number;
    status: string;
    supplier: string;
    description: string;
  };
}

interface DepreciationTableProps {
  data: AssetDepreciationInfo[];
  isLoading: boolean;
  page: number;
  perPage: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  onSearch: (query: string) => void;
  onSort: (key: string, direction: 'asc' | 'desc') => void;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatCurrency = (value: number | undefined) => {
  if (value === undefined || value === null) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

// ============================================================================
// TABLE COLUMNS
// ============================================================================

function useColumns(): DataTableColumn<AssetDepreciationInfo>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'asset.code_of_asset',
        title: t('code'),
        sortable: true,
        width: 120,
        render: row => (
          <span className='font-medium text-stone-700 dark:text-stone-300'>
            {row.asset?.code_of_asset || '-'}
          </span>
        ),
      },
      {
        accessor: 'asset.name',
        title: t('asset_name'),
        sortable: true,
        width: 200,
        render: row => (
          <span className='font-semibold text-stone-900 dark:text-orange-400'>
            {row.asset?.name || '-'}
          </span>
        ),
      },
      {
        accessor: 'asset.type_of_asset',
        title: t('asset_type'),
        sortable: false,
        width: 130,
        render: row => row.asset?.type_of_asset || '-',
      },
      {
        accessor: 'year',
        title: t('year'),
        sortable: true,
        width: 100,
        render: row => (
          <span className='text-center font-medium'>{row.year}</span>
        ),
      },
      {
        accessor: 'monthly_depreciation',
        title: t('monthly_depreciation_short'),
        sortable: true,
        width: 150,
        render: row => (
          <div className='w-full text-right font-medium'>
            {formatCurrency(row.monthly_depreciation)}
          </div>
        ),
      },
      {
        accessor: 'annual_depreciation',
        title: t('annual_depreciation'),
        sortable: true,
        width: 150,
        render: row => (
          <div className='w-full text-right font-medium'>
            {formatCurrency(row.annual_depreciation)}
          </div>
        ),
      },
      {
        accessor: 'accumulated_depreciation',
        title: t('accumulated_depreciation'),
        sortable: true,
        width: 180,
        render: row => (
          <div className='w-full text-right font-medium text-blue-600 dark:text-blue-400'>
            {formatCurrency(row.accumulated_depreciation)}
          </div>
        ),
      },
      {
        accessor: 'book_value',
        title: t('book_value'),
        sortable: true,
        width: 150,
        render: row => (
          <div className='w-full text-right font-medium text-green-600 dark:text-green-400'>
            {formatCurrency(row.book_value)}
          </div>
        ),
      },
    ],
    [t],
  );
}

// ============================================================================
// TABLE COMPONENT
// ============================================================================

const DepreciationTable: React.FC<DepreciationTableProps> = ({
  data,
  isLoading,
  page,
  perPage,
  totalRecords,
  onPageChange,
  onPerPageChange,
  onSearch,
  onSort,
  sortBy,
  sortOrder,
}) => {
  const columns = useColumns();

  return (
    <div className='overflow-hidden rounded-lg border border-stone-200 dark:border-stone-700'>
      <RenderDataTable<AssetDepreciationInfo>
        columns={columns}
        data={data}
        isLoading={isLoading}
        paginationMode='server'
        serverPage={page}
        serverPageSize={perPage}
        serverTotalRecords={totalRecords}
        onServerPageChange={onPageChange}
        onServerPageSizeChange={onPerPageChange}
        onServerSearch={onSearch}
        onServerSortChange={onSort}
        serverSortBy={sortBy}
        serverSortOrder={sortOrder}
      />
    </div>
  );
};

export default DepreciationTable;
