import { Metadata } from 'next';
import React from 'react';

import ComponentsSchedulingMenu from '@/components/apps/scheduling/scheduling_menu/component-scheduling-menu';

export const metadata: Metadata = {
  title: 'Scheduling',
};

const SchedulingMenuPage = () => {
  return <ComponentsSchedulingMenu sub_menu='' />;
};

export default SchedulingMenuPage;
