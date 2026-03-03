import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataGLAccountMappingCode from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-gl-account-mapping';

export const metadata: Metadata = {
  title: 'General Ledger Accounts Mapping Menu',
};

const TaxReferneceMenuPage = () => {
  return <ComponentsTaxationMasterDataGLAccountMappingCode />;
};

export default TaxReferneceMenuPage;
