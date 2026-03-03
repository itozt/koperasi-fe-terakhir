import { Metadata } from 'next';
import React from 'react';

import ComponentJobOrderDetail from '@/components/apps/manufacturing/production/job_order/component-job-order-detail';

export const metadata: Metadata = {
  title: 'Job Order Detail',
};

const JobOrderDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentJobOrderDetail pkid={params.pkid} />;
};

export default JobOrderDetailPage;
