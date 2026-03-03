import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationVATReconciliationMenu from '@/components/apps/taxation/taxation_menu/component-taxation-vat-reconciliation-menu';

export const metadata: Metadata = {
  title: 'VAT Reconciliation Menu',
};

const VatReconciliationMenuPage = () => {
  return <ComponentsTaxationVATReconciliationMenu />;
};

export default VatReconciliationMenuPage;
