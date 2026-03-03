import { Metadata } from 'next';
import React from 'react';

import ComponentTrainingDetail from '@/components/apps/hrm/recruitment/training/component-training-detail';

export const metadata: Metadata = {
  title: 'Training Detail',
};

interface PageProps {
  params: Promise<{ pkid: string }>;
}

const TrainingDetailPage = async (props: PageProps) => {
  const params = await props.params;
  const pkid = Number(params.pkid);
  return <ComponentTrainingDetail pkid={pkid} />;
};

export default TrainingDetailPage;
