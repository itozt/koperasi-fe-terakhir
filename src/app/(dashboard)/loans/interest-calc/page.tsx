import { Metadata } from 'next';
import React from 'react';

import InterestConfigPage from '@/components/apps/loans/interest/InterestConfigPage';

export const metadata: Metadata = {
  title: 'Perhitungan Bunga',
};

const InterestCalc = () => {
  return <InterestConfigPage />;
};

export default InterestCalc;
