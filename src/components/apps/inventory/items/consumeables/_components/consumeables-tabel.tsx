import { useDeleteItem } from '@/hooks/inventory/items/item/useDeleteItem';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}

interface ConsumeablesData extends MyData {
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
  data?: ConsumeablesData[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}

const ConsumeablesTable: React.FC<IProps> = ({
  data,
  isLoading,
  refetch,
  canUpdate,
  canDelete,
}) => {
  const { mutateAsync: deleteItem } = useDeleteItem();
  const cols = [
    { accessor: 'code', title: 'Item Code' },
    { accessor: 'name', title: 'Item Name' },
    { accessor: 'purchase_price', title: 'Purchase Price (Rp)' },
    { accessor: 'selling_price', title: 'Selling Price (Rp)' },
    { accessor: 'currency_code', title: 'Currency' },
    { accessor: 'itemType', title: 'Item Type' },
    { accessor: 'taxType', title: 'Tax Name' }, // Add this line
    { accessor: 'unit_code', title: 'Unit' },
    { accessor: 'description', title: 'Description' },
    { accessor: 'sku', title: 'SKU' },
    { accessor: 'barcode', title: 'Barcode' },
    { accessor: 'weight', title: 'Weight' },
    { accessor: 'dimensions', title: 'Dimensions' },
    { accessor: 'action', title: 'Action' },
  ];

  // Ensure data is an array
  const dataArray = Array.isArray(data) ? data : data ? [data] : [];

  // Map the data to include itemType, unit_code, and taxType
  const mappedData: ConsumeablesData[] = dataArray.map(item => ({
    ...item,
    pkid: (item.pkid ||
      (item as { id?: number }).id ||
      (item as { item_pkid?: number }).item_pkid) as number,
    itemType: item.item_category?.name || '-',
    unit_code: item.unit?.code || '-',
    taxType: item.tax?.name || '-', // Ensure taxType is properly mapped
  }));

  const handleDelete = async (id: RowId) => {
    return await deleteItem(Number(id));
  };

  return (
    <RenderDataTable
      title='Consumeables'
      data={mappedData}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/inventory/items/consumeables'
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
    />
  );
};

export default ConsumeablesTable;
