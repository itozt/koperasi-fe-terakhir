import axios from 'axios';
import { useRouter } from 'next/navigation';
import Swal from 'sweetalert2';

import { useDeleteTransferRequest } from '@/hooks/hrm/transfer_request/useDeleteTransferRequest';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

import { TransferRequestProperty } from '@/helpers/utils/hrm/transfer_request';

interface IProps {
  data?: TransferRequestProperty[];
  permission?: string;
  isLoading?: boolean;
  refetch?: () => void;
  currentUserId?: number;
}
const TransferRequestTable = ({
  data,
  permission,
  isLoading,
  refetch,
}: IProps) => {
  const { mutateAsync: deleteTransferRequest } = useDeleteTransferRequest();
  const router = useRouter();

  const cols = [
    { accessor: 'employee_name', title: 'Karyawan' },
    { accessor: 'type', title: 'Jenis' },
    { accessor: 'old_position_name', title: 'Posisi Lama' },
    { accessor: 'new_position_name', title: 'Posisi Baru' },
    { accessor: 'transfer_date', title: 'Tanggal Transfer' },
    { accessor: 'approval_status', title: 'Status' },
    { accessor: 'action', title: 'Aksi' },
  ];

  const handleDelete = async (id: string | number) => {
    try {
      await deleteTransferRequest(id);
      refetch?.();
    } catch (error) {
      if (axios.isAxiosError(error)) {
        Swal.fire('Error!', error?.response?.data?.message, 'error');
      } else {
        Swal.fire('Error!', 'An unexpected error occurred', 'error');
      }
    }
  };

  const handleViewApproval = (transfer: TransferRequestProperty) => {
    router.push(`/hrm/recruitment/transfer_request/${transfer.pkid}`);
  };

  // Add custom action buttons for each row
  const enhancedData = (data || []).map(item => ({
    ...item,
    customActions: (
      <div className='flex gap-2'>
        <button
          type='button'
          className='btn btn-sm btn-primary'
          onClick={() => handleViewApproval(item)}
          title='Preview & Approve/Reject'
        >
          <svg
            xmlns='http://www.w3.org/2000/svg'
            width='16'
            height='16'
            viewBox='0 0 24 24'
            fill='none'
            stroke='currentColor'
            strokeWidth='2'
            strokeLinecap='round'
            strokeLinejoin='round'
          >
            <path d='M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z'></path>
            <circle cx='12' cy='12' r='3'></circle>
          </svg>
        </button>
      </div>
    ),
  }));

  return (
    <RenderHRMDataTable
      title='Transfer Request'
      data={enhancedData}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      deleteFunc={handleDelete}
      detailPath='/hrm/recruitment/transfer_request'
      hide_columns={[]}
      action={permission}
    />
  );
};

export default TransferRequestTable;
