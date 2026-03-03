import { Metadata } from 'next';
import React from 'react';

import SHUDashboard from '@/components/apps/shu/dashboard/SHUDashboard';

export const metadata: Metadata = {
  title: 'Dashboard SHU',
};

const SHUDashboardPage = () => {
  return <SHUDashboard />;
};

export default SHUDashboardPage;
