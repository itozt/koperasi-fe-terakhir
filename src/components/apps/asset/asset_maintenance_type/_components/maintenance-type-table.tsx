import { Edit2, Eye, Trash2 } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import RenderDataTable, {
  DataTableColumn,
} from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface MaintenanceTypeRow {
  pkid: number;
  maintenance_type_code: string;
  maintenance_type_name: string;
  description?: string;
  [key: string]: unknown;
}

interface MaintenanceTypeTableProps {
  data: MaintenanceTypeRow[];
  isLoading?: boolean;
  onView?: (id: number | string) => void;
  onEdit?: (id: number | string) => void;
  onDelete?: (id: number | string) => void;
}

export const MaintenanceTypeTable = React.memo(
  ({
    data,
    isLoading,
    onView,
    onEdit,
    onDelete,
  }: MaintenanceTypeTableProps) => {
    const { t } = useTranslation();

    const columns = useMemo(
      (): DataTableColumn<MaintenanceTypeRow>[] => [
        {
          accessor: 'maintenance_type_code',
          title: t('asset_maintenance_type.maintenance_type_code'),
          render: (row: MaintenanceTypeRow) => (
            <span className='font-medium text-stone-900'>
              {row.maintenance_type_code}
            </span>
          ),
        },
        {
          accessor: 'maintenance_type_name',
          title: t('asset_maintenance_type.maintenance_type_name'),
          render: (row: MaintenanceTypeRow) => (
            <span className='font-semibold text-orange-400'>
              {row.maintenance_type_name}
            </span>
          ),
        },
        {
          accessor: 'description',
          title: t('common.description'),
          render: (row: MaintenanceTypeRow) => (
            <span className='text-sm text-stone-600'>
              {row.description || '-'}
            </span>
          ),
        },
        {
          accessor: 'pkid',
          title: t('common.actions'),
          render: (row: MaintenanceTypeRow) => (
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
      <RenderDataTable<MaintenanceTypeRow>
        columns={columns}
        data={data || []}
        isLoading={isLoading}
      />
    );
  },
);

MaintenanceTypeTable.displayName = 'MaintenanceTypeTable';

export default MaintenanceTypeTable;
