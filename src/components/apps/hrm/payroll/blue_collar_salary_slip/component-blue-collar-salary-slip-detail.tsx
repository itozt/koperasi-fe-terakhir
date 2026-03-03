'use client';

import React from 'react';

import BlueCollarSalarySlip from '@/components/apps/hrm/payroll/blue_collar_salary_slip/_components/blue_collar_salary_slip';

interface IBlueCollarSalarySlipDetail {
  pkid: number;
}

const ComponentsBlueCollarSalarySlipDetail = ({
  pkid,
}: IBlueCollarSalarySlipDetail) => {
  return (
    <div className='space-y-5'>
      {/* The inner component is currently a legacy implementation; will be refactored to match white-collar detail UX */}
      <BlueCollarSalarySlip pkid={pkid} />
    </div>
  );
};

export default ComponentsBlueCollarSalarySlipDetail;
