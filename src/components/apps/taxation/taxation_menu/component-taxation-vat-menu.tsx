'use client';

import React from 'react';

import TaxationVATMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-vat-menu';

const ComponentsTaxationVATMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationVATMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationVATMenu;
