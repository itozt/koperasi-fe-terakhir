import { useDeleteAllowance } from '@/hooks/hrm/allowance/useDeleteAllowance';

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
const AllowancesTable = <T extends object>({
  data,
  isLoading,
  permission,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteAllowance } = useDeleteAllowance();

  const cols = [
    { accessor: 'code', title: 'Code', sortable: true },
    { accessor: 'name', title: 'Name', sortable: true },
    { accessor: 'allowance_type', title: 'Type', sortable: true },
    { accessor: 'calculation_type', title: 'Calculation', sortable: true },
    { accessor: 'recurring_type', title: 'Recurring', sortable: true },
    { accessor: 'status', title: 'Status', sortable: true },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderHRMDataTable
      title='Allowances'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={deleteAllowance}
      detailPath='/hrm/payroll/allowances'
      action={permission}
    />
  );
};

export default AllowancesTable;
