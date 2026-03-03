'use client';

import { format } from 'date-fns';
import { CheckCircle, Edit2, Eye, MoreHorizontal, Trash } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { NumericFormat } from 'react-number-format';

import RenderDataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
// ============================================================================
// TYPES
// ============================================================================

export interface RevaluationData {
  id: number;
  title: string;
  revaluation_amount: number;
  revaluation_date: string;
  revaluation_year: number;
  description: string;
  status: string;
  asset_id: number;
  asset?: {
    code_of_asset: string;
    name: string;
    type_of_asset: string;
  };
}

interface TableProps {
  data: RevaluationData[];
  isLoading: boolean;
  onEdit: (id: number | string) => void;
  onView: (id: number | string) => void;
  onDelete: (id: number | string, name?: string) => void;
  onApprove?: (id: number | string, name?: string) => void;
  page: number;
  perPage: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  onSearch: (search: string) => void;
  meta?: {
    total: number;
    last_page: number;
    current_page: number;
    per_page: number;
  } | null;
  canUpdate?: boolean;
  canDelete?: boolean;
}

// ============================================================================
// HELPERS
// ============================================================================

const formatCurrency = (amount: number | undefined) => {
  if (amount === undefined || amount === null) return '-';
  return (
    <NumericFormat
      value={amount}
      displayType='text'
      thousandSeparator='.'
      decimalSeparator=','
      prefix='Rp '
    />
  );
};

const formatDate = (dateString: string | undefined) => {
  if (!dateString) return '-';
  try {
    return format(new Date(dateString), 'dd MMM yyyy');
  } catch {
    return dateString;
  }
};

// ============================================================================
// COMPONENT
// ============================================================================

const RevaluationTable: React.FC<TableProps> = ({
  data,
  isLoading,
  onEdit,
  onView,
  onDelete,
  onApprove,
  page,
  perPage,
  onPageChange,
  onPerPageChange,
  onSearch,
  meta,
  canUpdate,
  canDelete,
}) => {
  const { t } = useTranslation();

  const columns = useMemo(
    () => [
      {
        accessor: 'title',
        title: t('asset_revaluation_title') || 'Title',
        render: (row: RevaluationData) => (
          <span className='font-semibold text-stone-900 dark:text-stone-100'>
            {row.title}
          </span>
        ),
      },
      {
        accessor: 'asset.name',
        title: t('asset_name'),
        render: (row: RevaluationData) => (
          <div className='flex flex-col'>
            <span className='font-medium text-stone-700 dark:text-stone-300'>
              {row.asset?.name || '-'}
            </span>
            <span className='text-[10px] text-stone-500 dark:text-stone-400 font-mono'>
              {row.asset?.code_of_asset || '-'}
            </span>
          </div>
        ),
      },
      {
        accessor: 'revaluation_date',
        title: t('asset_revaluation_date'),
        render: (row: RevaluationData) => (
          <span className='text-stone-700 dark:text-stone-300 font-medium'>
            {formatDate(row.revaluation_date)}
          </span>
        ),
      },
      {
        accessor: 'revaluation_amount',
        title: t('asset_revaluation_new_book_value'),
        render: (row: RevaluationData) => (
          <div className='text-right w-full font-semibold text-orange-600 dark:text-orange-400'>
            {formatCurrency(row.revaluation_amount)}
          </div>
        ),
      },
      {
        accessor: 'status',
        title: t('status'),
        render: (row: RevaluationData) => {
          const status = row.status?.toLowerCase();
          const badgeClass =
            status === 'approved'
              ? 'bg-green-100 text-green-700 border-green-200'
              : status === 'pending'
                ? 'bg-yellow-100 text-yellow-700 border-yellow-200'
                : 'bg-stone-100 text-stone-700 border-stone-200';

          return (
            <span
              className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badgeClass} uppercase`}
            >
              {row.status}
            </span>
          );
        },
      },
      {
        accessor: 'actions',
        title: t('actions'),
        sticky: 'right' as const,
        render: (row: RevaluationData) => {
          const isPending = row.status?.toLowerCase() === 'pending';
          const targetId = row.id;
          const targetName = row.title;

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreHorizontal className='h-4 w-4 text-stone-500' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-[160px]'>
                <DropdownMenuItem onClick={() => onView(targetId)}>
                  <Eye className='mr-2 h-4 w-4 text-stone-500' />
                  {t('view')}
                </DropdownMenuItem>

                {canUpdate && isPending && (
                  <DropdownMenuItem onClick={() => onEdit(targetId)}>
                    <Edit2 className='mr-2 h-4 w-4 text-orange-500' />
                    {t('edit')}
                  </DropdownMenuItem>
                )}

                {onApprove && isPending && (
                  <DropdownMenuItem
                    onClick={() => onApprove(targetId, targetName)}
                  >
                    <CheckCircle className='mr-2 h-4 w-4 text-green-600' />
                    {t('approve')}
                  </DropdownMenuItem>
                )}

                {canDelete && isPending && (
                  <DropdownMenuItem
                    className='text-red-600 focus:text-red-600'
                    onClick={() => onDelete(targetId, targetName)}
                  >
                    <Trash className='mr-2 h-4 w-4' />
                    {t('delete')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [t, canUpdate, canDelete, onEdit, onDelete, onApprove, onView],
  );

  return (
    <RenderDataTable
      data={data}
      columns={columns}
      isLoading={isLoading}
      paginationMode='server'
      serverTotalRecords={meta?.total || 0}
      serverPage={page || 1}
      serverPageSize={perPage || 10}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPerPageChange}
      onServerSearch={onSearch}
      onEditRow={(row: RevaluationData) => onView(row.id)}
    />
  );
};

export default RevaluationTable;
