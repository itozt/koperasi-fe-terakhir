import { Metadata } from 'next';
import React from 'react';

import SHUAuditLog from '@/components/apps/shu/history/SHUAuditLog';

export const metadata: Metadata = {
  title: 'Riwayat & Audit SHU',
};

const SHUHistory = () => {
  return <SHUAuditLog />;
};

export default SHUHistory;
