import axios from 'axios';
import Swal from 'sweetalert2';

import { useDeleteEmployee } from '@/hooks/hrm/employee/useDeleteEmployee';
import { useGetAllPosition } from '@/hooks/hrm/position/useGetAllPosition';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}

interface Position {
  pkid: number;
  name: string;
}

interface IProps<T extends object> {
  data?: T[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
}
const EmployeeTable = <T extends object>({
  data,
  permission,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteEmployee } = useDeleteEmployee();
  const { data: listPosition } = useGetAllPosition();

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'fullname', title: 'Name' },
    { accessor: 'join_date', title: 'Join Date' },
    { accessor: 'employment_status', title: 'Status Verifikasi' },
    { accessor: 'Position.name', title: 'Position' },
    { accessor: 'action', title: 'Action' },
  ];

  const handleDelete = async (id: string | number) => {
    try {
      await deleteEmployee(id);

      Swal.fire('Deleted!', 'Your data has been deleted.', 'success').then(
        () => {
          refetch?.();
        },
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        Swal.fire('Error!', error?.response?.data?.message, 'error');
      } else {
        Swal.fire('Error!', 'An unexpected error occurred', 'error');
      }
    }
  };
  function isNotDeleted(
    item: unknown,
  ): item is MyData & { is_deleted?: boolean } {
    return (
      typeof item === 'object' &&
      item !== null &&
      'is_deleted' in item &&
      !(item as { is_deleted?: boolean }).is_deleted
    );
  }

  const preprocessData = (data: T[] | undefined) => {
    if (!data || !listPosition) return [];
    return data.map(item => {
      const newItem = { ...item } as MyData;
      const position = listPosition?.data.find(
        (pos: Position) => pos.pkid === newItem['position_pkid'],
      );
      if (position) {
        newItem['Position'] = { name: position.name };
      }
      return newItem;
    });
  };

  const filteredData = preprocessData((data || []).filter(isNotDeleted) as T[]);

  return (
    <RenderHRMDataTable
      title='Employee'
      data={filteredData as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/employee'
      action={permission}
    />
  );
};

export default EmployeeTable;
