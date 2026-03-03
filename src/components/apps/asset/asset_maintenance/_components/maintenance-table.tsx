import {
  CheckCircle,
  Edit2,
  Eye,
  MoreHorizontal,
  Trash2,
  Zap,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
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

export interface MaintenanceData {
  id: number;
  title: string;
  start_date: string;
  finish_date: string;
  maintenance_type: string;
  maintenance_cost: number;
  description: string;
  status: string;
  asset_id: number;
  cash_bank_coa_id: number | null;
  asset?: {
    code_of_asset?: string;
    name?: string;
    type_of_asset?: string;
  };
}

interface TableProps {
  data: MaintenanceData[];
  meta?: ApiResponseMeta;
  isLoading?: boolean;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (pageSize: number) => void;
  onEdit?: (id: number | string) => void;
  onView?: (id: number | string) => void;
  onDelete?: (id: number | string, name?: string) => void;
  onApprove?: (id: number | string, name?: string) => void;
  onForceUnmaintenance?: (id: number | string, name?: string) => void;
  onSearch?: (search: string) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}

// ============================================================================
// HELPERS
// ============================================================================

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
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return date;
  }
};

const getStatusConfig = (status: string) => {
  const s = status?.toLowerCase();
  switch (s) {
    case 'pending':
      return { variant: 'warning' as const, label: 'Pending' };
    case 'approved':
      return { variant: 'secondary' as const, label: 'Approved' };
    case 'completed':
      return { variant: 'success' as const, label: 'Completed' };
    case 'cancelled':
      return { variant: 'destructive' as const, label: 'Cancelled' };
    default:
      return { variant: 'outline' as const, label: status || 'Unknown' };
  }
};

// ============================================================================
// COLUMS DEFINITION
// ============================================================================

const useColumns = (props: {
  onEdit?: (id: number | string) => void;
  onView?: (id: number | string) => void;
  onDelete?: (id: number | string, name?: string) => void;
  onApprove?: (id: number | string, name?: string) => void;
  onForceUnmaintenance?: (id: number | string, name?: string) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}): DataTableColumn<MaintenanceData>[] => {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'title',
        title: t('asset_maintenance_title'),
        render: row => (
          <span className='font-semibold text-stone-900 dark:text-stone-100'>
            {row.title || '-'}
          </span>
        ),
      },
      {
        accessor: 'asset.name',
        title: t('asset_name'),
        render: row => (
          <div className='flex flex-col gap-0.5'>
            <span className='font-semibold text-orange-600 dark:text-orange-400'>
              {row.asset?.name || '-'}
            </span>
            <span className='text-[10px] text-stone-500 dark:text-stone-500 font-medium'>
              {row.asset?.code_of_asset || '-'}
            </span>
          </div>
        ),
      },
      {
        accessor: 'maintenance_period',
        title: t('period') || 'Period',
        render: row => (
          <div className='flex flex-col gap-0.5'>
            <span className='text-xs font-medium text-stone-700 dark:text-stone-300'>
              {formatDate(row.start_date)}
            </span>
            <span className='text-[10px] text-stone-400 dark:text-stone-500 italic'>
              to {formatDate(row.finish_date)}
            </span>
          </div>
        ),
      },
      {
        accessor: 'maintenance_type',
        title: t('asset_maintenance_maintenance_type'),
        render: row => (
          <span className='px-2 py-0.5 rounded bg-stone-100 dark:bg-stone-800 text-stone-600 dark:text-stone-400 text-xs border border-stone-200 dark:border-stone-700'>
            {row.maintenance_type || '-'}
          </span>
        ),
      },
      {
        accessor: 'maintenance_cost',
        title: t('asset_maintenance_maintenance_cost'),
        render: row => (
          <span className='font-mono text-stone-700 dark:text-stone-300'>
            {formatCurrency(row.maintenance_cost)}
          </span>
        ),
      },
      {
        accessor: 'status',
        title: t('status'),
        render: row => {
          const config = getStatusConfig(row.status);
          return (
            <Badge variant={config.variant} className='rounded-full px-3'>
              {t(`status_${config.label.toLowerCase()}`) || config.label}
            </Badge>
          );
        },
      },
      {
        accessor: 'actions',
        title: t('actions'),
        sticky: 'right',
        render: row => {
          const targetId = row.id;
          const assetName = row.asset?.name || row.title || '-';
          const isPending = row.status?.toLowerCase() === 'pending';

          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreHorizontal className='h-4 w-4 text-stone-500' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-[160px]'>
                <DropdownMenuItem onClick={() => props.onView?.(targetId)}>
                  <Eye className='mr-2 h-4 w-4 text-stone-500' />
                  {t('view')}
                </DropdownMenuItem>

                {props.canUpdate && (
                  <DropdownMenuItem onClick={() => props.onEdit?.(targetId)}>
                    <Edit2 className='mr-2 h-4 w-4 text-orange-500' />
                    {t('edit')}
                  </DropdownMenuItem>
                )}

                {props.canUpdate && isPending && (
                  <DropdownMenuItem
                    onClick={() => props.onApprove?.(targetId, assetName)}
                  >
                    <CheckCircle className='mr-2 h-4 w-4 text-green-600' />
                    {t('approve')}
                  </DropdownMenuItem>
                )}

                {props.canUpdate &&
                  row.status?.toLowerCase() === 'approved' && (
                    <DropdownMenuItem
                      className='text-red-600 focus:text-red-600'
                      onClick={() =>
                        props.onForceUnmaintenance?.(targetId, assetName)
                      }
                    >
                      <Zap className='mr-2 h-4 w-4' />
                      {t('force_unmaintenance') || 'Force Unmaintenance'}
                    </DropdownMenuItem>
                  )}

                {props.canDelete && isPending && (
                  <DropdownMenuItem
                    className='text-red-600 focus:text-red-600'
                    onClick={() => props.onDelete?.(targetId, assetName)}
                  >
                    <Trash2 className='mr-2 h-4 w-4' />
                    {t('delete')}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
      },
    ],
    [props, t],
  );
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const MaintenanceTable = React.memo((props: TableProps) => {
  const {
    data,
    meta,
    isLoading,
    page,
    perPage,
    onPageChange,
    onPerPageChange,
    onEdit,
    onView,
    onDelete,
    onApprove,
    onSearch,
    canUpdate,
    canDelete,
  } = props;

  const columns = useColumns({
    onEdit,
    onView,
    onDelete,
    onApprove,
    onForceUnmaintenance: props.onForceUnmaintenance,
    canUpdate,
    canDelete,
  });

  return (
    <RenderDataTable<MaintenanceData>
      data={data || []}
      columns={columns}
      isLoading={isLoading}
      paginationMode='server'
      serverTotalRecords={meta?.total || 0}
      serverPage={page || 1}
      serverPageSize={perPage || 10}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPerPageChange}
      onServerSearch={onSearch}
    />
  );
});

MaintenanceTable.displayName = 'MaintenanceTable';

export default MaintenanceTable;
