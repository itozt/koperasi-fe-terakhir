'use client';

import React from 'react';

import TaxationMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-menu';

const ComponentsTaxationMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationMenu;
