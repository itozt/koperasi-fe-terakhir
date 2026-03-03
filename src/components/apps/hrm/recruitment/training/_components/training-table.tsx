import axios from 'axios';
import Swal from 'sweetalert2';

import { useDeleteTraining } from '@/hooks/hrm/training/useDeleteTraining';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
}
const TrainingTable = <T extends object>({
  data,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteTraining } = useDeleteTraining();
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Code' },
    { accessor: 'title', title: 'Title' },
    { accessor: 'training_type', title: 'Type' },
    { accessor: 'start_date', title: 'Start' },
    { accessor: 'end_date', title: 'End' },
    { accessor: 'provider', title: 'Provider' },
    { accessor: 'action', title: 'Action' },
  ];
  const handleDelete = async (id: string | number) => {
    try {
      await deleteTraining(Number(id));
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
      title='Training'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/training'
      action='RUD'
    />
  );
};
export default TrainingTable;
