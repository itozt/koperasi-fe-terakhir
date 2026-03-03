import { Metadata } from 'next';
import React from 'react';

import LoanSimulatorPage from '@/components/apps/loans/simulator/LoanSimulatorPage';

export const metadata: Metadata = {
  title: 'Simulasi Pinjaman',
};

const LoanSimulator = () => {
  return <LoanSimulatorPage />;
};

export default LoanSimulator;
