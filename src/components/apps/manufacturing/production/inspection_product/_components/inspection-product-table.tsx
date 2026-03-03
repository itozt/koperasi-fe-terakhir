import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';
import { useApproveInspectionProduct } from '@/hooks/manufacturing/inspection_product/useApproveInspectionProduct';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  production_order_info: {
    pkid: number;
    code: string;
    warehouse_name: string;
    item_name: string;
    quantity: number;
  };
  inspection_products: {
    pkid: number;
    code: string;
  };
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const InspectionProductTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();
  const { mutateAsync: approveInspectionProduct } =
    useApproveInspectionProduct();

  const handleDelete = async (id: RowId) => {
    return await deleteAssetCategory(Number(id));
  };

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
      title='Inspection Product'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      approveFunc={approveInspectionProduct}
      customDetailPath='production_order_info'
      detailPath='/manufacturing/inspection_product'
      action='RU'
      exportCSV={exportCSV}
    />
  );
};

export default InspectionProductTable;
