import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationVATInputInvoiceMenu from '@/components/apps/taxation/taxation_menu/component-taxation-vat-input-invoice-menu';

export const metadata: Metadata = {
  title: 'Output Invoice Menu',
};

const OutputInvoiceMenuPage = () => {
  return <ComponentsTaxationVATInputInvoiceMenu />;
};

export default OutputInvoiceMenuPage;
