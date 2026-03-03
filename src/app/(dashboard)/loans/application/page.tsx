import { Metadata } from 'next';
import React from 'react';

import LoanApplicationPage from '@/components/apps/loans/application/LoanApplicationPage';

export const metadata: Metadata = {
  title: 'Pengajuan Pinjaman',
};

const LoanApplication = () => {
  return <LoanApplicationPage />;
};

export default LoanApplication;
