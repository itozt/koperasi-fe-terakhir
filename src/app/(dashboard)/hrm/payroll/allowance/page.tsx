import { Metadata } from 'next';
import React from 'react';

import ComponentAllowances from '@/components/apps/hrm/payroll/allowances/component-allowances';

export const metadata: Metadata = {
  title: 'Allowance Names',
};

const AllowancesPage = () => {
  return <ComponentAllowances />;
};

export default AllowancesPage;
