import { Metadata } from 'next';
import React from 'react';

import ComponentInspectionProductDetail from '@/components/apps/manufacturing/production/inspection_product/component-inspection-product-detail';

export const metadata: Metadata = {
  title: 'Inspection Product Detail',
};

const InspectionProductDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentInspectionProductDetail pkid={params.pkid} />;
};

export default InspectionProductDetailPage;
