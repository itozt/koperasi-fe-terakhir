import { Metadata } from 'next';
import React from 'react';

import ComponentWorkflowDetail from '@/components/apps/hrm/recruitment/workflow/component-workflow-detail';

export const metadata: Metadata = {
  title: 'Workflow',
};
interface PageProps {
  params: Promise<{ pkid: string }>;
}

const WorkflowDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = params.pkid;
  return <ComponentWorkflowDetail pkid={pkid} />;
};

export default WorkflowDetailPage;
