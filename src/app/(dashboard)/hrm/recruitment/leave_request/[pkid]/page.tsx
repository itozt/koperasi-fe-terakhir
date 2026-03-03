import { Metadata } from 'next';
import React from 'react';

import ComponentLeaveRequestDetail from '@/components/apps/hrm/recruitment/leave_request/component-leave-request-detail';

export const metadata: Metadata = {
  title: 'Leave Request Detail',
};

const LeaveRequestDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentLeaveRequestDetail pkid={params.pkid} />;
};

export default LeaveRequestDetailPage;
