import { Metadata } from 'next';
import React from 'react';

import ComponentEmployeeDetail from '@/components/apps/hrm/recruitment/employee/component-employee-detail';

export const metadata: Metadata = {
  title: 'Employee',
};
interface PageProps {
  params: Promise<{ pkid: string }>;
}

const EmployeeDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = Number(params.pkid);
  return <ComponentEmployeeDetail pkid={pkid} />;
};

export default EmployeeDetailPage;
