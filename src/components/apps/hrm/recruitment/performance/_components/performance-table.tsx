import axios from 'axios';
import Swal from 'sweetalert2';

import { useDeletePerformance } from '@/hooks/hrm/performance/useDeletePerformance';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

import { PerformanceAttributes } from '@/helpers/utils/hrm/performance';

interface IProps {
  data?: PerformanceAttributes[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
}
const PerformanceTable = ({ data, permission, isLoading, refetch }: IProps) => {
  const { mutateAsync: deletePerformance } = useDeletePerformance();
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'employee_pkid', title: 'Employee' },
    { accessor: 'review_period_start', title: 'Start' },
    { accessor: 'review_period_end', title: 'End' },
    { accessor: 'review_date', title: 'Review Date' },
    { accessor: 'reviewer_pkid', title: 'Reviewer' },
    { accessor: 'score', title: 'Score' },
    { accessor: 'rating', title: 'Rating' },
    { accessor: 'action', title: 'Action' },
  ];
  const handleDelete = async (id: string | number) => {
    try {
      await deletePerformance(Number(id));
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
      title='Performance'
      data={(data || []).map(item => ({ ...item }))}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/performance'
      action={permission}
    />
  );
};
export default PerformanceTable;
