'use client';

import { useGetEmployeeByPkid } from '@/hooks/hrm/employee/useGetEmployeeByPkid';

import EmployeeDetail from '@/components/apps/hrm/recruitment/employee/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IEmployeeDetail {
  pkid: number;
}
const ComponentEmployeeDetail = ({ pkid }: IEmployeeDetail) => {
  const {
    data: employeeDetail,
    isLoading,
    refetch,
  } = useGetEmployeeByPkid(pkid);

  const handleDataUpdate = () => {
    refetch();
  };

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <EmployeeDetail
            data={employeeDetail}
            onDataUpdate={handleDataUpdate}
          />
        )}
      </div>
    </div>
  );
};

export default ComponentEmployeeDetail;
