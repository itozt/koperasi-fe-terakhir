import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';
import { useApproveReceiveProduct } from '@/hooks/manufacturing/receive_product/useApproveReceiveProduct';

import RenderDataTable from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  production_order_info: {
    pkid: number;
    code: string;
    warehouse_name: string;
    item_name: string;
    quantity: number;
  };
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const ReceiveProductTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();
  const { mutateAsync: approveReceiveProduct } = useApproveReceiveProduct();
  const cols = [
    {
      accessor: 'production_order_info',
      title: 'pkid',
      render: (row: MyData) => {
        return row.production_order_info.pkid;
      },
    },
    {
      accessor: 'production_order_info_code',
      title: 'Production Order Code',
      render: (row: MyData) => {
        return row.production_order_info.code;
      },
    },
    {
      accessor: 'production_order_info_warehouse_name',
      title: 'Warehouse Name',
      render: (row: MyData) => {
        return row.production_order_info.warehouse_name;
      },
    },
    {
      accessor: 'production_order_info_item_name',
      title: 'Item Name',
      render: (row: MyData) => {
        return row.production_order_info.item_name;
      },
    },
    {
      accessor: 'production_request_info_quantity',
      title: 'Quantity Request',
      render: (row: MyData) => {
        return (
          <div className='text-right'>
            {new Intl.NumberFormat('id-ID').format(
              parseFloat(
                row.production_order_info?.quantity as unknown as string,
              ),
            )}
          </div>
        );
      },
    },
    { accessor: 'action', title: 'Action' },
  ];
  return (
    <RenderDataTable
      title='Receive Product'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={deleteAssetCategory}
      approveFunc={approveReceiveProduct}
      customDetailPath='production_order_info'
      detailPath='/manufacturing/receive_product'
      action='RA'
      exportCSV={exportCSV}
    />
  );
};

export default ReceiveProductTable;
