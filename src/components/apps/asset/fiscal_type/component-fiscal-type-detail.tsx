'use client';

import { useGetFiscalTypeByPkid } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeByPkid';

import FiscalTypeDetailComponent from '@/components/apps/asset/fiscal_type/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IFiscalTypeDetail {
  pkid: number;
}
const ComponentFiscalTypeDetail = ({ pkid }: IFiscalTypeDetail) => {
  const { data: FiscalTypeDetail, isLoading } = useGetFiscalTypeByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          FiscalTypeDetail && (
            <FiscalTypeDetailComponent data={FiscalTypeDetail} />
          )
        )}
      </div>
    </div>
  );
};

export default ComponentFiscalTypeDetail;
