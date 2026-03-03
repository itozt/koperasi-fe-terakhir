import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react';

import {
  workflowInitialState,
  workflowProperty,
} from '@/helpers/utils/hrm/workflow';

interface ModalWorkflowProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
  initialValues?: Partial<workflowProperty>;
  loading?: boolean;
}

const ModalWorkflow = ({
  modal,
  setModal,
  refetch,
  initialValues,
  loading,
}: ModalWorkflowProps) => {
  const [form, setForm] = useState<workflowProperty>({
    ...workflowInitialState,
    ...initialValues,
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  useEffect(() => {
    if (initialValues) setForm({ ...workflowInitialState, ...initialValues });
  }, [initialValues]);

  const handleOnChange = (
    value: string | number | Date,
    key: keyof workflowProperty,
  ) => {
    setForm({ ...form, [key]: value });
  };

  const mandatoryValidation = () => {
    const requiredFields: (keyof workflowProperty)[] = [
      'employee_pkid',
      'workflow_type',
      'date',
    ];
    const missing = requiredFields.filter(
      field =>
        form[field] === '' || form[field] === null || form[field] === undefined,
    );
    setEmptyField(missing as string[]);
    return missing.length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!mandatoryValidation()) return;
    // TODO: Call create/update workflow API here
    setModal(false);
    setForm(workflowInitialState);
    refetch();
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>
                  {initialValues ? 'Edit Workflow' : 'Add Workflow'}
                </h5>
                <button onClick={() => setModal(false)} type='button'>
                  X
                </button>
              </div>
              <div className='p-5'>
                <form onSubmit={handleSubmit}>
                  <div className='space-y-5'>
                    <div>
                      <label>Employee</label>
                      <input
                        className='form-input'
                        value={form.employee_pkid}
                        onChange={e =>
                          handleOnChange(e.target.value, 'employee_pkid')
                        }
                        style={{
                          borderColor: emptyField.includes('employee_pkid')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Type</label>
                      <input
                        className='form-input'
                        value={form.workflow_type}
                        onChange={e =>
                          handleOnChange(
                            e.target.value as 'ONBOARDING' | 'OFFBOARDING',
                            'workflow_type',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('workflow_type')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Date</label>
                      <input
                        className='form-input'
                        type='date'
                        value={
                          typeof form.date === 'string'
                            ? form.date
                            : form.date.toISOString().slice(0, 10)
                        }
                        onChange={e => handleOnChange(e.target.value, 'date')}
                        style={{
                          borderColor: emptyField.includes('date') ? 'red' : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Urgency (days)</label>
                      <input
                        className='form-input'
                        type='number'
                        value={form.urgency_days}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'urgency_days')
                        }
                      />
                    </div>
                    <div>
                      <label>Status</label>
                      <select
                        className='form-input'
                        value={form.status}
                        onChange={e =>
                          handleOnChange(
                            e.target.value as
                              | 'ACTIVE'
                              | 'COMPLETED'
                              | 'CANCELED',
                            'status',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('status')
                            ? 'red'
                            : '',
                        }}
                      >
                        <option value='ACTIVE'>Active</option>
                        <option value='COMPLETED'>Completed</option>
                        <option value='CANCELED'>Canceled</option>
                      </select>
                    </div>
                    <div>
                      <label>Notes</label>
                      <textarea
                        className='form-input'
                        value={form.notes}
                        onChange={e => handleOnChange(e.target.value, 'notes')}
                      />
                    </div>
                  </div>
                  <div className='mt-8 flex items-center justify-end'>
                    <button
                      onClick={() => setModal(false)}
                      type='button'
                      className='btn btn-outline-danger'
                    >
                      Discard
                    </button>
                    <button
                      type='submit'
                      className='btn btn-primary ml-4'
                      disabled={loading}
                    >
                      {initialValues ? 'Update' : 'Save'}
                    </button>
                  </div>
                </form>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalWorkflow;
