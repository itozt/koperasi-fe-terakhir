'use client';

import React from 'react';

import AssetMenu from '@/components/apps/asset/asset_menu/_components/menu';

const ComponentsAssetMenu = () => {
  return (
    <div className='mb-5 space-y-5'>
      <div className='relative flex h-full flex-col gap-5'>
        <AssetMenu />
      </div>
    </div>
  );
};

export default ComponentsAssetMenu;
