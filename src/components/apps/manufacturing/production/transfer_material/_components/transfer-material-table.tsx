import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';
import { useBulkUpdateTransferMaterialByProductionOrderPkid } from '@/hooks/manufacturing/transfer_material/useBulkUpdateTransferMaterialByProductionOrderPkid';

import RenderDataTable from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  production_request_info: {
    pkid: string;
    code: string;
    item_name: string;
    quantity: number;
  };
  transfer_materials: {
    code: string;
  };
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const TransferMaterialTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();
  const { mutateAsync: bulkUpdateTransferMaterial } =
    useBulkUpdateTransferMaterialByProductionOrderPkid();
  const cols = [
    {
      accessor: 'production_request_info',
      title: 'pkid',
      render: (row: MyData) => row.production_request_info?.pkid,
    },
    {
      accessor: 'production_request_code',
      title: 'Production Request Code',
      render: (row: MyData) => row.production_request_info?.code,
    },
    {
      accessor: 'production_request_info_item_name',
      title: 'Item Name',
      render: (row: MyData) => row.production_request_info?.item_name,
    },
    {
      accessor: 'production_request_info_quantity',
      title: 'Quantity Request',
      render: (row: MyData) => {
        return (
          <div className='text-right'>
            {new Intl.NumberFormat('id-ID').format(
              parseFloat(
                row.production_request_info?.quantity as unknown as string,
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
      title='Transfer Material'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['production_request_info']}
      deleteFunc={deleteAssetCategory}
      approveFunc={bulkUpdateTransferMaterial}
      customDetailPath='production_request_info'
      detailPath='/manufacturing/transfer_material'
      action='RA'
      exportCSV={exportCSV}
    />
  );
};

export default TransferMaterialTable;
