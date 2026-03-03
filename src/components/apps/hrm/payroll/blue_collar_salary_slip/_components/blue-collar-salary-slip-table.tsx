import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

import { BlueCollarSalarySlip } from '@/helpers/utils/hrm/salary_slip';

interface BukpotBlueData extends BlueCollarSalarySlip {
  fullname: string; // Employee name for display
  [key: string]: unknown;
}

interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
}

const BlueCollarSalarySlipTable = <T extends object>({
  data,
  isLoading,
  refetch,
}: IProps<T>) => {
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'fullname', title: 'Employee' },
    { accessor: 'period_month', title: 'Month' },
    { accessor: 'period_year', title: 'Year' },
    { accessor: 'base_salary', title: 'Base Salary' },
    { accessor: 'overtime_pay', title: 'Overtime Pay' },
    { accessor: 'net_salary', title: 'Take Home Pay' },
    { accessor: 'payment_status', title: 'Status' },
    { accessor: 'action', title: 'Action' },
  ];

  return (
    <RenderHRMDataTable
      title='Blue Collar Salary Slip'
      data={data as unknown as BukpotBlueData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={[]}
      detailPath='/hrm/payroll/blue_collar_salary_slip'
      action='R'
    />
  );
};

export default BlueCollarSalarySlipTable;
