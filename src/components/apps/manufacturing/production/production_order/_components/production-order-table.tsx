import { useDeleteAssetCategory } from '@/hooks/fixed_asset/asset_category/useDeleteAssetCategory';

import RenderDataTable from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
  start: string;
  end: string;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
}
const ProductionOrderTable = <T extends object>({
  data,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteAssetCategory } = useDeleteAssetCategory();

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Kode Permintaan Produksi' },
    {
      accessor: 'start_date',
      title: 'Waktu Mulai Produksi',
    },
    {
      accessor: 'end_date',
      title: 'Waktu Selesai Produksi',
    },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='Production Order'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={deleteAssetCategory}
      detailPath='/manufacturing/production_order'
      action='R'
    />
  );
};

export default ProductionOrderTable;
