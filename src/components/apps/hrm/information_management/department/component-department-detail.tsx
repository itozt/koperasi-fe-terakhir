'use client';

import { useGetDepartmentByPkid } from '@/hooks/hrm/department/useGetDepartmentByPkid';

import DepartmentDetail from '@/components/apps/hrm/information_management/department/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IDepartmentDetail {
  pkid: number;
}
const ComponentDepartmentDetail = ({ pkid }: IDepartmentDetail) => {
  const { data: departmentDetail, isLoading } = useGetDepartmentByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <DepartmentDetail data={departmentDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentDepartmentDetail;
