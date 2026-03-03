import { Metadata } from 'next';
import React from 'react';

import ComponentLookupValueDetail from '@/components/apps/taxation/master_data/tax_references/lookup_value/component-lookup-value-detail';

export const metadata: Metadata = {
  title: 'Lookup Value',
};

const LookupValueDetailPage = async (props: {
  params: Promise<{ id: string }>;
}) => {
  const params = await props.params;
  return <ComponentLookupValueDetail id={params.id} />;
};

export default LookupValueDetailPage;
