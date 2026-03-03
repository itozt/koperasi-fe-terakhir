'use client';

import { useGetMachineByPkid } from '@/hooks/manufacturing/machine/useGetMachineByPkid';

import MachineDetailComponent from '@/components/apps/manufacturing/master_data/machine/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface IMachineDetail {
  pkid: number;
}

const ComponentMachineDetail = ({ pkid }: IMachineDetail) => {
  const { data: machineDetail, isLoading } = useGetMachineByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <MachineDetailComponent data={machineDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentMachineDetail;
