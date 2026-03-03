'use client';

import React from 'react';

import PurchasingMenu from '@/components/apps/purchasing/purchasing_menu/_components/menu';

const ComponentsPurchasingMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <PurchasingMenu />
      </div>
    </div>
  );
};

export default ComponentsPurchasingMenu;
