import axios from 'axios';
import Swal from 'sweetalert2';

import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useDeleteRecruitmentRequest } from '@/hooks/hrm/recruitment_request/useDeleteRecruitmentRequest';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

interface Employee {
  pkid: number;
  fullname: string;
  recruitment_request_pkid?: number;
}
interface RecruitmentRequestTableRow {
  pkid: number;
  filled_count?: number;
  [key: string]: unknown;
}

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
}
const RecruitmentRequestTable = <T extends object>({
  data,
  permission,
  isLoading,
  refetch,
}: IProps<T>) => {
  const { mutateAsync: deleteRecruitmentRequest } =
    useDeleteRecruitmentRequest();
  const { data: listEmployee } = useGetAllEmployee();

  const tableData: RecruitmentRequestTableRow[] = (
    (data as RecruitmentRequestTableRow[]) || []
  ).map(req => {
    const filled = listEmployee?.data
      ? (listEmployee.data as Employee[]).filter(
          emp => emp.recruitment_request_pkid === req.pkid,
        ).length
      : req.filled_count || 0;
    return {
      ...req,
      filled_count: filled,
    };
  });

  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'position.name', title: 'Posisi' },
    { accessor: 'position.department.name', title: 'Department' },
    { accessor: 'request_type', title: 'Tipe Permintaan' },
    { accessor: 'employment_type', title: 'Tipe Karyawan' },
    { accessor: 'headcount_needed', title: 'Jumlah Dibutuhkan' },
    { accessor: 'filled_count', title: 'Jumlah Terisi' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  const handleDelete = async (id: string | number) => {
    try {
      await deleteRecruitmentRequest(id);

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

  return (
    <RenderHRMDataTable
      title='Recruitment Request'
      data={tableData as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/recruitment_request'
      hide_columns={[]}
      action={permission}
    />
  );
};

export default RecruitmentRequestTable;
