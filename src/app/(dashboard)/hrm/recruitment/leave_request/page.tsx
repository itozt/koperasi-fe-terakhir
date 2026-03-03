import { Metadata } from 'next';
import React from 'react';

import ComponentLeaveRequest from '@/components/apps/hrm/recruitment/leave_request/component-leave-request';

export const metadata: Metadata = {
  title: 'Leave Request',
};

const LeaveRequestPage = () => {
  return <ComponentLeaveRequest />;
};

export default LeaveRequestPage;
