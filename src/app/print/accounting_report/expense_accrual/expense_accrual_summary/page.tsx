import { Metadata } from 'next';
import React from 'react';

import ExpenseAccrualSummary from '@/components/apps/accounting_report/expense_accrual_summary/component-expense-accrual-summary';

export const metadata: Metadata = {
  title: 'Ringkasan Pencatatan Beban',
  description: 'View expense accrual summary report',
};

export default function ExpenseAccrualSummaryPrintPage() {
  return <ExpenseAccrualSummary />;
}
