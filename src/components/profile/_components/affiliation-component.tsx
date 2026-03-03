'use client';
import Image from 'next/image';
import React from 'react';

import { Affiliation, Responsibilities } from '@/store/profile/useProfileStore';

// Card style for role badge
const RoleBadge = ({ role }: { role: string }) => (
  <span
    className='inline-block px-3 py-1 rounded-full bg-primary text-white text-xs font-semibold mb-2'
    aria-label={`Role: ${role}`}
  >
    {role}
  </span>
);

type AffiliationComponentProps = {
  affiliations: Affiliation[] | undefined;
  responsibilities: Responsibilities[] | undefined;
};

const EmptyAffiliations = () => (
  <div className='flex flex-col items-center justify-center py-10'>
    <p className='mt-4 text-base text-neutral-500 font-medium'>
      No affiliations found. Want to add one?
    </p>
    <button className='mt-2 px-5 py-2 rounded-full bg-primary text-white font-medium hover:bg-primary/80 transition'>
      Add Affiliation
    </button>
  </div>
);

const AffiliationComponent: React.FC<AffiliationComponentProps> = ({
  affiliations,
  responsibilities,
}) => {
  if (!affiliations?.length && !responsibilities?.length) {
    return <EmptyAffiliations />;
  }

  return (
    <div className='grid grid-cols-1 md:grid-cols-2 gap-8'>
      {affiliations?.map((aff: Affiliation, idx) => (
        <div
          key={idx}
          className='rounded-2xl shadow-md bg-white p-6 flex flex-col items-center transition-transform hover:scale-105 hover:shadow-lg'
        >
          {/* Role badge - Affiliation does not have 'role', so use default */}
          <RoleBadge role='Member' />
          <div className='relative h-[120px] w-[120px] overflow-clip rounded-full mb-4 transition-transform duration-200 hover:scale-110 hover:shadow-2xl'>
            <Image
              src={aff.image_url || '/assets/images/sweet-bg.jpg'}
              alt={aff.name ? `${aff.name} affiliation` : 'Affiliation'}
              fill
              className='object-cover'
              loading='lazy'
            />
          </div>
          <h1 className='text-xl font-bold text-neutral-900 mb-2'>
            {aff.name}
          </h1>
        </div>
      ))}
      {responsibilities?.map((resp: Responsibilities, idx) => (
        <div
          key={idx}
          className='rounded-2xl shadow-md bg-white p-6 flex flex-col gap-4 min-w-[220px]'
        >
          <span className='block text-xs text-neutral-500 mb-2'>
            Responsibility
          </span>
          <span className='text-lg font-bold text-neutral-900'>
            {resp.name}
          </span>
          <span className='block text-xs text-neutral-500 mb-2'>
            Description
          </span>
          <span className='text-base font-bold text-neutral-800'>
            {resp.description}
          </span>
        </div>
      ))}
    </div>
  );
};

export default AffiliationComponent;
