import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataPartner from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-partner';

export const metadata: Metadata = {
  title: 'Tax References Menu',
};

const TaxReferneceMenuPage = () => {
  return <ComponentsTaxationMasterDataPartner />;
};

export default TaxReferneceMenuPage;
