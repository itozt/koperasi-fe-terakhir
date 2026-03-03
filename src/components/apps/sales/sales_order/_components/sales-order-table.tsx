import { useHardDeleteSalesOrder } from '@/hooks/sales/sales_order/useHardDeleteSalesOrder';

import RenderDataTable, {
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';
import { ApiResponseMeta } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  createdAt: string;
}
interface IProps<T extends object> {
  data?: T[];
  meta?: ApiResponseMeta;
  isLoading?: boolean;
  refetch?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSearch?: (query: string) => void;
}

const SalesOrderTable = <T extends object>({
  data,
  meta,
  isLoading,
  refetch,
  canUpdate,
  canDelete,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearch,
}: IProps<T>) => {
  const { mutateAsync: hardDeletePurchaseOrder } = useHardDeleteSalesOrder();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Kode Sales' },
    {
      accessor: 'order_date',
      title: 'Order Date',
    },
    {
      accessor: 'delivery_date',
      title: 'Delivery Date',
    },
    { accessor: 'total_amount', title: 'Total Harga' },

    { accessor: 'description', title: 'Description' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'delivery_status', title: 'Delivery Status' },
    { accessor: 'payment_status', title: 'Payment Status' },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await hardDeletePurchaseOrder(Number(id));
  };

  return (
    <RenderDataTable
      title='Sales Order Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      detailPath='/sales/sales_order'
      deleteFunc={handleDeleteRow}
      paginationMode='server'
      meta={meta}
      serverPage={page}
      serverPageSize={pageSize}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPageSizeChange}
      onServerSearch={onSearch}
    />
  );
};

export default SalesOrderTable;
