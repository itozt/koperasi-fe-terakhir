import { Metadata } from 'next';
import React from 'react';

import ComponentProductionRequestDetail from '@/components/apps/manufacturing/production/production_request/component-production-request-detail';

export const metadata: Metadata = {
  title: 'Production Request Detail',
};

const ProductionRequestDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentProductionRequestDetail pkid={params.pkid} />;
};

export default ProductionRequestDetailPage;
