import { CheckCircle, Eye, MoreHorizontal, Pencil, Trash2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

import RenderDataTable from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

// ============================================================================
// TYPES
// ============================================================================

export interface StockTakeData {
  id: number;
  title: string;
  stock_take_date: string;
  stock_take_by: string;
  condition_of_assets: string;
  description: string;
  expected_quantity: number;
  actual_quantity: number;
  variance: number;
  status: string;
  asset_id: number;
  asset?: {
    name: string;
    code_of_asset: string;
  };
}

interface TableProps {
  data: StockTakeData[];
  isLoading: boolean;
  page: number;
  perPage: number;
  totalRecords: number;
  onPageChange: (page: number) => void;
  onPerPageChange: (perPage: number) => void;
  onSearch: (search: string) => void;
  onView: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onApprove: (id: number) => void;
  refetch: () => void;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const formatDate = (date: string) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
};

const getStatusConfig = (status: string) => {
  const s = status?.toUpperCase();
  switch (s) {
    case 'DRAFT':
    case 'PENDING':
      return { variant: 'warning' as const, label: status };
    case 'APPROVED':
    case 'COMPLETED':
      return { variant: 'success' as const, label: status };
    case 'CANCELLED':
      return { variant: 'destructive' as const, label: status };
    default:
      return { variant: 'outline' as const, label: status || 'Unknown' };
  }
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const StockTakeTable: React.FC<TableProps> = ({
  data,
  isLoading,
  page,
  perPage,
  totalRecords,
  onPageChange,
  onPerPageChange,
  onSearch,
  onView,
  onEdit,
  onDelete,
  onApprove,
}) => {
  const { t } = useTranslation();

  const columns = useMemo(
    () => [
      {
        accessor: 'title',
        title: t('asset_stock_take.title') || 'Title',
        render: (row: StockTakeData) => (
          <span className='font-semibold text-stone-900 dark:text-stone-100'>
            {row.title}
          </span>
        ),
      },
      {
        accessor: 'asset',
        title: t('asset.asset') || 'Asset',
        render: (row: StockTakeData) => (
          <div className='flex flex-col'>
            <span className='font-medium text-stone-900 dark:text-stone-100'>
              {row.asset?.name || '-'}
            </span>
            <span className='text-xs text-stone-500'>
              {row.asset?.code_of_asset || '-'}
            </span>
          </div>
        ),
      },
      {
        accessor: 'stock_take_date',
        title: t('asset_stock_take.date') || 'Date',
        render: (row: StockTakeData) => (
          <span className='text-stone-700 dark:text-stone-300'>
            {formatDate(row.stock_take_date)}
          </span>
        ),
      },
      {
        accessor: 'actual_quantity',
        title: t('asset_stock_take.actual_quantity') || 'Actual',
        render: (row: StockTakeData) => (
          <span className='text-stone-700 dark:text-stone-300'>
            {row.actual_quantity}
          </span>
        ),
      },
      {
        accessor: 'variance',
        title: t('asset_stock_take.variance') || 'Var',
        render: (row: StockTakeData) => {
          const varVal = Number(row.variance) || 0;
          return (
            <span
              className={cn(
                'font-medium',
                varVal > 0
                  ? 'text-green-600'
                  : varVal < 0
                    ? 'text-red-600'
                    : 'text-stone-500',
              )}
            >
              {varVal > 0 ? `+${varVal}` : varVal}
            </span>
          );
        },
      },
      {
        accessor: 'status',
        title: t('status'),
        render: (row: StockTakeData) => {
          const config = getStatusConfig(row.status);
          return (
            <Badge variant={config.variant} className='rounded-full px-3'>
              {config.label}
            </Badge>
          );
        },
      },
      {
        accessor: 'actions',
        title: t('actions'),
        width: 80,
        sticky: 'right' as const,
        render: (row: StockTakeData) => {
          const isPending = row.status?.toLowerCase() === 'pending';

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreHorizontal className='h-4 w-4 text-stone-500' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => onView(row.id)}>
                  <Eye className='mr-2 h-4 w-4 text-blue-600' />
                  {t('view')}
                </DropdownMenuItem>

                {isPending && (
                  <>
                    <DropdownMenuSeparator />

                    <DropdownMenuItem onClick={() => onApprove(row.id)}>
                      <CheckCircle className='mr-2 h-4 w-4 text-green-600' />
                      {t('approve')}
                    </DropdownMenuItem>

                    <DropdownMenuItem onClick={() => onEdit(row.id)}>
                      <Pencil className='mr-2 h-4 w-4 text-orange-600' />
                      {t('edit')}
                    </DropdownMenuItem>

                    <DropdownMenuSeparator />

                    <DropdownMenuItem
                      onClick={() => onDelete(row.id)}
                      className='text-red-600 focus:text-red-700'
                    >
                      <Trash2 className='mr-2 h-4 w-4' />
                      {t('delete')}
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [t, onView, onEdit, onDelete, onApprove],
  );

  return (
    <div className='overflow-hidden rounded-md border border-stone-200 dark:border-stone-700'>
      <RenderDataTable
        data={data}
        columns={columns}
        isLoading={isLoading}
        paginationMode='server'
        serverTotalRecords={totalRecords}
        serverPage={page}
        serverPageSize={perPage}
        onServerPageChange={onPageChange}
        onServerPageSizeChange={onPerPageChange}
        onServerSearch={onSearch}
      />
    </div>
  );
};

export default StockTakeTable;
