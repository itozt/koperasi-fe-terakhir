import axios from 'axios';
import Swal from 'sweetalert2';

import { useGetAllDepartment } from '@/hooks/hrm/department/useGetAllDepartment';
import { useDeletePosition } from '@/hooks/hrm/position/useDeletePosition';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface MyData {
  [key: string]: unknown;
}

interface Department {
  pkid: number;
  name: string;
}

interface IProps<T extends object> {
  data?: T[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
}

const PositionTable = <T extends MyData>({
  data,
  permission,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deletePosition } = useDeletePosition();
  const { data: listDepartment } = useGetAllDepartment();

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Code' },
    { accessor: 'name', title: 'Name' },
    { accessor: 'Department.name', title: 'Department' },
    { accessor: 'level', title: 'Level' },
    { accessor: 'position_category', title: 'Category' },
    { accessor: 'employment_type', title: 'Employment Type' },
    { accessor: 'current_headcount', title: 'Current Headcount' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  const handleDelete = async (id: string | number) => {
    try {
      await deletePosition(id);
      Swal.fire('Deleted!', 'Your data has been deleted.', 'success').then(
        () => {
          refetch?.();
        },
      );
    } catch (error) {
      if (axios.isAxiosError(error)) {
        Swal.fire('Error!', error?.response?.data, 'error');
      } else {
        Swal.fire('Error!', 'An unexpected error occurred', 'error');
      }
    }
  };

  // Preprocess data to add Department.name
  const preprocessData = (data: T[] | undefined) => {
    if (!data || !listDepartment) return [];
    return data.map(item => {
      const newItem = { ...item } as MyData;
      const department = listDepartment?.data.find(
        (dept: Department) => dept.pkid === newItem['department_pkid'],
      );
      if (department) {
        newItem['Department'] = { name: department.name };
      }
      return newItem;
    });
  };

  return (
    <RenderHRMDataTable
      title='Position'
      data={preprocessData(data) as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/information_management/position'
      action={permission}
    />
  );
};

export default PositionTable;
