import { Tab } from '@headlessui/react';
import React, { Fragment } from 'react';
import Swal from 'sweetalert2';

import { useUpdateWorkflow } from '@/hooks/hrm/workflow/useUpdateWorkflow';

import { workflowProperty } from '@/helpers/utils/hrm/workflow';

interface IWorkflowDetail {
  data: workflowProperty;
}

const DetailPage = ({ data }: IWorkflowDetail) => {
  const { mutateAsync: updateWorkflow, isPending: isFinishing } =
    useUpdateWorkflow();

  const handleFinishOnboarding = async () => {
    try {
      await updateWorkflow({
        pkid: Number(data.pkid) || 0,
        data: { status: 'COMPLETED' },
      });
      Swal.fire('Success', 'Onboarding finished.', 'success').then(() => {
        window.location.reload();
      });
    } catch {
      Swal.fire('Error', 'Failed to finish onboarding.', 'error');
    }
  };

  if (!data) return null;
  return (
    <div className='panel border-white-light h-full gap-5 space-y-5 px-5'>
      <Tab.Group>
        <Tab.List className='border-white-light mt-3 flex flex-wrap border-b dark:border-[#191e3a]'>
          <Tab as={Fragment}>
            {() => (
              <button
                type='button'
                className={`hover:text-primary -mb-[1px]
                block border border-transparent !border-b-white p-3.5 py-2 !outline-none dark:!border-[#191e3a] dark:hover:border-b-black`}
              >
                Workflow Information
              </button>
            )}
          </Tab>
          {/* Add more tabs for related workflow data if needed */}
        </Tab.List>
        <Tab.Panels className='text-sm'>
          <Tab.Panel>
            <div className='active pt-5'>
              <div className='space-y-5'>
                <div>
                  <label htmlFor='employee_pkid'>Employee</label>
                  <input
                    id='employee_pkid'
                    name='employee_pkid'
                    type='text'
                    className='form-input'
                    value={data.employee_pkid || ''}
                    disabled
                  />
                </div>
                <div>
                  <label htmlFor='workflow_type'>Type</label>
                  <input
                    id='workflow_type'
                    name='workflow_type'
                    type='text'
                    className='form-input'
                    value={data.workflow_type || ''}
                    disabled
                  />
                </div>
                <div>
                  <label htmlFor='date'>Date</label>
                  <input
                    id='date'
                    name='date'
                    type='text'
                    className='form-input'
                    value={
                      data.date
                        ? typeof data.date === 'string'
                          ? data.date
                          : data.date.toISOString().slice(0, 10)
                        : ''
                    }
                    disabled
                  />
                </div>
                <div>
                  <label htmlFor='urgency_days'>Urgency (days)</label>
                  <input
                    id='urgency_days'
                    name='urgency_days'
                    type='text'
                    className='form-input'
                    value={data.urgency_days || ''}
                    disabled
                  />
                </div>
                <div>
                  <label htmlFor='notes'>Notes</label>
                  <textarea
                    id='notes'
                    name='notes'
                    className='form-input'
                    value={data.notes || ''}
                    disabled
                  />
                </div>
                {data.workflow_type === 'ONBOARDING' &&
                  data.status !== 'COMPLETED' && (
                    <div className='mb-4'>
                      <button
                        className='btn btn-success'
                        onClick={handleFinishOnboarding}
                        disabled={isFinishing}
                      >
                        {isFinishing ? 'Finishing...' : 'Finish Onboarding'}
                      </button>
                    </div>
                  )}
              </div>
            </div>
          </Tab.Panel>
          {/* Add more Tab.Panel for other tabs if needed */}
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
};

export default DetailPage;
