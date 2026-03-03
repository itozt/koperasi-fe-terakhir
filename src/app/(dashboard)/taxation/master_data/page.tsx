import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMasterDataMenu from '@/components/apps/taxation/taxation_menu/component-taxation-master-data-menu';

export const metadata: Metadata = {
  title: 'Sales Menu',
};

const SalesMenuPage = () => {
  return <ComponentsTaxationMasterDataMenu />;
};

export default SalesMenuPage;
