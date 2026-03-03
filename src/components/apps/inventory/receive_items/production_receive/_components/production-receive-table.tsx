'use client';

import { useDeleteInventoryReceive } from '@/hooks/inventory/inventory_receive/useDeleteInventoryReceive';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

import { InventoryReceiveItemProperty } from '@/helpers/utils/inventory/inventory_receive_item';

interface IProductionReceiveTableProps {
  data: InventoryReceiveItemProperty[];
  isLoading: boolean;
  refetch: () => void;
  handleEdit: (pkid: number) => void;
}

const ProductionReceiveTable = ({
  data,
  isLoading,
  refetch,
  handleEdit,
}: IProductionReceiveTableProps) => {
  const { mutateAsync: deleteInventoryReceive } = useDeleteInventoryReceive();

  const handleDelete = async (id: RowId) => {
    return await deleteInventoryReceive(Number(id));
  };

  const cols = [
    { accessor: 'pkid', title: 'ID', sortable: true },
    { accessor: 'code', title: 'Code', sortable: true },
    { accessor: 'reference_number', title: 'Reference Code', sortable: true },
    { accessor: 'warehouse.name', title: 'Warehouse', sortable: true },
    { accessor: 'received_date', title: 'Received Date', sortable: true },
    { accessor: 'status', title: 'Status', sortable: true },
    { accessor: 'action', title: 'Action', textAlign: 'center' },
  ];

  return (
    <RenderDataTable
      title='Production Receive List'
      data={data}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action='RUD'
      deleteFunc={handleDelete}
      onEditRow={(row: InventoryReceiveItemProperty) =>
        handleEdit(row.pkid as number)
      }
      detailPath='/inventory/receive_items/production_receive'
    />
  );
};

export default ProductionReceiveTable;
