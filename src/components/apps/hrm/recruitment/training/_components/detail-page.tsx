import { Tab } from '@headlessui/react';
import React, { Fragment } from 'react';

import { TrainingAttributes } from '@/helpers/utils/hrm/training';

import TrainingEnrollmentTable from './training-enrollment-table';

interface ITrainingDetail {
  data: TrainingAttributes;
}

const TrainingDetailComponent = ({ data }: ITrainingDetail) => {
  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <Tab.Group>
        <Tab.List className='border-white-light mt-3 flex flex-wrap border-b dark:border-[#191e3a]'>
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`${
                  selected
                    ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                    : ''
                } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Training Information
              </button>
            )}
          </Tab>
          <Tab as={Fragment}>
            {({ selected }) => (
              <button
                type='button'
                className={`${
                  selected
                    ? '!border-white-light text-primary !border-b-white !outline-none dark:!border-[#191e3a] dark:!border-b-black'
                    : ''
                } hover:text-primary -mb-[1px] block border border-transparent p-3.5 py-2 dark:hover:border-b-black`}
              >
                Enrolled Employees
              </button>
            )}
          </Tab>
        </Tab.List>
        <Tab.Panels className='text-sm'>
          <Tab.Panel>
            <div className='active pt-5'>
              <div className='space-y-5'>
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  <div>
                    <label>Training Code</label>
                    <input
                      className='form-input'
                      value={data?.code || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label>Title</label>
                    <input
                      className='form-input'
                      value={data?.title || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label>Type</label>
                    <input
                      className='form-input'
                      value={data?.training_type || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label>Provider</label>
                    <input
                      className='form-input'
                      value={data?.provider || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label>Location</label>
                    <input
                      className='form-input'
                      value={data?.location || ''}
                      disabled
                    />
                  </div>
                  <div>
                    <label>Start Date</label>
                    <input
                      className='form-input'
                      value={
                        data?.start_date
                          ? new Date(data.start_date).toLocaleString()
                          : ''
                      }
                      disabled
                    />
                  </div>
                  <div>
                    <label>End Date</label>
                    <input
                      className='form-input'
                      value={
                        data?.end_date
                          ? new Date(data.end_date).toLocaleString()
                          : ''
                      }
                      disabled
                    />
                  </div>
                  <div className='md:col-span-2'>
                    <label>Description</label>
                    <textarea
                      className='form-input'
                      value={data?.description || ''}
                      disabled
                      rows={3}
                    />
                  </div>
                </div>
                <hr />
                <div className='grid grid-cols-1 gap-4 md:grid-cols-2'>
                  {/* Removed Created By and Created Date fields, not in TrainingAttributes */}
                </div>
                {/* Removed status-dependent button, not in TrainingAttributes */}
              </div>
            </div>
          </Tab.Panel>
          <Tab.Panel>
            <TrainingEnrollmentTable trainingPkid={data.pkid} data={[]} />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
};

export default TrainingDetailComponent;
