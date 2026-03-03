import { Edit2, Eye, MoreHorizontal, Trash2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { DataTableColumn } from '@/components/commons/data-tables';
import DataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface CategoryRow {
  pkid: string | number;
  id?: string | number;
  category_code: string;
  name?: string;
  category_name: string;
  description?: string;
  [key: string]: unknown;
}

interface CategoryTableProps {
  data: CategoryRow[];
  isLoading?: boolean;
  onEdit?: (id: string | number) => void;
  onDelete?: (id: string | number, name: string) => void;
  onView?: (id: string | number) => void;
  page?: number;
  perPage?: number;
  onPageChange?: (page: number) => void;
  onPerPageChange?: (perPage: number) => void;
  onSearch?: (search: string) => void;
  onSortChange?: (sortBy: string, sortOrder: string) => void;
  meta?: {
    page: number;
    per_page: number;
    total: number;
    total_pages: number;
  };
  canUpdate?: boolean;
  canDelete?: boolean;
}

export const CategoryTable = React.memo(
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
    onSortChange,
    meta,
    canUpdate,
    canDelete,
  }: CategoryTableProps) => {
    const { t } = useTranslation();

    const columns = useMemo(
      (): DataTableColumn<CategoryRow>[] => [
        {
          accessor: 'category_name',
          title: t('asset_category.category_name'),
          render: row => (
            <span className='font-semibold text-orange-600 dark:text-orange-400'>
              {row.name || row.category_name}
            </span>
          ),
        },
        {
          accessor: 'pkid',
          title: t('actions'),
          render: row => {
            const itemId = row.pkid || row.id;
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
                      <span>{t('view')}</span>
                    </DropdownMenuItem>
                  )}
                  {canUpdate && itemId && (
                    <DropdownMenuItem onClick={() => onEdit?.(itemId)}>
                      <Edit2 className='mr-2 h-4 w-4 text-orange-500' />
                      <span>{t('edit')}</span>
                    </DropdownMenuItem>
                  )}
                  {canDelete && itemId && (
                    <DropdownMenuItem
                      onClick={() =>
                        onDelete?.(
                          itemId,
                          row.name || row.category_name || row.category_code,
                        )
                      }
                      className='text-red-600'
                    >
                      <Trash2 className='mr-2 h-4 w-4 text-red-600' />
                      <span>{t('delete')}</span>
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
        onServerSortChange={onSortChange}
        meta={meta}
        paginationMode='server'
        onEditRow={(row: CategoryRow) => onView?.(row.pkid || row.id!)}
      />
    );
  },
);

CategoryTable.displayName = 'CategoryTable';

export default CategoryTable;
