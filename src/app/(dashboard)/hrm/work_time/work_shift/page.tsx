import { Metadata } from 'next';
import React from 'react';

import ComponentWorkShift from '@/components/apps/hrm/work_time/workshift/component-workshift';

export const metadata: Metadata = {
  title: 'Work Shift',
};

const WorkShiftPage = () => {
  return <ComponentWorkShift />;
};

export default WorkShiftPage;
