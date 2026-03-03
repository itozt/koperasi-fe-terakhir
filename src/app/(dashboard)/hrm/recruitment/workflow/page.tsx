import { Metadata } from 'next';
import React from 'react';

import ComponentWorkflow from '@/components/apps/hrm/recruitment/workflow/component-workflow';

export const metadata: Metadata = {
  title: 'Workflow',
};

const WorkflowPage = () => {
  return <ComponentWorkflow />;
};

export default WorkflowPage;
