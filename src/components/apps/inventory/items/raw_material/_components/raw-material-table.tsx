import axios from 'axios';
import { Edit, Eye, MoreHorizontal, Trash } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';

import RawMaterialDetailModal from '@/components/apps/inventory/items/raw_material/_components/RawMaterialDetailModal';
import RenderDataTable from '@/components/commons/data-tables';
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

interface RawMaterialData extends MyData {
 pkid: number; // explicitly define pkid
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
 item_category: { name: string };
 unit: { code: string };
 itemType: string;
 tax?: { name: string }; // tax can be undefined
 taxType: string;
 unit_code: string;
 action?: string;
}

interface IProps {
 data?: RawMaterialData[];
 permission?: string;
 isLoading?: boolean;
 refetch?: () => void;
 canUpdate?: boolean;
 canDelete?: boolean;
 onEdit?: (id: number) => void;
 rightSection?: React.ReactNode;
}

const RawMaterialTable: React.FC<IProps> = ({
 data,
 isLoading,
 refetch,
 canUpdate,
 canDelete,
 onEdit,
 rightSection,
}) => {
 const { t } = useTranslation();
 const { mutateAsync: deleteItem } = useDeleteItem();
 const [detailId, setDetailId] = React.useState<number | null>(null);
 const [isDetailModalOpen, setIsDetailModalOpen] = React.useState(false);

 const handleOpenDetail = React.useCallback((id: number) => {
 setDetailId(id);
 setIsDetailModalOpen(true);
 }, []);

 const handleDetailModalOpenChange = React.useCallback((isOpen: boolean) => {
 setIsDetailModalOpen(isOpen);
 if (!isOpen) {
 setDetailId(null);
 }
 }, []);
 const handleDelete = React.useCallback(
 async (id: string | number) => {
 const confirmDelete = window.confirm(t('raw_material_delete_confirm'));
 if (!confirmDelete) return;

 const toastId = toast.loading(t('raw_material_deleting'));

 try {
 await deleteItem(id);
 toast.success(t('raw_material_delete_success'), { id: toastId });
 refetch?.();
 } catch (error: unknown) {
 if (axios.isAxiosError(error)) {
 toast.error(error?.response?.data?.message || error.message, {
 id: toastId,
 });
 } else {
 toast.error(t('raw_material_delete_failed'), { id: toastId });
 }
 }
 },
 [deleteItem, refetch, t],
 );

 const cols = useMemo(
 () => [
 {
 accessor: 'code',
 title: t('raw_material_col_code'),
 render: (row: RawMaterialData) => (
 <span className='font-mono text-sm font-bold text-[var(--add-save-button)]'>
 {row.code}
 </span>
 ),
 },
 {
 accessor: 'name',
 title: t('raw_material_col_name'),
 render: (row: RawMaterialData) => (
 <span className='text-sm font-semibold text-[var(--font-teks-tebal)]'>
 {row.name}
 </span>
 ),
 },
 {
 accessor: 'purchase_price',
 title: t('raw_material_col_purchase_price'),
 render: (row: RawMaterialData) => (
 <span className='font-mono text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.purchase_price
 ? formatCurrencyDisplay(row.purchase_price, row.currency_code)
 : '-'}
 </span>
 ),
 },
 {
 accessor: 'selling_price',
 title: t('raw_material_col_selling_price'),
 render: (row: RawMaterialData) => (
 <span className='font-mono text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.selling_price
 ? formatCurrencyDisplay(row.selling_price, row.currency_code)
 : '-'}
 </span>
 ),
 },
 {
 accessor: 'currency_code',
 title: t('raw_material_col_currency'),
 hidden: true,
 },
 {
 accessor: 'itemType',
 title: t('raw_material_col_type'),
 render: (row: RawMaterialData) => (
 <span className='text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.itemType}
 </span>
 ),
 },
 {
 accessor: 'taxType',
 title: t('raw_material_col_tax'),
 render: (row: RawMaterialData) => (
 <span className='text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.taxType}
 </span>
 ),
 },
 {
 accessor: 'unit_code',
 title: t('raw_material_col_unit'),
 render: (row: RawMaterialData) => (
 <span className='text-sm font-medium font-mono text-[var(--font-teks-standar)]'>
 {row.unit_code}
 </span>
 ),
 },
 {
 accessor: 'description',
 title: t('raw_material_col_description'),
 hidden: true,
 },
 {
 accessor: 'sku',
 title: t('raw_material_col_sku'),
 hidden: true,
 },
 {
 accessor: 'barcode',
 title: t('raw_material_col_barcode'),
 hidden: true,
 },
 {
 accessor: 'weight',
 title: t('raw_material_col_weight'),
 hidden: true,
 },
 {
 accessor: 'dimensions',
 title: t('raw_material_col_dimensions'),
 hidden: true,
 },
 {
 accessor: 'action',
 title: t('raw_material_col_action'),
 sticky: 'right' as const,
 render: (row: RawMaterialData) => (
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button
 variant='ghost'
 className='h-8 w-8 p-0 hover:bg-[var(--add-save-button)]/5 dark:hover:bg-[var(--add-save-button)]/10'
 >
 <MoreHorizontal className='h-4 w-4 text-[var(--font-teks-tipis)]' />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align='end' className='w-40'>
 <DropdownMenuLabel className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
 {t('action')}
 </DropdownMenuLabel>
 <DropdownMenuItem
 onClick={() => handleOpenDetail(row.pkid)}
 className='cursor-pointer'
 >
 <Eye className='mr-2 h-4 w-4 text-[var(--add-save-button)]' />
 <span className='font-medium'>{t('view_detail')}</span>
 </DropdownMenuItem>
 {canUpdate && (
 <>
 <DropdownMenuSeparator />
 <DropdownMenuItem
 onClick={() => onEdit?.(row.pkid)}
 className='cursor-pointer'
 >
 <Edit className='mr-2 h-4 w-4 text-blue-600' />
 <span className='font-medium'>{t('edit')}</span>
 </DropdownMenuItem>
 </>
 )}
 {canDelete && (
 <>
 <DropdownMenuSeparator />
 <DropdownMenuItem
 onClick={() => handleDelete(row.pkid)}
 className='cursor-pointer text-red-600 focus:text-red-600 focus:bg-red-50 dark:text-red-400 dark:focus:text-red-400 dark:focus:bg-red-900/20'
 >
 <Trash className='mr-2 h-4 w-4' />
 <span className='font-medium'>{t('delete')}</span>
 </DropdownMenuItem>
 </>
 )}
 </DropdownMenuContent>
 </DropdownMenu>
 ),
 },
 ],
 [t, canUpdate, canDelete, onEdit, handleOpenDetail, handleDelete],
 );

 // Ensure data is an array
 const dataArray = Array.isArray(data) ? data : data ? [data] : [];

 // Map the data to include itemType, unit_code, and taxType
 const mappedData: RawMaterialData[] = dataArray.map(item => ({
 ...item,
 pkid: (item.pkid ||
 (item as { id?: number }).id ||
 (item as { item_pkid?: number }).item_pkid) as number,
 itemType: item.item_category?.name || '-',
 unit_code: item.unit?.code || '-',
 taxType: item.tax?.name || '-', // Ensure taxType is properly mapped
 }));

 return (
 <>
 <RenderDataTable
 data={mappedData}
 columns={cols}
 isLoading={isLoading}
 refetch={refetch}
 detailPath='/inventory/items/raw_material'
 action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
 rightSection={rightSection}
 sectionOrder={['search', 'columns', 'filter', 'rightSection']}
 />
 <RawMaterialDetailModal
 open={isDetailModalOpen}
 onOpenChange={handleDetailModalOpenChange}
 id={detailId}
 />
 </>
 );
};

export default RawMaterialTable;
