'use client';

import React from 'react';

import TaxationVATReturnMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-vat-return-menu';

const ComponentsTaxationVATReturnMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationVATReturnMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationVATReturnMenu;
