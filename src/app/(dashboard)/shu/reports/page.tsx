import { Metadata } from 'next';
import React from 'react';

import SHUReportsPage from '@/components/apps/shu/reports/SHUReportsPage';

export const metadata: Metadata = {
  title: 'Laporan SHU',
};

const SHUReports = () => {
  return <SHUReportsPage />;
};

export default SHUReports;
