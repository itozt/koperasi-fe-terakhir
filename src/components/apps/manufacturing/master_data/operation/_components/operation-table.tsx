import { getTranslation } from '@/lib/lang/i18n';
import { useHardDeleteOperation } from '@/hooks/manufacturing/operation/useHardDeleteOperation';

import RenderDataTable, { RowId } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}
const OperationTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { t } = getTranslation();
  const { mutateAsync: deleteOperation } = useHardDeleteOperation();

  const handleDelete = async (id: RowId) => {
    return await deleteOperation(Number(id));
  };

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'name', title: 'Nama' },
    { accessor: 'location', title: 'Lokasi' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title={t('operation')}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      detailPath='/manufacturing/operation'
      action='RUD'
      exportCSV={exportCSV}
    />
  );
};

export default OperationTable;
