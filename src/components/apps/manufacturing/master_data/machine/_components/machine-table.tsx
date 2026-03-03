import { useHardDeleteMachine } from '@/hooks/manufacturing/machine/useHardDeleteMachine';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

import { Asset } from '@/helpers/utils/fixed_asset/general';

interface MyData {
  [key: string]: unknown;
  asset: Asset;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const MachineTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { mutateAsync: deleteMachine } = useHardDeleteMachine();
  const handleDelete = async (id: RowId) => {
    return await deleteMachine(Number(id));
  };
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'name', title: 'Name' },
    { accessor: 'code', title: 'Code' },
    { accessor: 'cost_per_hour', title: 'Biaya / jam' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'is_active', title: 'Is Active' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title='Machine'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      detailPath='/manufacturing/machine'
      action='RUD'
      exportCSV={exportCSV}
    />
  );
};

export default MachineTable;
