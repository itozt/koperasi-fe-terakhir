import { Metadata } from 'next';
import React from 'react';

import SHUAllocationConfig from '@/components/apps/shu/allocation/SHUAllocationConfig';

export const metadata: Metadata = {
  title: 'Konfigurasi Alokasi SHU',
};

const SHUAllocationConfigPage = () => {
  return <SHUAllocationConfig />;
};

export default SHUAllocationConfigPage;
