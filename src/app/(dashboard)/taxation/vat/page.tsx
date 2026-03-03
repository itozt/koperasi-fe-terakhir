import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationVATMenu from '@/components/apps/taxation/taxation_menu/component-taxation-vat-menu';

export const metadata: Metadata = {
  title: 'VAT Menu',
};

const VATMenuPage = () => {
  return <ComponentsTaxationVATMenu />;
};

export default VATMenuPage;
