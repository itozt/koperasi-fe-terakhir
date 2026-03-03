import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  item_info: ItemInfo;
}
type ItemInfo = {
  pkid: number;
  code: string;
  name: string;
};

interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const RoutingTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();

  const handleDelete = async (id: RowId) => {
    return await deleteAssetCategory(Number(id));
  };

  const cols = [
    {
      accessor: 'item_info',
      title: 'ID',
      render: (row: MyData) => row.item_info?.pkid,
    },
    {
      accessor: 'item_info_code',
      title: 'Code',
      render: (row: MyData) => row.item_info?.code,
    },
    {
      accessor: 'item_info_name',
      title: 'Name',
      render: (row: MyData) => row.item_info?.name,
    },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='Routing'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      customDetailPath='item_info'
      detailPath='/manufacturing/routing'
      action='RUD'
      exportCSV={exportCSV}
    />
  );
};

export default RoutingTable;
