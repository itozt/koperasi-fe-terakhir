import { Metadata } from 'next';
import React from 'react';

import ComponentTraining from '@/components/apps/hrm/recruitment/training/component-training';

export const metadata: Metadata = {
  title: 'Training',
};

const TrainingPage = () => {
  return <ComponentTraining />;
};

export default TrainingPage;
