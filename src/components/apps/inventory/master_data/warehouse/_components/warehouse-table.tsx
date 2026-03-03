import { Edit, Eye, MoreHorizontal, Plus, Trash } from 'lucide-react';
import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteWarehouse } from '@/hooks/inventory/master_data/warehouse/useDeleteWarehouse';

import WarehouseDetailModal from '@/components/apps/inventory/master_data/warehouse/_components/WarehouseDetailModal';
import RenderDataTable, {
  DataTableColumn,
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

interface WarehouseData {
  pkid: number;
  id?: number; // Add optional id for fallback
  name: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postal_code: string;
  contact_number: string;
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
const WarehouseTable = <T extends object>({
  data,
  isLoading,
  refetch,
  canUpdate,
  canDelete,
  onCreate,
  onEdit,
}: IProps<T>) => {
  const { t } = useTranslation();
  const { mutateAsync: deleteWarehouse } = useDeleteWarehouse();
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailId, setDetailId] = useState<number | null>(null);

  const handleOpenDetail = (item: WarehouseData) => {
    setDetailId(item.pkid || item.id || 0); // Fallback to item.id
    setIsDetailModalOpen(true);
  };

  const handleDelete = useCallback(
    async (id: string | number) => {
      try {
        await deleteWarehouse(id);
        toast.success(t('deleted_message') || 'Your data has been deleted.');
        refetch?.();
      } catch {
        toast.error(t('unexpected_error') || 'An unexpected error occurred');
      }
    },
    [deleteWarehouse, refetch, t],
  );

  const cols: DataTableColumn<WarehouseData>[] = useMemo(
    () => [
      {
        accessor: 'name',
        title: t('name'),
        sortable: true,
        render: (row: WarehouseData) => (
          <span className='font-semibold text-[var(--font-teks-tebal)]'>
            {row.name}
          </span>
        ),
      },
      { accessor: 'address', title: t('address'), hidden: true },
      {
        accessor: 'city',
        title: t('city'),
        render: (row: WarehouseData) => (
          <span className='text-[var(--font-teks-tipis)]'>{row.city}</span>
        ),
      },
      {
        accessor: 'state',
        title: t('state'),
        render: (row: WarehouseData) => (
          <span className='text-[var(--font-teks-tipis)]'>
            {row.state}
          </span>
        ),
      },
      {
        accessor: 'country',
        title: t('country'),
        render: (row: WarehouseData) => (
          <span className='text-[var(--font-teks-tipis)]'>
            {row.country}
          </span>
        ),
      },
      { accessor: 'postal_code', title: t('postal_code'), hidden: true },
      {
        accessor: 'contact_number',
        title: t('contact_number'),
        render: (row: WarehouseData) => (
          <span className='text-[var(--font-teks-tebal)] font-medium font-mono'>
            {row.contact_number}
          </span>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: (row: WarehouseData) => (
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
                  <DropdownMenuItem
                    onClick={() => onEdit?.(row.pkid || row.id || 0)}
                  >
                    <Edit className='mr-2 h-4 w-4' />
                    {t('edit')}
                  </DropdownMenuItem>
                </>
              )}
              {canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleDelete(row.pkid || row.id || 0)}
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
    [t, canUpdate, canDelete, onEdit, handleDelete],
  );

  const exportHeaders = useMemo(
    () => [t('name'), t('address'), t('city'), t('state'), t('country'), t('postal_code'), t('contact_number')],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (data as WarehouseData[] || []).map(row => [
        row.name,
        row.address,
        row.city,
        row.state,
        row.country,
        row.postal_code,
        row.contact_number,
      ]),
    [data],
  );

  const toolbar = useMemo(
    () => (
      <div className='flex items-center gap-2'>
        <DownloadDropdown
          filenameBase='gudang'
          headers={exportHeaders}
          rows={exportRows}
          disabled={!data || (data as WarehouseData[]).length === 0}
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
        data={data as WarehouseData[]}
        columns={cols}
        isLoading={isLoading}
        refetch={refetch}
        primaryKeyField='pkid'
        sectionOrder={['search', 'columns', 'filter', 'rightSection']}
        rightSection={toolbar}
      />

      <WarehouseDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailId}
      />
    </>
  );
};

export default WarehouseTable;
