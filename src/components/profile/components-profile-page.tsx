'use client';
import { Tab } from '@headlessui/react';
import Image from 'next/image';
import Link from 'next/link';
import React, { useState } from 'react';

import { useGetMe } from '@/hooks/auth/useGetMe';
import { useGetPersonalLog } from '@/hooks/auth/useGetPersonalLog';

import ActivityLogTable from '@/components/profile/_components/activity-log-table';
import AffiliationComponent from '@/components/profile/_components/affiliation-component';
import MapPartComponent from '@/components/profile/_components/map-component';
import ModalUpdateProfile from '@/components/profile/_components/modal-update-profile';
import Skeleton from '@/components/Skeleton';

import useProfileStore from '@/store/profile/useProfileStore';

/**
 * Profile page component with modern, responsive, accessible UI.
 */
const ProfilePageComponent = () => {
  const { data, refetch, isLoading, isError } = useGetPersonalLog();
  const { data: dataMe, isLoading: isLoadingMe } = useGetMe();

  const { profile, setProfile } = useProfileStore();

  // Modal state for Edit Profile
  const [openEditModal, setOpenEditModal] = useState(false);

  React.useEffect(() => {
    if (!isLoadingMe && dataMe) {
      setProfile(dataMe);
    }
  }, [dataMe, isLoadingMe, setProfile]);

  React.useEffect(() => {
    if (!data && !isLoading && !isError) {
      refetch();
    }
  }, [data, isLoading, isError, refetch]);

  const logRows = React.useMemo(
    () => (Array.isArray(data) ? data : []),
    [data],
  );

  return (
    <div className='min-h-screen bg-neutral-50'>
      {/* Header */}
      <div className='w-full px-6 pt-10 pb-4'>
        <div className='rounded-2xl bg-neutral-100/80 flex flex-col md:flex-row items-center justify-between mb-8 p-4 gap-2 shadow-sm'>
          <div>
            <h1 className='text-[2rem] font-semibold text-neutral-900 mb-1 tracking-tight'>
              Profile
            </h1>
            <p className='text-lg text-neutral-600'>
              Your personal details, activity, and affiliations
            </p>
          </div>
          {/* Breadcrumb */}
          <nav
            aria-label='Breadcrumb'
            className='flex items-center gap-2 bg-neutral-200/80 px-3 py-1 rounded-full text-sm'
          >
            <Link
              href='/'
              className='text-blue-600 hover:text-blue-800 hover:underline'
              aria-label='Go to Dashboard'
            >
              Dashboard
            </Link>
            <span aria-hidden='true'>/</span>
            <span className='text-neutral-700' aria-current='page'>
              Profile
            </span>
          </nav>
        </div>
      </div>

      {/* Tabs */}
      <div className='max-w-6xl mx-auto px-4'>
        <Tab.Group>
          <Tab.List className='flex gap-4 overflow-x-auto border-b border-transparent mb-8 pb-2 md:justify-start'>
            {['Profile', 'Affiliations'].map(tab => (
              <Tab
                key={tab}
                className={({ selected }) =>
                  `px-6 py-2 rounded-full transition-all min-w-[120px] outline-none text-base font-medium
                  ${
                    selected
                      ? 'bg-primary text-white shadow-md'
                      : 'bg-neutral-100 text-neutral-700 hover:bg-neutral-200'
                  }`
                }
              >
                {tab}
              </Tab>
            ))}
          </Tab.List>
          <Tab.Panels>
            {/* Profile Tab */}
            <Tab.Panel>
              <div className='flex flex-col gap-8 md:grid md:grid-cols-1 md:gap-8'>
                {/* Profile Card */}
                <section className='rounded-2xl bg-white shadow-lg p-5 md:p-8 flex flex-col md:flex-row gap-8 md:gap-10 w-full mx-auto max-md:items-center'>
                  {/* Profile Info Card */}
                  <div className='flex flex-col w-full md:w-[200px] max-w-[220px] gap-6'>
                    {/* Image + Button */}
                    <div className='flex flex-col items-center md:items-start gap-5 w-full'>
                      <Image
                        src={
                          profile?.image_url ||
                          '/assets/images/user-profile.jpeg'
                        }
                        alt={
                          profile?.fullname
                            ? `${profile.fullname} profile photo`
                            : 'User profile image'
                        }
                        width={120}
                        height={120}
                        className='rounded-full border-4 border-primary/10 shadow-lg object-cover'
                        priority
                      />
                      <button
                        className='px-5 py-2 rounded-xl bg-primary text-white font-semibold text-base shadow transition hover:bg-primary/90 w-full md:w-auto'
                        type='button'
                        onClick={() => setOpenEditModal(true)}
                      >
                        Edit Profile
                      </button>
                    </div>
                    {/* Info */}
                    <div className='flex flex-col items-center md:items-start gap-2 w-full'>
                      <h2 className='text-xl md:text-2xl font-bold text-neutral-900 w-full truncate text-center md:text-left'>
                        {profile?.fullname || 'Unnamed User'}
                      </h2>
                      <span className='text-neutral-500 text-base mb-1 w-full break-all text-center md:text-left'>
                        @{profile?.username || '-'}
                      </span>
                      <div className='flex flex-col gap-1 w-full mt-2'>
                        <div>
                          <span className='block text-xs text-neutral-500 mb-1'>
                            Email
                          </span>
                          <span className='font-semibold text-base text-neutral-800 break-all'>
                            {profile?.email || 'No email'}
                          </span>
                        </div>
                        <div>
                          <span className='block text-xs text-neutral-500 mb-1'>
                            Username
                          </span>
                          <span className='font-semibold text-base text-neutral-800 break-all'>
                            {profile?.username || '-'}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Vertical Divider for desktop */}
                  <div className='hidden md:block h-auto w-px bg-neutral-200 mx-2' />
                  {/* Map Section */}
                  <div className='flex-1 w-full min-h-[260px] md:min-h-[320px] max-h-[380px] flex items-center'>
                    <div className='w-full'>
                      <MapPartComponent />
                    </div>
                  </div>
                </section>
              </div>

              {/* Activity Log */}
              <section className='rounded-2xl bg-white shadow-lg p-8 my-8'>
                <h3 className='text-lg font-semibold text-neutral-800 mb-4'>
                  Recent Activity
                </h3>
                {isLoading ? (
                  <Skeleton className='h-44 w-full' />
                ) : isError ? (
                  <div className='flex flex-col items-center justify-center py-10'>
                    <p className='mt-4 text-base text-red-600 font-medium'>
                      Failed to load activity log.{' '}
                      <button
                        className='underline text-primary'
                        onClick={() => refetch()}
                      >
                        Retry
                      </button>
                    </p>
                  </div>
                ) : logRows.length ? (
                  <ActivityLogTable data={logRows} />
                ) : (
                  <div className='flex flex-col items-center justify-center py-10'>
                    <p className='mt-4 text-base text-neutral-500 font-medium'>
                      No recent activity found.
                    </p>
                  </div>
                )}
              </section>
              {/* Edit Profile Modal */}
              <ModalUpdateProfile
                open={openEditModal}
                onClose={() => setOpenEditModal(false)}
                onUpdated={undefined}
              />
            </Tab.Panel>

            {/* Affiliations Tab */}
            <Tab.Panel>
              <section className='rounded-2xl bg-white shadow-md p-6 mt-2 mb-8'>
                <AffiliationComponent
                  affiliations={profile?.affiliations}
                  responsibilities={profile?.responsibilities}
                />
              </section>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default ProfilePageComponent;
