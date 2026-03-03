import { getTranslation } from '@/lib/lang/i18n';
import { useHardDeleteManSkill } from '@/hooks/manufacturing/man/useHardDeleteManSkill';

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
const ManTable = <T extends object>({
  data,
  isLoading,
  refetch,
  exportCSV,
}: IProps<T>) => {
  const { t } = getTranslation();
  const { mutateAsync: deleteManSKill } = useHardDeleteManSkill();

  const handleDelete = async (id: RowId) => {
    return await deleteManSKill(Number(id));
  };
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Code Man Skill' },
    { accessor: 'skill', title: 'Name Skill' },
    { accessor: 'position', title: 'Position' },
    { accessor: 'cost_per_hour', title: 'Cost Per Hour' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderDataTable
      title={t('man_skill')}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      deleteFunc={handleDelete}
      detailPath='/manufacturing/man'
      action='RUD'
      exportCSV={exportCSV}
    />
  );
};

export default ManTable;
