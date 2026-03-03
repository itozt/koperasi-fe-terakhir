import { Metadata } from 'next';
import React from 'react';

import EarlySettlementPage from '@/components/apps/loans/early-settlement/EarlySettlementPage';

export const metadata: Metadata = {
  title: 'Pelunasan Dipercepat',
};

const EarlySettlement = () => {
  return <EarlySettlementPage />;
};

export default EarlySettlement;
