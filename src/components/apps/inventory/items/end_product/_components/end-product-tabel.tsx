import axios from 'axios';
import { Edit, Eye, MoreHorizontal, Plus, Trash } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';

import EndProductDetailModal from '@/components/apps/inventory/items/end_product/_components/EndProductDetailModal';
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

import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface MyData {
  [key: string]: unknown;
}

interface EndProductData extends MyData {
  code: string;
  name: string;
  purchase_price: number | null;
  selling_price: number | null;
  currency_code: string;
  description: string | null;
  sku: string | null;
  barcode: string | null;
  weight: number | null;
  dimensions: string | null;
  item_category?: { name: string };
  unit?: { code: string; name: string };
  itemType: string;
  tax?: { name: string };
  taxType: string;
  unit_code: string;
  action?: string;
  pkid: number; // Ensure pkid is available for actions
}

interface IProps {
  data?: EndProductData[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  onCreate?: () => void;
  onEdit?: (id: number) => void;
}

const EndProductTable: React.FC<IProps> = ({
  data,
  isLoading,
  refetch,
  canDelete,
  canUpdate,
  onCreate,
  onEdit,
}) => {
  const { t } = getTranslation();
  const { mutateAsync: deleteItem } = useDeleteItem();
  const [detailId, setDetailId] = useState<number | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  const handleOpenDetail = (id: number) => {
    setDetailId(id);
    setIsDetailModalOpen(true);
  };

  const handleDetailModalOpenChange = (isOpen: boolean) => {
    setIsDetailModalOpen(isOpen);
    // Reset id when modal closes
    if (!isOpen) {
      setDetailId(null);
    }
  };

  const handleDelete = React.useCallback(
    async (id: string | number) => {
      const confirmDelete = window.confirm(
        t('end_product_delete_confirm', {
          defaultValue:
            'Delete this end product? This action cannot be undone.',
        }),
      );
      if (!confirmDelete) return;

      const toastId = toast.loading(
        t('end_product_deleting', {
          defaultValue: 'Deleting end product...',
        }),
      );

      try {
        await deleteItem(id);
        toast.success(
          t('end_product_delete_success', {
            defaultValue: 'End product deleted.',
          }),
          {
            id: toastId,
          },
        );
        refetch?.();
      } catch (error: unknown) {
        if (axios.isAxiosError(error)) {
          toast.error(error?.response?.data?.message || error.message, {
            id: toastId,
          });
        } else {
          toast.error(
            t('end_product_delete_failed', {
              defaultValue: 'Failed to delete end product',
            }),
            { id: toastId },
          );
        }
      }
    },
    [deleteItem, refetch, t],
  );

  const cols: DataTableColumn<EndProductData>[] = useMemo(
    () => [
      {
        accessor: 'code',
        title: t('end_product_col_code', { defaultValue: 'Item Code' }),
        render: (row: EndProductData) => (
          <span className='font-mono text-sm font-bold text-[var(--add-save-button)]'>
            {row.code}
          </span>
        ),
      },
      {
        accessor: 'name',
        title: t('end_product_col_name', { defaultValue: 'Item Name' }),
        render: (row: EndProductData) => (
          <span className='text-sm font-semibold text-[var(--font-teks-tebal)]'>
            {row.name}
          </span>
        ),
      },
      {
        accessor: 'purchase_price',
        title: t('end_product_col_purchase_price', {
          defaultValue: 'Purchase Price (Rp)',
        }),
        render: (row: EndProductData) => (
          <span className='font-mono text-sm text-[var(--font-teks-standar)]'>
            {row.purchase_price
              ? formatCurrencyDisplay(row.purchase_price, row.currency_code)
              : '-'}
          </span>
        ),
      },
      {
        accessor: 'selling_price',
        title: t('end_product_col_selling_price', {
          defaultValue: 'Selling Price (Rp)',
        }),
        render: (row: EndProductData) => (
          <span className='font-mono text-sm text-[var(--font-teks-standar)]'>
            {row.selling_price
              ? formatCurrencyDisplay(row.selling_price, row.currency_code)
              : '-'}
          </span>
        ),
      },
      {
        accessor: 'currency_code',
        title: t('end_product_col_currency', { defaultValue: 'Currency' }),
        hidden: true,
      },
      {
        accessor: 'itemType',
        title: t('end_product_col_type', { defaultValue: 'Item Type' }),
      },
      {
        accessor: 'taxType',
        title: t('end_product_col_tax', { defaultValue: 'Tax Name' }),
      },
      {
        accessor: 'unit_code',
        title: t('end_product_col_unit', { defaultValue: 'Unit' }),
      },
      {
        accessor: 'description',
        title: t('end_product_col_description', {
          defaultValue: 'Description',
        }),
        hidden: true,
      },
      {
        accessor: 'sku',
        title: t('end_product_col_sku', { defaultValue: 'SKU' }),
        hidden: true,
      },
      {
        accessor: 'action',
        sticky: 'right',
        title: t('end_product_col_action', { defaultValue: 'Action' }),
        render: (row: EndProductData) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant='ghost' className='h-8 w-8 p-0'>
                <MoreHorizontal className='h-4 w-4 text-[var(--font-teks-tipis)]' />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-40'>
              <DropdownMenuLabel>
                {t('action', { defaultValue: 'Actions' })}
              </DropdownMenuLabel>
              <DropdownMenuItem onClick={() => handleOpenDetail(row.pkid)}>
                <Eye className='mr-2 h-4 w-4' />
                {t('view_detail', { defaultValue: 'View Detail' })}
              </DropdownMenuItem>
              {canUpdate && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={() => onEdit?.(row.pkid)}>
                    <Edit className='mr-2 h-4 w-4' />
                    {t('edit', { defaultValue: 'Edit' })}
                  </DropdownMenuItem>
                </>
              )}
              {canDelete && (
                <>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={() => handleDelete(row.pkid)}
                    className='text-red-600 focus:text-red-600 dark:text-red-400 dark:focus:text-red-400'
                  >
                    <Trash className='mr-2 h-4 w-4' />
                    {t('delete', { defaultValue: 'Delete' })}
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

  // Ensure data is an array
  const dataArray = Array.isArray(data) ? data : data ? [data] : [];

  // Map the data to include itemType, unit_code, and taxType
  const mappedData: EndProductData[] = dataArray.map(item => ({
    ...item,
    pkid: (item.pkid ||
      (item as { id?: number }).id ||
      (item as { item_pkid?: number }).item_pkid) as number, // Ensure pkid is populated
    itemType: item.item_category?.name || '-',
    unit_code: item.unit?.code || '-',
    taxType: item.tax?.name || '-', // Ensure taxType is properly mapped
  }));

  const exportHeaders = useMemo(
    () => [
      t('end_product_col_code', { defaultValue: 'Item Code' }),
      t('end_product_col_name', { defaultValue: 'Item Name' }),
      t('end_product_col_purchase_price', { defaultValue: 'Purchase Price' }),
      t('end_product_col_selling_price', { defaultValue: 'Selling Price' }),
      t('end_product_col_currency', { defaultValue: 'Currency' }),
      t('end_product_col_type', { defaultValue: 'Item Type' }),
      t('end_product_col_tax', { defaultValue: 'Tax Name' }),
      t('end_product_col_unit', { defaultValue: 'Unit' }),
    ],
    [t],
  );

  const exportRows = useMemo(
    () =>
      (mappedData || []).map(row => [
        row.code,
        row.name,
        row.purchase_price ?? '-',
        row.selling_price ?? '-',
        row.currency_code || '-',
        row.itemType,
        row.taxType,
        row.unit_code,
      ]),
    [mappedData],
  );

  const toolbar = useMemo(
    () => (
      <div className='flex items-center gap-2'>
        <DownloadDropdown
          filenameBase='barang'
          headers={exportHeaders}
          rows={exportRows}
          disabled={!mappedData || mappedData.length === 0}
        />
        <div className='h-8 w-px bg-[var(--garis-tabel-stroke-button)] mx-1 hidden sm:block' />
        <Button
          onClick={onCreate}
          disabled={!onCreate}
          size='sm'
          className='h-9 bg-[var(--add-save-button)] px-3 sm:px-4 font-bold text-white hover:brightness-110 shadow-sm'
        >
          <Plus className='mr-0 sm:mr-2 h-4 w-4' />
          <span className='hidden sm:inline'>
            {t('create', { defaultValue: 'Create' })}
          </span>
        </Button>
      </div>
    ),
    [onCreate, t, exportHeaders, exportRows, mappedData],
  );

  return (
    <>
      <RenderDataTable
        data={mappedData}
        columns={cols}
        isLoading={isLoading}
        refetch={refetch}
        detailPath='/inventory/items/end_product'
        action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
        sectionOrder={['search', 'columns', 'filter', 'rightSection']}
        rightSection={toolbar}
      />
      <EndProductDetailModal
        open={isDetailModalOpen}
        onOpenChange={handleDetailModalOpenChange}
        id={detailId}
      />
    </>
  );
};

export default EndProductTable;
