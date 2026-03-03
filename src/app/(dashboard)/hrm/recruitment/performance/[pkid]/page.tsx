import { Metadata } from 'next';
import React from 'react';

import ComponentPerformanceDetail from '@/components/apps/hrm/recruitment/performance/component-performance-detail';

export const metadata: Metadata = {
  title: 'Performance Detail',
};

const PerformanceDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentPerformanceDetail pkid={params.pkid} />;
};

export default PerformanceDetailPage;
