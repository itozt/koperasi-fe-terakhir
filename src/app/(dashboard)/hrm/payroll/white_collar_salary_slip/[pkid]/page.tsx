import { Metadata } from 'next';
import React from 'react';

import ComponentsWhiteCollarSalarySlipDetail from '@/components/apps/hrm/payroll/white_collar_salary_slip/component-white-collar-salary-slip-detail';

export const metadata: Metadata = {
  title: 'White Collar Salary Slip Detail',
};

const WhiteCollarSalarySlipDetail = async (props: {
  params: Promise<{ pkid: string }>;
}) => {
  const params = await props.params;
  return <ComponentsWhiteCollarSalarySlipDetail pkid={parseInt(params.pkid)} />;
};

export default WhiteCollarSalarySlipDetail;
