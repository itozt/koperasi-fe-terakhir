import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataTaxpayerProfileMenu from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-taxpayer-profile-menu';

export const metadata: Metadata = {
  title: 'TaxPayer Profile Menu',
};

const TaxpayerProfileMenuPage = () => {
  return <ComponentsTaxationMasterDataTaxpayerProfileMenu />;
};

export default TaxpayerProfileMenuPage;
