import { CheckCircle, Edit2, Eye, MoreHorizontal, Trash2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import DataTable from '@/components/commons/data-tables';
import { DataTableColumn } from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface TransferRow {
  pkid: number;
  asset_code: string;
  asset_name: string;
  from_department: string;
  to_department: string;
  transfer_date: string;
  transfer_reason: string;
  status: 'pending' | 'approved' | 'transferred' | 'cancelled';
  id?: number;
}

interface TransferTableProps {
  data: TransferRow[];
  isLoading?: boolean;
  onEdit?: (id: number) => void;
  onDelete?: (id: number, name: string) => void;
  onApprove?: (id: number, name: string) => void;
  onView?: (id: number) => void;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  onSearch?: (search: string) => void;
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  canUpdate?: boolean;
  canDelete?: boolean;
}

const getStatusConfig = (status: string) => {
  const config: Record<
    string,
    {
      variant: 'success' | 'warning' | 'secondary' | 'destructive' | 'outline';
      label: string;
    }
  > = {
    pending: { variant: 'warning', label: 'Pending' },
    approved: { variant: 'secondary', label: 'Approved' },
    transferred: { variant: 'success', label: 'Transferred' },
    cancelled: { variant: 'destructive', label: 'Cancelled' },
  };
  return config[status] || { variant: 'outline', label: status };
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '-';
  try {
    return new Date(dateStr).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return dateStr;
  }
};

export const TransferTable = React.memo(
  ({
    data,
    isLoading,
    onEdit,
    onDelete,
    onApprove,
    onView,
    page = 1,
    perPage = 10,
    onPageChange,
    onPerPageChange,
    onSearch,
    meta,
    canUpdate,
    canDelete,
  }: TransferTableProps) => {
    const { t } = useTranslation();

    const columns = useMemo(
      (): DataTableColumn<TransferRow>[] => [
        {
          accessor: 'asset_code',
          title: t('asset.asset_code'),
          render: (row: TransferRow) => (
            <span className='font-medium text-stone-700 dark:text-stone-300'>
              {row.asset_code}
            </span>
          ),
        },
        {
          accessor: 'asset_name',
          title: t('asset.asset_name'),
          render: (row: TransferRow) => (
            <span className='font-semibold text-stone-900 dark:text-orange-400'>
              {row.asset_name}
            </span>
          ),
        },
        {
          accessor: 'from_department',
          title: t('asset_transfer_item.from_department'),
          render: (row: TransferRow) => (
            <span className='text-sm text-stone-600 dark:text-stone-400'>
              {row.from_department}
            </span>
          ),
        },
        {
          accessor: 'to_department',
          title: t('asset_transfer_item.to_department'),
          render: (row: TransferRow) => (
            <span className='text-sm text-stone-600 dark:text-stone-400'>
              {row.to_department}
            </span>
          ),
        },
        {
          accessor: 'transfer_date',
          title: t('asset_transfer_item.transfer_date'),
          render: (row: TransferRow) => (
            <span className='text-stone-600 dark:text-stone-400'>
              {formatDate(row.transfer_date)}
            </span>
          ),
        },
        {
          accessor: 'status',
          title: t('status'),
          render: (row: TransferRow) => {
            const config = getStatusConfig(row.status);
            return (
              <Badge variant={config.variant} className='capitalize'>
                {config.label}
              </Badge>
            );
          },
        },
        {
          accessor: 'pkid',
          title: t('actions'),
          render: (row: TransferRow) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='ghost'
                  size='sm'
                  className='h-8 w-8 p-0 hover:bg-stone-100 dark:hover:bg-stone-800'
                >
                  <span className='sr-only'>{t('open_menu')}</span>
                  <MoreHorizontal className='h-4 w-4 text-stone-400' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                {onView && (
                  <DropdownMenuItem
                    onClick={() => onView(row.pkid || row.id || 0)}
                    className='cursor-pointer'
                  >
                    <Eye className='mr-2 h-4 w-4 text-stone-500' />
                    {t('view')}
                  </DropdownMenuItem>
                )}
                {canUpdate && (
                  <DropdownMenuItem
                    onClick={() => onEdit?.(row.pkid || row.id || 0)}
                    className='cursor-pointer'
                  >
                    <Edit2 className='mr-2 h-4 w-4 text-amber-600' />
                    {t('edit')}
                  </DropdownMenuItem>
                )}
                {canUpdate && row.status === 'pending' && (
                  <DropdownMenuItem
                    onClick={() =>
                      onApprove?.(
                        row.pkid || row.id || 0,
                        `${row.asset_name} (${row.from_department} -> ${row.to_department})`,
                      )
                    }
                    className='cursor-pointer text-green-600 focus:text-green-600 focus:bg-green-50'
                  >
                    <CheckCircle className='mr-2 h-4 w-4' />
                    {t('approve')}
                  </DropdownMenuItem>
                )}
                {canDelete && row.status !== 'transferred' && (
                  <DropdownMenuItem
                    onClick={() =>
                      onDelete?.(
                        row.pkid || row.id || 0,
                        `${row.asset_name} (${row.from_department} -> ${row.to_department})`,
                      )
                    }
                    className='cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50'
                  >
                    <Trash2 className='mr-2 h-4 w-4' />
                    {t('delete')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          ),
          sticky: 'right',
        },
      ],
      [t, onEdit, onDelete, onApprove, onView, canUpdate, canDelete],
    );

    return (
      <DataTable
        columns={columns}
        data={data || []}
        isLoading={isLoading}
        serverPage={page}
        serverPageSize={perPage}
        onServerPageChange={onPageChange}
        onServerPageSizeChange={onPerPageChange}
        onServerSearch={onSearch}
        serverTotalRecords={meta?.total || 0}
      />
    );
  },
);

TransferTable.displayName = 'TransferTable';

export default TransferTable;
