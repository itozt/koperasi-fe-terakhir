import { Metadata } from 'next';

import ComponentsLookupValue from '@/components/apps/taxation/master_data/tax_references/lookup_value/component-lookup-value';
export const metadata: Metadata = {
  title: 'Lookup Value',
};

const LookupValuePage = () => {
  return <ComponentsLookupValue />;
};

export default LookupValuePage;
