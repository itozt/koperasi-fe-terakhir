import { Metadata } from 'next';
import React from 'react';

import ExpenseAccrualDetail from '@/components/apps/accounting_report/expense_accrual_detail/component-expense-accrual-detail';

export const metadata: Metadata = {
  title: 'Rincian Pencatatan Beban',
  description: 'Print expense accrual detail report',
};

export default function ExpenseAccrualDetailPrintPage() {
  return <ExpenseAccrualDetail />;
}
