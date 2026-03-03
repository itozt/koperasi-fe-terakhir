import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationVATOutputInvoiceMenu from '@/components/apps/taxation/taxation_menu/component-taxation-vat-output-invoice-menu';

export const metadata: Metadata = {
  title: 'Output Invoice Menu',
};

const OutputInvoiceMenuPage = () => {
  return <ComponentsTaxationVATOutputInvoiceMenu />;
};

export default OutputInvoiceMenuPage;
