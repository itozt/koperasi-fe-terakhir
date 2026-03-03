import { Metadata } from 'next';
import React from 'react';

import SHUDistributionPage from '@/components/apps/shu/distribution/SHUDistributionPage';

export const metadata: Metadata = {
  title: 'Distribusi SHU',
};

const SHUDistribution = () => {
  return <SHUDistributionPage />;
};

export default SHUDistribution;
