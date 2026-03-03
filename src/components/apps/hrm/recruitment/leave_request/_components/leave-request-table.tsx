import { useDeleteLeaveRequest } from '@/hooks/hrm/leave_request/useDeleteLeaveRequest';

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
const LeaveRequestTable = <T extends object>({
  data,
  permission,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteLeaveRequest } = useDeleteLeaveRequest();

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'employee.fullname', title: 'Employee' },
    { accessor: 'leave_type', title: 'Leave Type' },
    { accessor: 'start_date', title: 'Start Date' },
    { accessor: 'end_date', title: 'End Date' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  const handleDelete = async (id: string | number) => {
    try {
      await deleteLeaveRequest(id);
      refetch?.();
    } catch {
      // handle error
    }
  };

  return (
    <RenderHRMDataTable
      title='Leave Request'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/leave_request'
      hide_columns={[]}
      action={permission}
    />
  );
};

export default LeaveRequestTable;
