'use client';

import React from 'react';

import TaxationMasterTaxReferenceMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-master-data-tax-reference';

const ComponentsTaxationMasterDataTaxReference = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationMasterTaxReferenceMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationMasterDataTaxReference;
