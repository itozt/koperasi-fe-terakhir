'use client';

import { useGetAllWorkflow } from '@/hooks/hrm/workflow/useGetAllWorkflow';

import LoadingDetailPage from '@/components/commons/loading-detail-page';

import { workflowProperty } from '@/helpers/utils/hrm/workflow';

import DetailPage from './_components/detail-page';

interface IWorkflowDetailProps {
  pkid: string;
}
const ComponentWorkflowDetail = ({ pkid }: IWorkflowDetailProps) => {
  const { data, isLoading } = useGetAllWorkflow() as {
    data?: { data: workflowProperty[] };
    isLoading: boolean;
  };
  const workflowDetail = data?.data?.find(d => String(d.pkid) === String(pkid));
  return (
    <div className='space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        {isLoading ? (
          <LoadingDetailPage />
        ) : workflowDetail ? (
          <DetailPage data={workflowDetail} />
        ) : (
          <div className='text-center text-gray-500'>Workflow not found.</div>
        )}
      </div>
    </div>
  );
};

export default ComponentWorkflowDetail;
