'use client';

import React from 'react';

import InventoryMenu from '@/components/apps/inventory/inventory_menu/_components/menu';

const ComponentsInventoryMenu = () => {
  return (
    <div className='pt-[5px] mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <InventoryMenu />
      </div>
    </div>
  );
};

export default ComponentsInventoryMenu;
