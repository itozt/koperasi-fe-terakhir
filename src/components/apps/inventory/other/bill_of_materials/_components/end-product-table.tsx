import { useDeleteInventoryReceive } from '@/hooks/inventory/inventory_receive/useDeleteInventoryReceive';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
}

const EndProductInBillOfMaterialTable = <T extends object>({
  data,
  isLoading,
  refetch,
  canUpdate,
  canDelete,
}: IProps<T>) => {
  const { mutateAsync: deleteInventoryReceive } = useDeleteInventoryReceive();

  const handleDelete = async (id: RowId) => {
    return await deleteInventoryReceive(Number(id));
  };

  const cols = [
    { accessor: 'code', title: 'BOM Code' },
    { accessor: 'name', title: 'Item Name' },
    { accessor: 'unit_name', title: 'Unit Name' },
    { accessor: 'unit_category', title: 'Unit Category' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='End Product For Bill Of Material Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      deleteFunc={handleDelete}
      detailPath='/inventory/bill_of_materials'
    />
  );
};

export default EndProductInBillOfMaterialTable;
