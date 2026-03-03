import { Metadata } from 'next';
import React from 'react';

import ComponentBudgetControl from '@/components/apps/general_ledger/budget_control/component-budget-control';

export const metadata: Metadata = {
  title: 'Budget Control | ERP',
};

const BudgetControlPage = () => {
  return <ComponentBudgetControl />;
};

export default BudgetControlPage;
