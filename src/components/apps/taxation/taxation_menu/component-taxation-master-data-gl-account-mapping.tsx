'use client';

import React from 'react';

import TaxationMasterGLAccountMappingMenu from '@/components/apps/taxation/taxation_menu/_components/taxation-master-data-gl-account-mapping';

const ComponentsTaxationMasterDataGLAccountMappingCode = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <TaxationMasterGLAccountMappingMenu />
      </div>
    </div>
  );
};

export default ComponentsTaxationMasterDataGLAccountMappingCode;
