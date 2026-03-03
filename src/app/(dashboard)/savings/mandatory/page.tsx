import { Metadata } from 'next';
import React from 'react';

import MandatorySavingPage from '@/components/apps/savings/mandatory/MandatorySavingPage';

export const metadata: Metadata = {
  title: 'Tabungan Wajib',
};

const MandatorySaving = () => {
  return <MandatorySavingPage />;
};

export default MandatorySaving;
