'use client';

import React from 'react';

import TaxationMasterDataMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-master-data-menu';

const ComponentsTaxationMasterDataMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationMasterDataMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationMasterDataMenu;
