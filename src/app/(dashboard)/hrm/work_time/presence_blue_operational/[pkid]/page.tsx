'use client';
import React, { use } from 'react';

import PresenceBlueInfo from '@/components/apps/hrm/work_time/presence_blue_operational/_components/presence-blue-info';

const PresenceBlueDetailPage = (props: {
  params: Promise<{ pkid: string }>;
  searchParams?: Promise<{ month?: string; year?: string }>;
}) => {
  const searchParams = use(
    props.searchParams ??
      Promise.resolve<{ month?: string; year?: string }>({}),
  );
  const params = use(props.params);
  const month = Number(searchParams?.month || new Date().getMonth() + 1);
  const year = Number(searchParams?.year || new Date().getFullYear());
  return (
    <div className='space-y-5'>
      <PresenceBlueInfo
        selectedEmployeeId={Number(params.pkid)}
        selectedMonth={month}
        selectedYear={year}
      />
    </div>
  );
};

export default PresenceBlueDetailPage;
