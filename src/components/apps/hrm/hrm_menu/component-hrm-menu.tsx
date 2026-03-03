'use client';

import React from 'react';

import HRMMenu from '@/components/apps/hrm/hrm_menu/_components/menu';

interface HRMMenuProps {
  sub_menu: string;
}

const ComponentsHRMMenu = ({ sub_menu }: HRMMenuProps) => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <HRMMenu sub_menu={sub_menu} />
      </div>
    </div>
  );
};

export default ComponentsHRMMenu;
