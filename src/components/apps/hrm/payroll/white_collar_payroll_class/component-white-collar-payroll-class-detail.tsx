'use client';

import { useGetWhiteCollarPayrollClassByPkid } from '@/hooks/hrm/white_collar_payroll_class/useGetWhiteCollarPayrollClassByPkid';

import WhiteCollarPayrollClassDetail from '@/components/apps/hrm/payroll/white_collar_payroll_class/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IWhiteCollarPayrollClassDetail {
  pkid: number;
}

const ComponentWhiteCollarPayrollClassDetail = ({
  pkid,
}: IWhiteCollarPayrollClassDetail) => {
  const { data: whiteCollarPayrollClassDetail, isLoading } =
    useGetWhiteCollarPayrollClassByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <WhiteCollarPayrollClassDetail data={whiteCollarPayrollClassDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentWhiteCollarPayrollClassDetail;
