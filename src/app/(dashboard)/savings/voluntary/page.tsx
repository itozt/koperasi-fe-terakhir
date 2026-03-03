import { Metadata } from 'next';
import React from 'react';

import VoluntarySavingPage from '@/components/apps/savings/voluntary/VoluntarySavingPage';

export const metadata: Metadata = {
  title: 'Tabungan Sukarela',
};

const VoluntarySaving = () => {
  return <VoluntarySavingPage />;
};

export default VoluntarySaving;
