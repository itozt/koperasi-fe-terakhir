import { Metadata } from 'next';
import React from 'react';

import PenaltyConfigPage from '@/components/apps/loans/penalties/PenaltyConfigPage';

export const metadata: Metadata = {
  title: 'Denda Keterlambatan',
};

const Penalties = () => {
  return <PenaltyConfigPage />;
};

export default Penalties;
