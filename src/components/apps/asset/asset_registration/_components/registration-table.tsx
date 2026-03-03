import { CheckCircle, Edit, Eye, MoreHorizontal, Trash } from 'lucide-react';
import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { DataTableColumn } from '@/components/commons/data-tables';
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

interface AssetData {
  pkid?: number;
  id?: number;
  code_of_asset?: string;
  name?: string;
  type_of_asset?: string;
  quantity?: number;
  book_value?: number;
  purchase_date?: string;
  residual_value?: number;
  status?: string;
  [key: string]: unknown;
}

interface TableProps {
  data?: AssetData[];
  isLoading?: boolean;
  onOpenDetail: (id: number) => void;
  onEdit: (id: number) => void;
  onDelete: (id: number) => void;
  onApprove: (id: number) => void;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  onSearch?: (query: string) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const getStatusConfig = (
  status: string | undefined,
): {
  color: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline';
  label: string;
} => {
  const statusMap: Record<
    string,
    {
      color: 'success' | 'warning' | 'destructive' | 'secondary' | 'outline';
      label: string;
    }
  > = {
    ACTIVE: { color: 'success', label: 'Active' },
    DRAFT: { color: 'warning', label: 'Draft' },
    DELETED: { color: 'destructive', label: 'Deleted' },
    PENDING: { color: 'secondary', label: 'Pending' },
    DISPOSED: { color: 'destructive', label: 'Disposed' },
  };
  return (
    statusMap[status?.toUpperCase() || ''] || {
      color: 'secondary',
      label: status || 'Unknown',
    }
  );
};

const formatCurrency = (value: number | undefined) => {
  if (!value) return '-';
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
  }).format(value);
};

// ============================================================================
// TABLE COLUMNS
// ============================================================================

function useColumns(
  onOpenDetail: (id: number) => void,
  onEdit: (id: number) => void,
  onDelete: (id: number) => void,
  onApprove: (id: number) => void,
  canUpdate: boolean,
  canDelete: boolean,
): DataTableColumn<AssetData>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'code_of_asset',
        title: t('code'),
        sortable: true,
        width: 120,
        render: row => (
          <span className='font-medium text-stone-700 dark:text-stone-300'>
            {row.code_of_asset}
          </span>
        ),
      },
      {
        accessor: 'name',
        title: t('name'),
        sortable: true,
        width: 200,
        render: row => (
          <span className='font-semibold text-stone-900 dark:text-orange-400'>
            {row.name}
          </span>
        ),
      },
      {
        accessor: 'type_of_asset',
        title: t('type'),
        sortable: false,
        width: 130,
      },
      {
        accessor: 'quantity',
        title: t('quantity'),
        sortable: true,
        width: 100,
        render: row => <span className='text-right'>{row.quantity}</span>,
      },
      {
        accessor: 'book_value',
        title: t('book_value'),
        sortable: true,
        width: 150,
        render: row => (
          <span className='text-right font-medium'>
            {formatCurrency(row.book_value as number)}
          </span>
        ),
      },
      {
        accessor: 'purchase_date',
        title: t('purchase_date'),
        sortable: true,
        width: 130,
        render: row => {
          if (!row.purchase_date) return '-';
          return new Date(row.purchase_date).toLocaleDateString('id-ID');
        },
      },
      {
        accessor: 'status',
        title: t('status'),
        sortable: false,
        width: 120,
        render: row => {
          const config = getStatusConfig(row.status as string);
          return <Badge variant={config.color}>{config.label}</Badge>;
        },
      },
      {
        accessor: 'actions',
        title: t('actions'),
        width: 50,
        render: row => {
          const itemId = (row.pkid || row.id) as number;
          return (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <MoreHorizontal className='h-4 w-4' />
                  <span className='sr-only'>{t('actions')}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end' className='w-56'>
                <DropdownMenuItem onClick={() => onOpenDetail(itemId)}>
                  <Eye className='h-4 w-4 mr-2 text-blue-600' />
                  <span>{t('view')}</span>
                </DropdownMenuItem>
                {canUpdate && row.status?.toUpperCase() !== 'DISPOSED' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onEdit(itemId)}
                      disabled={row.status?.toUpperCase() === 'ACTIVE'}
                    >
                      <Edit className='h-4 w-4 mr-2 text-amber-600' />
                      <span>{t('edit')}</span>
                    </DropdownMenuItem>
                    {row.status?.toUpperCase() === 'DRAFT' && (
                      <DropdownMenuItem onClick={() => onApprove(itemId)}>
                        <CheckCircle className='h-4 w-4 mr-2 text-green-600' />
                        <span>{t('approve')}</span>
                      </DropdownMenuItem>
                    )}
                  </>
                )}
                {canDelete && row.status?.toUpperCase() === 'DRAFT' && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={() => onDelete(itemId)}
                      className='text-red-600'
                    >
                      <Trash className='h-4 w-4 mr-2' />
                      <span>{t('delete')}</span>
                    </DropdownMenuItem>
                  </>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          );
        },
        sticky: 'right',
      },
    ],
    [t, onOpenDetail, onEdit, onDelete, onApprove, canUpdate, canDelete],
  );
}

// ============================================================================
// TABLE COMPONENT
// ============================================================================

const RegistrationTable: React.FC<TableProps> = ({
  data,
  isLoading,
  onOpenDetail,
  onEdit,
  onDelete,
  onApprove,
  page = 1,
  perPage = 10,
  onPageChange,
  onPerPageChange,
  onSearch,
  canUpdate,
  canDelete,
}) => {
  const { t } = useTranslation();
  const columns = useColumns(
    onOpenDetail,
    onEdit,
    onDelete,
    onApprove,
    !!canUpdate,
    !!canDelete,
  );

  return (
    <div className='overflow-hidden'>
      <RenderDataTable<AssetData>
        columns={columns}
        data={data || []}
        isLoading={isLoading}
        searchPlaceholder={t('search_asset')}
        onServerSearch={onSearch}
        paginationMode='server'
        serverTotalRecords={data?.length || 0}
        serverPage={page}
        serverPageSize={perPage}
        onServerPageChange={onPageChange}
        onServerPageSizeChange={onPerPageChange}
      />
    </div>
  );
};

export default RegistrationTable;
