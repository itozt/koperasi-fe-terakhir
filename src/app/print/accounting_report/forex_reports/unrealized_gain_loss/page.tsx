import { Metadata } from 'next';
import React from 'react';

import UnrealizedGainLoss from '@/components/apps/accounting_report/unrealized_gain_loss/component-unrealized-gain-loss';

export const metadata: Metadata = {
  title: 'Laba/Rugi Tidak Terealisasi',
  description: 'View unrealized gain/loss report',
};

export default function UnrealizedGainLossPrintPage() {
  return <UnrealizedGainLoss />;
}
