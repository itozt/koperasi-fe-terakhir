import axios from 'axios';
import { Edit, Eye, MoreHorizontal, Package, Trash2 } from 'lucide-react';
import { useRouter } from 'next/navigation';
import React, { useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { toast } from 'sonner';

import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';

import RenderDataTable from '@/components/commons/data-tables';
import { Button } from '@/components/ui/button';
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { setPkid } from '@/store/themeConfigSlice';

interface OperationalSuppliesData {
 pkid: number;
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
 item_category?: { name: string; pkid?: number };
 unit?: { code: string; pkid?: number };
 tax?: { name: string; pkid?: number };
 item_category_pkid?: number;
 unit_pkid?: number;
 tax_pkid?: number;
 itemType: string;
 taxType: string;
 unit_code: string;
}

interface IProps {
 data?: OperationalSuppliesData[];
 isLoading?: boolean;
 refetch?: () => void;
 canUpdate?: boolean;
 canDelete?: boolean;
}

const OperationalSuppliesTable: React.FC<IProps> = ({
 data,
 isLoading,
 refetch,
 canDelete,
 canUpdate,
}) => {
 const { t } = useTranslation();
 const router = useRouter();
 const dispatch = useDispatch();
 const { mutateAsync: deleteItem } = useDeleteItem();

 const handleAction = useCallback(
 (action: 'view' | 'edit' | 'delete', item: OperationalSuppliesData) => {
 if (action === 'view') {
 router.push(`/inventory/items/operational_supplies/${item.pkid}`);
 } else if (action === 'edit') {
 dispatch(setPkid(item.pkid));
 // Note: The parent component handles opening the edit modal via setModalEdit
 } else if (action === 'delete') {
 if (window.confirm(t('delete_confirmation_message'))) {
 toast.promise(deleteItem(item.pkid), {
 loading: t('deleting_item'),
 success: () => {
 refetch?.();
 return t('item_deleted_success');
 },
 error: (error: unknown) => {
 let errorMessage = t('item_deleted_error');
 if (axios.isAxiosError(error)) {
 errorMessage = error.response?.data?.message || error.message;
 } else if (error instanceof Error) {
 errorMessage = error.message;
 }
 return errorMessage;
 },
 });
 }
 }
 },
 [router, dispatch, deleteItem, refetch, t],
 );

 const cols = [
 {
 accessor: 'code',
 title: t('operational_supply_col_item_code'),
 render: (item: OperationalSuppliesData) => (
 <span className='font-mono font-medium text-[var(--add-save-button)]'>
 {item.code}
 </span>
 ),
 },
 {
 accessor: 'name',
 title: t('operational_supply_col_item_name'),
 render: (item: OperationalSuppliesData) => (
 <span className='font-semibold text-[var(--font-teks-tebal)]'>{item.name}</span>
 ),
 },
 {
 accessor: 'purchase_price',
 title: t('operational_supply_col_purchase_price'),
 render: (item: OperationalSuppliesData) => (
 <span className='font-medium text-[var(--font-teks-standar)]'>
 {item.currency_code}{''}
 {Number(item.purchase_price || 0).toLocaleString()}
 </span>
 ),
 },
 {
 accessor: 'selling_price',
 title: t('operational_supply_col_selling_price'),
 render: (item: OperationalSuppliesData) => (
 <span className='font-medium text-[var(--font-teks-standar)]'>
 {item.currency_code}{''}
 {Number(item.selling_price || 0).toLocaleString()}
 </span>
 ),
 },
 {
 accessor: 'itemType',
 title: t('operational_supply_col_item_type'),
 render: (item: OperationalSuppliesData) => (
 <span className='inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--background-tabel)] text-[var(--font-teks-tebal)] border border-[var(--garis-tabel-stroke-button)]'>
 <Package className='w-3 h-3 mr-1 text-[var(--font-teks-tipis)]' />
 {item.itemType}
 </span>
 ),
 },
 {
 accessor: 'taxType',
 title: t('operational_supply_col_tax'),
 },
 {
 accessor: 'unit_code',
 title: t('operational_supply_col_unit'),
 render: (item: OperationalSuppliesData) => (
 <span className='px-2 py-1 rounded bg-[var(--add-save-button)]/5 text-[var(--add-save-button)] border border-[var(--add-save-button)]/10 text-xs font-bold'>
 {item.unit_code}
 </span>
 ),
 },
 {
 accessor: 'action',
 title: t('action'),
 render: (item: OperationalSuppliesData) => (
 <DropdownMenu>
 <DropdownMenuTrigger asChild>
 <Button
 variant='ghost'
 className='h-8 w-8 p-0 hover:bg-[var(--add-save-button)]/5 hover:text-[var(--add-save-button)] transition-colors'
 >
 <MoreHorizontal className='h-4 w-4' />
 </Button>
 </DropdownMenuTrigger>
 <DropdownMenuContent align='end' className='w-40'>
 <DropdownMenuItem
 onClick={() => handleAction('view', item)}
 className='flex items-center'
 >
 <Eye className='mr-2 h-4 w-4' />
 {t('view')}
 </DropdownMenuItem>
 {canUpdate && (
 <DropdownMenuItem
 onClick={() => {
 handleAction('edit', item);
 // The parent handles modal state
 }}
 className='flex items-center text-[var(--add-save-button)] focus:text-[var(--add-save-button)] focus:bg-[var(--add-save-button)]/5'
 >
 <Edit className='mr-2 h-4 w-4' />
 {t('edit')}
 </DropdownMenuItem>
 )}
 {canDelete && (
 <DropdownMenuItem
 onClick={() => handleAction('delete', item)}
 className='flex items-center text-red-600 focus:text-red-600 focus:bg-red-50'
 >
 <Trash2 className='mr-2 h-4 w-4' />
 {t('delete')}
 </DropdownMenuItem>
 )}
 </DropdownMenuContent>
 </DropdownMenu>
 ),
 },
 ];

 const dataArray: OperationalSuppliesData[] = Array.isArray(data)
 ? data
 : data
 ? [data]
 : [];

 const mappedData: OperationalSuppliesData[] = dataArray.map(item => ({
 ...item,
 pkid: (item.pkid ||
 (item as { id?: number }).id ||
 (item as { item_pkid?: number }).item_pkid) as number,
 itemType: String(
 item.item_category?.name || item.item_category_pkid || '-',
 ),
 unit_code: String(item.unit?.code || item.unit_pkid || '-'),
 taxType: String(item.tax ? item.tax.name : item.tax_pkid || '-'),
 }));

 return (
 <div className='rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-white shadow-sm overflow-hidden'>
 <RenderDataTable
 title={t('operational_supplies_table_title')}
 data={mappedData}
 columns={cols}
 isLoading={isLoading}
 refetch={refetch}
 />
 </div>
 );
};

export default OperationalSuppliesTable;
