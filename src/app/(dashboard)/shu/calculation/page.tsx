import { Metadata } from 'next';
import React from 'react';

import SHUCalculationPage from '@/components/apps/shu/calculation/SHUCalculationPage';

export const metadata: Metadata = {
  title: 'Perhitungan SHU',
};

const SHUCalculation = () => {
  return <SHUCalculationPage />;
};

export default SHUCalculation;
