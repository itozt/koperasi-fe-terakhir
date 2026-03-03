import { Edit2, Eye, Trash2 } from 'lucide-react';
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

interface DepreciationTypeRow {
  pkid: number;
  depreciation_type_code: string;
  depreciation_type_name: string;
  description?: string;
  [key: string]: unknown;
}

interface DepreciationTypeTableProps {
  data: DepreciationTypeRow[];
  isLoading?: boolean;
  onView?: (id: number) => void;
  onEdit?: (id: number) => void;
  onDelete?: (id: number) => void;
}

export const DepreciationTypeTable = React.memo(
  ({
    data,
    isLoading,
    onView,
    onEdit,
    onDelete,
  }: DepreciationTypeTableProps) => {
    const { t } = useTranslation();

    const columns = useMemo(
      (): DataTableColumn<DepreciationTypeRow>[] => [
        {
          accessor: 'depreciation_type_code',
          title: t('asset_depreciation_type.depreciation_type_code'),
          render: (row: DepreciationTypeRow) => (
            <span className='font-medium text-stone-900'>
              {row.depreciation_type_code}
            </span>
          ),
        },
        {
          accessor: 'depreciation_type_name',
          title: t('asset_depreciation_type.depreciation_type_name'),
          render: (row: DepreciationTypeRow) => (
            <span className='font-semibold text-orange-400'>
              {row.depreciation_type_name}
            </span>
          ),
        },
        {
          accessor: 'description',
          title: t('common.description'),
          render: (row: DepreciationTypeRow) => {
            const desc = row.description;
            return (
              <span className='text-sm text-stone-600'>{desc || '-'}</span>
            );
          },
        },
        {
          accessor: 'pkid',
          title: t('common.actions'),
          render: (row: DepreciationTypeRow) => (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='sm' className='h-8 w-8 p-0'>
                  <span className='sr-only'>{t('common.open_menu')}</span>
                  <Eye className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align='end'>
                <DropdownMenuItem onClick={() => onView?.(row.pkid)}>
                  <Eye className='mr-2 h-4 w-4 text-blue-600' />
                  {t('common.view')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onEdit?.(row.pkid)}>
                  <Edit2 className='mr-2 h-4 w-4 text-amber-600' />
                  {t('common.edit')}
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => onDelete?.(row.pkid)}>
                  <Trash2 className='mr-2 h-4 w-4 text-red-600' />
                  {t('common.delete')}
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ),
        },
      ],
      [t, onView, onEdit, onDelete],
    );

    return (
      <DataTable columns={columns} data={data || []} isLoading={isLoading} />
    );
  },
);

DepreciationTypeTable.displayName = 'DepreciationTypeTable';

export default DepreciationTypeTable;
