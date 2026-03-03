'use client';

import React from 'react';

import TaxationMasterPartnerMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-master-data-partner';

const ComponentsTaxationMasterDataPartner = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationMasterPartnerMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationMasterDataPartner;
