import { CheckCircle, Edit2, Eye, Trash2 } from 'lucide-react';
import { MoreHorizontal } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { DataTableColumn } from '@/components/commons/data-tables';
import RenderDataTable, {
  ApiResponseMeta,
} from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

export interface DisposalData {
  pkid: string;
  id: string;
  asset_id: string;
  asset: {
    code_of_asset: string;
    name: string;
    type_of_asset: string;
  };
  disposal_date: string;
  disposal_reason: string;
  selling_price: number;
  status: 'pending' | 'approved' | 'disposed' | 'cancelled';
}

interface TableProps {
  data?: DisposalData[];
  meta?: ApiResponseMeta;
  isLoading?: boolean;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (pageSize: number) => void;
  onSearch?: (search: string) => void;
  onSortChange?: (sortBy: string, sortOrder: string) => void;
  onEdit?: (id: string | number) => void;
  onDelete?: (id: string | number, name: string) => void;
  onApprove?: (id: string | number) => void;
  onView?: (id: string | number) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  canApprove?: boolean;
}

const formatCurrency = (value: number | string | null | undefined): string => {
  if (value === null || value === undefined) return '-';
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(num);
};

const formatDate = (date: string | null | undefined): string => {
  if (!date) return '-';
  try {
    return new Date(date).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
  } catch {
    return date;
  }
};

const getStatusConfig = (
  status: string,
): {
  color: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline';
  label: string;
} => {
  switch (status?.toLowerCase()) {
    case 'pending':
      return { color: 'warning', label: 'Pending' };
    case 'approved':
      return { color: 'secondary', label: 'Approved' };
    case 'disposed':
      return { color: 'success', label: 'Disposed' };
    case 'cancelled':
      return { color: 'destructive', label: 'Cancelled' };
    default:
      return { color: 'outline', label: status || 'Unknown' };
  }
};

const useColumns = (
  onEdit?: (id: string | number) => void,
  onDelete?: (id: string | number, name: string) => void,
  onApprove?: (id: string | number) => void,
  canUpdate?: boolean,
  canDelete?: boolean,
  canApprove?: boolean,
  onView?: (id: string | number) => void,
): DataTableColumn<DisposalData>[] => {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'asset.name',
        title: t('asset.asset_name'),
        sortable: true,
        render: (row: DisposalData) => (
          <span className='font-semibold text-stone-900 dark:text-orange-400'>
            {row.asset?.name || '-'}
          </span>
        ),
      },
      {
        accessor: 'disposal_reason',
        title: t('asset_disposal_item.disposal_reason'),
        sortable: true,
        render: (row: DisposalData) => (
          <span className='text-stone-600 dark:text-stone-400'>
            {row.disposal_reason}
          </span>
        ),
      },
      {
        accessor: 'disposal_date',
        title: t('asset_disposal_item.disposal_date'),
        sortable: true,
        render: (row: DisposalData) => (
          <span className='text-stone-600 dark:text-stone-400'>
            {formatDate(row.disposal_date)}
          </span>
        ),
      },
      {
        accessor: 'selling_price',
        title: t('asset_disposal_item.selling_price'),
        sortable: true,
        render: (row: DisposalData) => (
          <div className='text-right font-medium text-stone-700 dark:text-stone-300'>
            {formatCurrency(row.selling_price)}
          </div>
        ),
      },
      {
        accessor: 'status',
        title: t('status'),
        sortable: true,
        render: (row: DisposalData) => {
          const config = getStatusConfig(row.status);
          return (
            <Badge variant={config.color}>
              {t(`${config.label.toLowerCase()}`)}
            </Badge>
          );
        },
      },
      {
        accessor: 'pkid',
        title: t('actions'),
        render: (row: DisposalData) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              {onView && (
                <DropdownMenuItem
                  onClick={() => onView(row.pkid || row.id)}
                  className='cursor-pointer'
                >
                  <Eye className='mr-2 h-4 w-4 text-stone-500' />
                  {t('view')}
                </DropdownMenuItem>
              )}
              {canUpdate && (
                <DropdownMenuItem
                  onClick={() => onEdit?.(row.pkid || row.id)}
                  className='cursor-pointer'
                >
                  <Edit2 className='mr-2 h-4 w-4 text-amber-600' />
                  {t('edit')}
                </DropdownMenuItem>
              )}
              {canApprove && row.status === 'pending' && (
                <DropdownMenuItem
                  onClick={() => onApprove?.(row.pkid || row.id)}
                  className='cursor-pointer'
                >
                  <CheckCircle className='mr-2 h-4 w-4 text-green-600' />
                  {t('approve')}
                </DropdownMenuItem>
              )}
              {canDelete && (
                <DropdownMenuItem
                  onClick={() =>
                    onDelete?.(
                      row.pkid || row.id,
                      (row.asset?.name || 'Unknown Asset') +
                        ' - ' +
                        row.disposal_reason,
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
    [onEdit, onDelete, onApprove, onView, t, canUpdate, canDelete, canApprove],
  );
};

const DisposalTable = React.memo(
  ({
    data,
    meta,
    isLoading,
    onPageChange,
    onPerPageChange,
    onSearch,
    onSortChange,
    onEdit,
    onDelete,
    onApprove,
    onView,
    canUpdate,
    canDelete,
    canApprove,
  }: TableProps) => {
    const columns = useColumns(
      onEdit,
      onDelete,
      onApprove,
      canUpdate,
      canDelete,
      canApprove,
      onView,
    );

    return (
      <RenderDataTable<DisposalData>
        data={data || []}
        columns={columns}
        isLoading={isLoading}
        paginationMode='server'
        serverTotalRecords={meta?.total || 0}
        serverPage={meta?.page || 1}
        serverPageSize={meta?.per_page || 10}
        onServerPageChange={onPageChange}
        onServerPageSizeChange={onPerPageChange}
        onServerSearch={onSearch} // Updated prop name to match RenderDataTable definition
        onServerSortChange={(accessor, direction) => {
          if (accessor && direction) {
            onSortChange?.(accessor, direction);
          }
        }}
      />
    );
  },
);

DisposalTable.displayName = 'DisposalTable';

export default DisposalTable;
