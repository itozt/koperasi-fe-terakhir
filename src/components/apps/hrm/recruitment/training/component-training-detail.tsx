'use client';

import { useGetTrainingByPkid } from '@/hooks/hrm/training/useGetTrainingByPkid';

import TrainingDetail from '@/components/apps/hrm/recruitment/training/_components/detail-page';
import LoadingDetailPage from '@/components/commons/loading-detail-page';

interface ITrainingDetailProps {
  pkid: number;
}

const ComponentTrainingDetail = ({ pkid }: ITrainingDetailProps) => {
  const { data: trainingDetail, isLoading } = useGetTrainingByPkid(pkid);

  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : (
          <TrainingDetail data={trainingDetail} />
        )}
      </div>
    </div>
  );
};

export default ComponentTrainingDetail;
