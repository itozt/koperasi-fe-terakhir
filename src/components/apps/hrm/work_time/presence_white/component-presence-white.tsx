'use client';

import { Tab } from '@headlessui/react';
import React, { Fragment } from 'react';

import PresenceWhiteInfo from '@/components/apps/hrm/work_time/presence_white/_components/presence-white-info';
import PresenceWhiteTables from '@/components/apps/hrm/work_time/presence_white/_components/presence-white-tables';

const ComponentsPresenceWhite = () => {
  return (
    <div className='space-y-5'>
      <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
        <Tab.Group>
          <Tab.List className='border-white-light mt-3 flex flex-wrap border-b dark:border-[#191e3a]'>
            <Tab as={Fragment}>
              {({ selected }) => (
                <button
                  type='button'
                  className={`$${
                    selected
                      ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                      : ''
                  } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                >
                  Create Today's Presence
                </button>
              )}
            </Tab>
            <Tab as={Fragment}>
              {({ selected }) => (
                <button
                  type='button'
                  className={`$${
                    selected
                      ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                      : ''
                  } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
                >
                  Presence White Info
                </button>
              )}
            </Tab>
          </Tab.List>
          <Tab.Panels className='text-sm'>
            <Tab.Panel>
              <PresenceWhiteTables />
            </Tab.Panel>
            <Tab.Panel>
              <PresenceWhiteInfo />
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
};

export default ComponentsPresenceWhite;
