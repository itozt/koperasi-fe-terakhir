import { Metadata } from 'next';
import React from 'react';

import ComponentIndustryCodeDetail from '@/components/apps/taxation/master_data/tax_references/industry_code/component-industry-code-detail';

export const metadata: Metadata = {
  title: 'Industry Code',
};
const IndustryCodeDetailPage = async (props: {
  params: Promise<{ code: string }>;
}) => {
  const params = await props.params;
  return <ComponentIndustryCodeDetail code={params.code} />;
};

export default IndustryCodeDetailPage;
