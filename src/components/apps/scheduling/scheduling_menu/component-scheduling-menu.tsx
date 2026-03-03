'use client';

import React from 'react';

import SchedulingMenu from '@/components/apps/scheduling/scheduling_menu/_components/menu';

interface SchedulingMenuProps {
  sub_menu: string;
}

const ComponentsSchedulingMenu = ({ sub_menu }: SchedulingMenuProps) => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <SchedulingMenu sub_menu={sub_menu} />
      </div>
    </div>
  );
};

export default ComponentsSchedulingMenu;
