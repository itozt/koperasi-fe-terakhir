import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataTaxReference from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-tax-reference';

export const metadata: Metadata = {
  title: 'Tax Office',
};

const TaxReferneceMenuPage = () => {
  return <ComponentsTaxationMasterDataTaxReference />;
};

export default TaxReferneceMenuPage;
