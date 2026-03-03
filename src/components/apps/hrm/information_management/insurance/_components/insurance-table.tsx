import { useDeleteInsurance } from '@/hooks/hrm/insurance/useDeleteInsurance';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
}
const InsuranceTable = <T extends object>({
  data,
  permission,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteInsurance } = useDeleteInsurance();

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'name', title: 'Name' },
    { accessor: 'address', title: 'Address' },
    { accessor: 'phone', title: 'Phone' },
    { accessor: 'email', title: 'Email' },
    { accessor: 'contribution_type', title: 'Type' },
    { accessor: 'fixed_amount', title: 'Amount' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderHRMDataTable
      title='Insurance'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={deleteInsurance}
      detailPath='/hrm/information_management/insurance'
      action={permission}
    />
  );
};

export default InsuranceTable;
