import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationVATReturnMenu from '@/components/apps/taxation/taxation_menu/component-taxation-vat-return-menu';

export const metadata: Metadata = {
  title: 'VAT Return Menu',
};

const VatReturnMenuPage = () => {
  return <ComponentsTaxationVATReturnMenu />;
};

export default VatReturnMenuPage;
