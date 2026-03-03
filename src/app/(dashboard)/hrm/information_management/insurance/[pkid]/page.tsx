import { Metadata } from 'next';
import React from 'react';

import ComponentInsuranceDetail from '@/components/apps/hrm/information_management/insurance/component-insurance-detail';

export const metadata: Metadata = {
  title: 'Insurance Detail',
};

interface PageProps {
  params: Promise<{ pkid: string }>;
}

const InsuranceDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = Number(params.pkid);
  return <ComponentInsuranceDetail pkid={pkid} />;
};

export default InsuranceDetailPage;
