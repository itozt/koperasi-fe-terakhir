import { Eye, Plus } from 'lucide-react';
import { Edit, MoreHorizontal, Trash } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteUnit } from '@/hooks/inventory/master_data/unit/useDeleteUnit';

import UnitDetailModal from '@/components/apps/inventory/master_data/unit/_components/UnitDetailModal';
import RenderDataTable, {
  type DataTableColumn,
} from '@/components/commons/data-tables';
import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { formatQuantityDisplay } from '@/helpers/utils/common/sanitazion';

interface UnitData {
  id: number;
  code: string;
  name: string;
  description?: string;
  symbol: string;
  conversion_factor: number | null;
  category: string;
  base_unit?: boolean;
  [key: string]: unknown;
}

interface IProps<T extends object> {
  data?: T[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  onCreate?: () => void;
  onEdit?: (id: number) => void;
}

const UnitTable = <T extends object>({
  data,
  isLoading,
  refetch,
  canUpdate,
  canDelete,
  onCreate,
  onEdit,
}: IProps<T>) => {
  const { t } = useTranslation();
  const { mutateAsync: deleteUnit } = useDeleteUnit();
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const handleOpenDetail = (item: UnitData) => {
    setDetailId(item.id);
    setIsDetailModalOpen(true);
  };

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await deleteUnit(id);
        toast.success(t('unit_deleted_successfully'));
        refetch?.();
      } catch {
        toast.error(t('failed_to_delete_unit'));
      }
    },
    [deleteUnit, t, refetch],
  );

  const cols: DataTableColumn<UnitData>[] = useMemo(
    () => [
      {
        accessor: 'code',
        title: t('code'),
        sortable: true,
        render: (row: UnitData) => (
          <span className='font-mono text-sm font-bold text-[var(--add-save-button)]'>
            {row.code}
          </span>
        ),
      },
      {
        accessor: 'name',
        title: t('name'),
        sortable: true,
        render: (row: UnitData) => (
          <span className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
            {row.name}
          </span>
        ),
      },
      {
        accessor: 'symbol',
        title: t('symbol'),
        render: (row: UnitData) => (
          <span className='font-mono text-base font-bold text-blue-600 dark:text-blue-400'>
            {row.symbol || '-'}
          </span>
        ),
      },
      {
        accessor: 'conversion_factor',
        title: t('conversion_factor'),
        sortable: true,
        render: (row: UnitData) => (
          <div className='text-right font-mono text-sm font-medium text-gray-900 dark:text-gray-100'>
            {row.conversion_factor === 0 ||
            row.conversion_factor === null ||
            row.conversion_factor === undefined
              ? '-'
              : formatQuantityDisplay(row.conversion_factor)}
          </div>
        ),
      },
      {
        accessor: 'category',
        title: t('category'),
        render: (row: UnitData) => (
          <span className='inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold bg-[var(--background-tabel)] text-[var(--font-teks-standar)]'>
            {t(`unit_category_${row.category.toLowerCase()}`)}
          </span>
        ),
      },
      {
        accessor: 'description',
        title: t('description'),
        hidden: true,
        render: (row: UnitData) => (
          <div
            className='max-w-[200px] truncate text-sm text-gray-600 dark:text-gray-400'
            title={row.description || undefined}
          >
            {row.description || '-'}
          </div>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: (row: UnitData) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' className='h-8 w-8 p-0'>
                <MoreHorizontal className='h-4 w-4' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end'>
              <DropdownMenuLabel>{t('action')}</DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleOpenDetail(row)}>
                <Eye className='mr-2 h-4 w-4' />
                {t('view_detail')}
              </DropdownMenuItem>
              {canUpdate && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onEdit?.(row.id as number)}>
                    <Edit className='mr-2 h-4 w-4' />
                    {t('edit')}
                  </DropdownMenuItem>
                </>
              )}
              {canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleDelete(row.id)}
                    className='text-red-600 dark:text-red-400'
                  >
                    <Trash className='mr-2 h-4 w-4' />
                    {t('delete')}
                  </DropdownMenuItem>
                </>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        ),
      },
    ],
    [t, canUpdate, canDelete, handleDelete, onEdit],
  );

  const exportHeaders = useMemo(
    () => [t('code'), t('name'), t('symbol'), t('conversion_factor'), t('category'), t('description')],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (data as UnitData[] || []).map(row => [
        row.code,
        row.name,
        row.symbol || '-',
        row.conversion_factor ?? '-',
        row.category,
        row.description || '-',
      ]),
    [data],
  );

  const toolbar = useMemo(
    () => (
      <div className='flex items-center gap-2'>
        <DownloadDropdown
          filenameBase='satuan-item'
          headers={exportHeaders}
          rows={exportRows}
          disabled={!data || (data as UnitData[]).length === 0}
        />
        <div className='h-8 w-px bg-[var(--garis-tabel-stroke-button)] mx-1 hidden sm:block' />
        <Button
          onClick={onCreate}
          disabled={!onCreate}
          size='sm'
          className='h-9 bg-[var(--add-save-button)] px-3 sm:px-4 font-semibold text-white hover:brightness-110 shadow-sm'
        >
          <Plus className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>{t('create')}</span>
        </Button>
      </div>
    ),
    [onCreate, t, exportHeaders, exportRows, data],
  );

  return (
    <>
      <RenderDataTable
        data={data as UnitData[]}
        columns={cols}
        isLoading={isLoading}
        refetch={refetch}
        primaryKeyField='id'
        sectionOrder={['search', 'columns', 'filter', 'rightSection']}
        rightSection={toolbar}
      />

      <UnitDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />
    </>
  );
};

export default UnitTable;
