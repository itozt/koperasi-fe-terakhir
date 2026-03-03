'use client';

import { useDeleteInventoryTransfer } from '@/hooks/inventory/inventory_transfer/useDeleteInventoryTransfer';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

import { InventoryTransferItemProperty } from '@/helpers/utils/inventory/inventory_transfer_item';

interface IPurchaseReturnsTableProps {
  data: InventoryTransferItemProperty[];
  isLoading: boolean;
  refetch: () => void;
  handleEdit: (pkid: number) => void;
}

const PurchaseReturnsTable = ({
  data,
  isLoading,
  refetch,
  handleEdit,
}: IPurchaseReturnsTableProps) => {
  const { mutateAsync: deleteInventoryTransfer } = useDeleteInventoryTransfer();

  const handleDelete = async (id: RowId) => {
    return await deleteInventoryTransfer(Number(id));
  };

  const cols = [
    { accessor: 'pkid', title: 'ID', sortable: true },
    { accessor: 'code', title: 'Code', sortable: true },
    {
      accessor: 'reference_number',
      title: 'Purchase Order Code',
      sortable: true,
    },
    {
      accessor: 'from_warehouse.name',
      title: 'From Warehouse',
      sortable: true,
    },
    { accessor: 'transfer_date', title: 'Return Date', sortable: true },
    { accessor: 'status', title: 'Status', sortable: true },
    { accessor: 'action', title: 'Action', textAlign: 'center' },
  ];

  return (
    <RenderDataTable
      title='Purchase Returns List'
      data={data}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action='RUD'
      deleteFunc={handleDelete}
      onEditRow={(row: InventoryTransferItemProperty) =>
        handleEdit(row.pkid as number)
      }
      detailPath='/inventory/transfer_items/purchase_returns'
    />
  );
};

export default PurchaseReturnsTable;
