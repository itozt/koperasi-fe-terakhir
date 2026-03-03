import { Metadata } from 'next';
import React from 'react';

import RealizedGainLoss from '@/components/apps/accounting_report/realized_gain_loss/component-realized-gain-loss';

export const metadata: Metadata = {
  title: 'Laba/Rugi Terealisasi',
  description: 'View realized gain/loss report',
};

export default function RealizedGainLossPrintPage() {
  return <RealizedGainLoss />;
}
