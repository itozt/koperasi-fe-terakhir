import { Metadata } from 'next';
import React from 'react';

import ComponentMachineDetail from '@/components/apps/manufacturing/master_data/machine/component-machine-detail';

export const metadata: Metadata = {
  title: 'Machine',
};

const MachineDetailPage = async (props: {
  params: Promise<{ pkid: number }>;
}) => {
  const params = await props.params;
  return <ComponentMachineDetail pkid={params.pkid} />;
};

export default MachineDetailPage;
