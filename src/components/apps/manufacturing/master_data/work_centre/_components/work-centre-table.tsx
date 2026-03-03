import { useHardDeleteWorkCenter } from '@/hooks/manufacturing/work_centre/useHardDeleteWorkCenter';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const WorkCentreTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteWorkCenter } = useHardDeleteWorkCenter();

  const handleDelete = async (id: RowId) => {
    return await deleteWorkCenter(Number(id));
  };

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'name', title: 'Nama' },
    {
      accessor: 'capacity',
      title: 'Capacity',
      render: (row: MyData) => (
        <div className='text-right'>
          {formatNumberDisplay(row.capacity as number)}
        </div>
      ),
    },
    {
      accessor: 'operating_hours',
      title: 'Operating Hours',
      render: (row: MyData) => (
        <div className='text-right'>
          {formatNumberDisplay(row.operating_hours as number)}
        </div>
      ),
    },
    {
      accessor: 'cost_per_hour',
      title: 'Cost Per Hour',
      render: (row: MyData) => (
        <div className='text-right'>
          {formatNumberDisplay(row.cost_per_hour as number)}
        </div>
      ),
    },
    { accessor: 'location', title: 'Lokasi' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='Work Centre'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      detailPath='/manufacturing/work_centre'
      action='RUD'
      exportCSV={exportCSV}
    />
  );
};

export default WorkCentreTable;
