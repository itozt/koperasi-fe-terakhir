import { Metadata } from 'next';
import React from 'react';

import ComponentWorkShiftDetail from '@/components/apps/hrm/work_time/workshift/component-workshift-detail';

export const metadata: Metadata = {
  title: 'Work Shift Detail',
};

interface PageProps {
  params: Promise<{ pkid: string }>;
}

const WorkShiftDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = Number(params.pkid);
  return <ComponentWorkShiftDetail pkid={pkid} />;
};

export default WorkShiftDetailPage;
