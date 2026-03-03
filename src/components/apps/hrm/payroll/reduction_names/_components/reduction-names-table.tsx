import { useDeleteReduction } from '@/hooks/hrm/reduction/useDeleteReduction';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  permission?: string;
  refetch?: () => void;
}
const ReductionNamesTable = <T extends object>({
  data,
  isLoading,
  permission,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteReduction } = useDeleteReduction();

  const handleDelete = async (id: number) => {
    await deleteReduction({ data: [id] });
  };

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Code' },
    { accessor: 'name', title: 'Name' },
    { accessor: 'reduction_type', title: 'Type' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderHRMDataTable
      title='Reductions'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      // hide_columns={['action']}
      deleteFunc={handleDelete}
      action={permission}
    />
  );
};

export default ReductionNamesTable;
