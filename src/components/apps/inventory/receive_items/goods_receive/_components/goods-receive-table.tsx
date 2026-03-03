import { useDeleteInventoryReceive } from '@/hooks/inventory/inventory_receive/useDeleteInventoryReceive';

import { InventoryTypeLabel } from '@/components/apps/inventory/_components/inventory_type_label';
import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  handleEdit: (pkid: number) => void;
}

const GoodsReceiveTable = <T extends object>({
  data,
  isLoading,
  refetch,
  handleEdit,
}: IProps<T>) => {
  const { mutateAsync: deleteInventoryReceive } = useDeleteInventoryReceive();

  const handleDelete = async (id: RowId) => {
    return await deleteInventoryReceive(Number(id));
  };

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'received_date', title: 'Date' },
    {
      accessor: 'type',
      title: 'Type',
      render: (row: MyData) => (
        <InventoryTypeLabel
          type={row.type as 'purchase' | 'sales' | 'production'}
        />
      ),
    },

    { accessor: 'reference_number', title: 'Reference Number' },
    { accessor: 'description', title: 'Description' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='Goods Receive Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action='RUD'
      deleteFunc={handleDelete}
      onEditRow={(row: MyData) => handleEdit(row.pkid as number)}
      detailPath='/inventory/receive_items/goods_receive'
    />
  );
};

export default GoodsReceiveTable;
