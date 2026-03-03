import { Metadata } from 'next';
import React from 'react';

import ComponentOperationDetail from '@/components/apps/manufacturing/master_data/operation/component-operation-detail';

export const metadata: Metadata = {
  title: 'Operation',
};

const OperationDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentOperationDetail pkid={params.pkid} />;
};

export default OperationDetailPage;
