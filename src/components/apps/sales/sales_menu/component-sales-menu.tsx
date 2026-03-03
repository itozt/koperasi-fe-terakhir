'use client';

import React from 'react';

import SalesMenu from '@/components/apps/sales/sales_menu/_components/menu';

const ComponentsSalesMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <SalesMenu />
      </div>
    </div>
  );
};

export default ComponentsSalesMenu;
