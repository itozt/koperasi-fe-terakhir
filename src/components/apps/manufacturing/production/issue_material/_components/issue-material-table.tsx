import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';
import { useBulkUpdateIssueMaterialByProductionOrderPkid } from '@/hooks/manufacturing/issue_material/useBulkUpdateIssueMaterialByProductionOrderPkid';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  production_request_info: {
    pkid: number;
    code: string;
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
const IssueMaterialTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();
  const { mutateAsync: bulkUpdateIssueMaterial } =
    useBulkUpdateIssueMaterialByProductionOrderPkid();

  const handleDelete = async (id: RowId) => {
    return await deleteAssetCategory(Number(id));
  };

  const cols = [
    {
      accessor: 'production_request_info',
      title: 'pkid',
      render: (row: MyData) => row.production_request_info?.pkid,
    },
    {
      accessor: 'Production Request Code',
      title: 'Code',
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
      title='Issue Material'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      detailPath='/manufacturing/issue_material'
      approveFunc={bulkUpdateIssueMaterial}
      customDetailPath='production_request_info'
      action='RA'
      exportCSV={exportCSV}
    />
  );
};

export default IssueMaterialTable;
