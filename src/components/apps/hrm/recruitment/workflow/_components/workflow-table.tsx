import axios from 'axios';
import Swal from 'sweetalert2';

import { useDeleteWorkflow } from '@/hooks/hrm/workflow/useDeleteWorkflow';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
}
const WorkflowTable = <T extends object>({
  data,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteWorkflow } = useDeleteWorkflow();
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'employee_pkid', title: 'Employee' },
    { accessor: 'workflow_type', title: 'Type' },
    { accessor: 'date', title: 'Date' },
    { accessor: 'urgency_days', title: 'Urgency (days)' },
    { accessor: 'notes', title: 'Notes' },
    { accessor: 'action', title: 'Action' },
  ];
  const handleDelete = async (id: string | number) => {
    try {
      await deleteWorkflow(Number(id));
      refetch?.();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        Swal.fire('Error!', error?.response?.data?.message, 'error');
      } else {
        Swal.fire('Error!', 'An unexpected error occurred', 'error');
      }
    }
  };
  return (
    <RenderHRMDataTable
      title='Workflow'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/workflow'
      action='RUD'
    />
  );
};
export default WorkflowTable;
