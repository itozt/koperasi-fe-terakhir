import { Metadata } from 'next';
import React from 'react';

import ComponentPerformance from '@/components/apps/hrm/recruitment/performance/component-performance';

export const metadata: Metadata = {
  title: 'Performance',
};

const PerformancePage = () => {
  return <ComponentPerformance />;
};

export default PerformancePage;
