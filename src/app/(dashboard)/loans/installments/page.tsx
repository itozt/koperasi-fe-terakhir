import { Metadata } from 'next';
import React from 'react';

import InstallmentPage from '@/components/apps/loans/installments/InstallmentPage';

export const metadata: Metadata = {
  title: 'Angsuran & Tracking',
};

const Installments = () => {
  return <InstallmentPage />;
};

export default Installments;
