import { Metadata } from 'next';
import React from 'react';

import ComponentsTaxationMenu from '@/components/apps/taxation/taxation_menu/component-taxation-menu';

export const metadata: Metadata = {
  title: 'Taxation Menu',
};

const SalesMenuPage = () => {
  return <ComponentsTaxationMenu />;
};

export default SalesMenuPage;
