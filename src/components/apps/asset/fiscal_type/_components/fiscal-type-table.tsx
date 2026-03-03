import { Edit2, Eye, MoreHorizontal, Trash2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import DataTable from '@/components/commons/data-tables';
import { DataTableColumn } from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface FiscalTypeRow {
  pkid?: number;
  id?: number;
  name: string;
  estimated_life: number;
  depreciation_method: string;
  depreciation_rate: number;
  description?: string;
}

interface FiscalTypeTableProps {
  data: FiscalTypeRow[];
  isLoading?: boolean;
  onEdit?: (id: number) => void;
  onDelete?: (id: number, name: string) => void;
  onView?: (id: number) => void;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  onSearch?: (search: string) => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}

export const FiscalTypeTable = React.memo(
  ({
    data,
    isLoading,
    onEdit,
    onDelete,
    onView,
    page = 1,
    perPage = 10,
    onPageChange,
    onPerPageChange,
    onSearch,
    canUpdate,
    canDelete,
  }: FiscalTypeTableProps) => {
    const { t } = useTranslation();

    const columns = useMemo(
      (): DataTableColumn<FiscalTypeRow>[] => [
        {
          accessor: 'name',
          title: t('fiscal_type.fiscal_type_name'),
          render: (row: FiscalTypeRow) => (
            <span className='font-semibold text-orange-600 dark:text-orange-400'>
              {row.name}
            </span>
          ),
        },
        {
          accessor: 'depreciation_method',
          title: t('depreciation_method'),
          render: (row: FiscalTypeRow) => (
            <span className='text-sm text-stone-700 dark:text-stone-200'>
              {row.depreciation_method}
            </span>
          ),
        },
        {
          accessor: 'estimated_life',
          title: t('estimated_life'),
          render: (row: FiscalTypeRow) => (
            <span className='text-sm text-stone-600 dark:text-stone-300'>
              {row.estimated_life} {t('years')}
            </span>
          ),
        },
        {
          accessor: 'depreciation_rate',
          title: t('depreciation_rate'),
          render: (row: FiscalTypeRow) => (
            <span className='text-sm font-medium text-stone-900 dark:text-stone-100'>
              {row.depreciation_rate}%
            </span>
          ),
        },
        {
          accessor: 'description',
          title: t('description'),
          render: (row: FiscalTypeRow) => (
            <span className='text-sm text-stone-500 dark:text-stone-400 italic'>
              {row.description || '-'}
            </span>
          ),
        },
        {
          accessor: 'actions',
          title: t('actions'),
          render: (row: FiscalTypeRow) => {
            const itemId = (row.pkid || row.id) as number;
            return (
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
                  {itemId && (
                    <DropdownMenuItem onClick={() => onView?.(itemId)}>
                      <Eye className='mr-2 h-4 w-4 text-stone-500' />
                      <span className='text-sm'>{t('view')}</span>
                    </DropdownMenuItem>
                  )}
                  {canUpdate && (
                    <DropdownMenuItem onClick={() => onEdit?.(itemId)}>
                      <Edit2 className='mr-2 h-4 w-4 text-amber-600' />
                      <span className='text-sm'>{t('edit')}</span>
                    </DropdownMenuItem>
                  )}
                  {canDelete && (
                    <DropdownMenuItem
                      onClick={() => onDelete?.(itemId, row.name)}
                      className='text-red-600'
                    >
                      <Trash2 className='mr-2 h-4 w-4' />
                      <span className='text-sm'>{t('delete')}</span>
                    </DropdownMenuItem>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            );
          },
        },
      ],
      [t, onEdit, onDelete, onView, canUpdate, canDelete],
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
        onEditRow={(row: FiscalTypeRow) => onView?.((row.pkid || row.id) as number)}
      />
    );
  },
);

FiscalTypeTable.displayName = 'FiscalTypeTable';

export default FiscalTypeTable;
