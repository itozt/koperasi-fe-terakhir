import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataTaxRatesCode from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-tax-rates-codes';

export const metadata: Metadata = {
  title: 'Tax Rates Code Menu',
};

const TaxReferneceMenuPage = () => {
  return <ComponentsTaxationMasterDataTaxRatesCode />;
};

export default TaxReferneceMenuPage;
