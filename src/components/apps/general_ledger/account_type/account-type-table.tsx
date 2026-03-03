'use client';

import { Eye } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountType } from '@/hooks/general_ledger/new/account_type/types';

import type {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';

// ============================================================================
// TYPES
// ============================================================================

interface AccountTypeTableProps {
  data: AccountType[];
  isLoading: boolean;
  onOpenDetail: (item: AccountType) => void;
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
  onOpenDetail: (item: AccountType) => void,
): DataTableColumn<AccountType>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'id',
        title: t('code'),
        sortable: true,
        render: row => (
          <span className='font-mono font-semibold text-stone-700 dark:text-orange-400'>
            {row.id}
          </span>
        ),
      },
      {
        accessor: 'name_id',
        title: t('name'),
        sortable: true,
        render: row => (
          <span className='font-medium text-stone-900 dark:text-stone-100'>
            {row.name_id}
          </span>
        ),
      },
      {
        accessor: 'normal_balance',
        title: t('normal_balance'),
        sortable: true,
        render: row => (
          <span className='inline-flex items-center rounded-md bg-stone-100 px-2 py-1 text-xs font-medium text-stone-600 dark:bg-stone-800 dark:text-stone-400'>
            {t(row.normal_balance.toLowerCase())}
          </span>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: row => <ActionButton row={row} onDetail={onOpenDetail} />,
      },
    ],
    [t, onOpenDetail],
  );
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface ActionButtonProps {
  row: AccountType;
  onDetail: (item: AccountType) => void;
}

function ActionButton({ row, onDetail }: ActionButtonProps) {
  const { t } = useTranslation();

  return (
    <Button
      variant='ghost'
      size='sm'
      onClick={() => onDetail(row)}
      className='h-8 gap-2'
    >
      <Eye className='h-4 w-4' />
      {t('view_details')}
    </Button>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const AccountTypeTable: React.FC<AccountTypeTableProps> = ({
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
    <RenderDataTable<AccountType>
      data={data}
      columns={columns}
      isLoading={isLoading}
      primaryKeyField='id'
      paginationMode='server'
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSearch={onServerSearch}
      onServerSortChange={onServerSortChange}
      serverSortBy={serverSortBy}
      serverSortOrder={serverSortOrder}
      enableRowSelection={false}
      sectionOrder={['search', 'columns', 'rightSection']}
      meta={meta}
    />
  );
};

export default AccountTypeTable;
