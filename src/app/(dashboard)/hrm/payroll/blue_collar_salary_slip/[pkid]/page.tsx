import { Metadata } from 'next';
import React from 'react';

import ComponentsBlueCollarSalarySlipDetail from '@/components/apps/hrm/payroll/blue_collar_salary_slip/component-blue-collar-salary-slip-detail';

export const metadata: Metadata = {
  title: 'Blue Collar Payroll Slip',
};

export default async function BlueCollarPayrollSlipDetailPage(props: {
  params: Promise<{ pkid: number }>;
}) {
  const params = await props.params;
  return <ComponentsBlueCollarSalarySlipDetail pkid={Number(params.pkid)} />;
}
