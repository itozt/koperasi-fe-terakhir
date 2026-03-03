'use client';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

interface MyData {
 [key: string]: unknown;
}

interface IntermediateGoodsData extends MyData {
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
 item_category: { name: string } | null;
 item_category_pkid: number;
 unit: { name: string; code: string } | null;
 unit_pkid: number;
 tax: { name: string } | null;
 tax_pkid: number | null;
 itemType: string;
 unit_code: string;
 taxType: string;
}

interface IntermediateGoodsTableProps {
 data: IntermediateGoodsData[];
 isLoading: boolean;
 refetch?: () => void;
 canUpdate?: boolean;
 canDelete?: boolean;
 onEdit: (pkid: number) => void;
 rightSection?: React.ReactNode;
}

const IntermediateGoodsTable: React.FC<IntermediateGoodsTableProps> = ({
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

 const handleDelete = async (id: RowId) => {
 return await deleteItem(Number(id));
 };

 const cols = useMemo(
 () => [
 {
 accessor: 'code',
 title: t('intermediate_good_col_code'),
 render: (row: IntermediateGoodsData) => (
 <span className='font-mono text-sm font-bold text-[var(--add-save-button)]'>
 {row.code}
 </span>
 ),
 },
 {
 accessor: 'name',
 title: t('intermediate_good_col_name'),
 render: (row: IntermediateGoodsData) => (
 <span className='text-sm font-semibold text-[var(--font-teks-tebal)]'>
 {row.name}
 </span>
 ),
 },
 {
 accessor: 'purchase_price',
 title: t('intermediate_good_col_purchase_price'),
 render: (row: IntermediateGoodsData) => (
 <span className='font-mono text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.purchase_price
 ? formatCurrencyDisplay(row.purchase_price, row.currency_code)
 : '-'}
 </span>
 ),
 },
 {
 accessor: 'selling_price',
 title: t('intermediate_good_col_selling_price'),
 render: (row: IntermediateGoodsData) => (
 <span className='font-mono text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.selling_price
 ? formatCurrencyDisplay(row.selling_price, row.currency_code)
 : '-'}
 </span>
 ),
 },
 {
 accessor: 'itemType',
 title: t('intermediate_good_col_type'),
 render: (row: IntermediateGoodsData) => (
 <span className='text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.itemType}
 </span>
 ),
 },
 {
 accessor: 'taxType',
 title: t('intermediate_good_col_tax'),
 render: (row: IntermediateGoodsData) => (
 <span className='text-sm font-medium text-[var(--font-teks-standar)]'>
 {row.taxType}
 </span>
 ),
 },
 {
 accessor: 'unit_code',
 title: t('intermediate_good_col_unit'),
 render: (row: IntermediateGoodsData) => (
 <span className='text-sm font-medium font-mono text-[var(--font-teks-standar)]'>
 {row.unit_code}
 </span>
 ),
 },
 {
 accessor: 'action',
 title: t('intermediate_good_col_action'),
 sticky: 'right' as const,
 },
 ],
 [t],
 );

 const dataArray = Array.isArray(data) ? data : data ? [data] : [];

 const mappedData: IntermediateGoodsData[] = dataArray.map(item => ({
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
 <RenderDataTable
 data={mappedData}
 columns={cols}
 isLoading={isLoading}
 refetch={refetch}
 deleteFunc={handleDelete}
 detailPath='/inventory/items/intermediate_good'
 action={`R${canUpdate ? 'U' : ''} ${canDelete ? 'D' : ''}`}
 onEditRow={row => onEdit(row.pkid)}
 rightSection={rightSection}
 sectionOrder={['search', 'columns', 'filter', 'rightSection']}
 />
 );
};

export default IntermediateGoodsTable;
