import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useState } from 'react';

import {
  PerformanceAttributes,
  PerformanceInitialState,
} from '@/helpers/utils/hrm/performance';

interface IModalPerformanceProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const ModalPerformance = ({
  modal,
  setModal,
  refetch,
}: IModalPerformanceProps) => {
  const [form, setForm] = useState<PerformanceAttributes>({
    ...PerformanceInitialState,
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const handleOnChange = <K extends keyof PerformanceAttributes>(
    value: PerformanceAttributes[K],
    key: K,
  ) => {
    setForm({ ...form, [key]: value });
  };

  const mandatoryValidation = () => {
    const requiredFields: (keyof PerformanceAttributes)[] = [
      'employee_pkid',
      'review_period_start',
      'review_period_end',
      'review_date',
      'reviewer_pkid',
      'score',
      'rating',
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
    // await createPerformance(form);
    setModal(false);
    setForm({ ...PerformanceInitialState });
    refetch();
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>New Performance</h5>
                <button onClick={() => setModal(false)} type='button'>
                  X
                </button>
              </div>
              <div className='p-5'>
                <form onSubmit={handleSubmit}>
                  <div className='space-y-5'>
                    <div>
                      <label>Employee *</label>
                      <input
                        className='form-input'
                        value={form.employee_pkid}
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'employee_pkid',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('employee_pkid')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Review Period Start *</label>
                      <input
                        type='date'
                        className='form-input'
                        value={
                          form.review_period_start instanceof Date
                            ? form.review_period_start
                                .toISOString()
                                .slice(0, 10)
                            : form.review_period_start
                        }
                        onChange={e =>
                          handleOnChange(
                            new Date(e.target.value),
                            'review_period_start',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes(
                            'review_period_start',
                          )
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Review Period End *</label>
                      <input
                        type='date'
                        className='form-input'
                        value={
                          form.review_period_end instanceof Date
                            ? form.review_period_end.toISOString().slice(0, 10)
                            : form.review_period_end
                        }
                        onChange={e =>
                          handleOnChange(
                            new Date(e.target.value),
                            'review_period_end',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('review_period_end')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Review Date *</label>
                      <input
                        type='date'
                        className='form-input'
                        value={
                          form.review_date instanceof Date
                            ? form.review_date.toISOString().slice(0, 10)
                            : form.review_date
                        }
                        onChange={e =>
                          handleOnChange(
                            new Date(e.target.value),
                            'review_date',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('review_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Reviewer *</label>
                      <input
                        className='form-input'
                        value={form.reviewer_pkid}
                        onChange={e =>
                          handleOnChange(
                            Number(e.target.value),
                            'reviewer_pkid',
                          )
                        }
                        style={{
                          borderColor: emptyField.includes('reviewer_pkid')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Score *</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.score ?? ''}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'score')
                        }
                        style={{
                          borderColor: emptyField.includes('score')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Rating *</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.rating ?? ''}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'rating')
                        }
                        style={{
                          borderColor: emptyField.includes('rating')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label>Goals Met</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.goals_met ?? ''}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'goals_met')
                        }
                      />
                    </div>
                    <div>
                      <label>Goals Total</label>
                      <input
                        type='number'
                        className='form-input'
                        value={form.goals_total ?? ''}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'goals_total')
                        }
                      />
                    </div>
                    <div>
                      <label>Strength Notes</label>
                      <textarea
                        className='form-input'
                        value={form.strength_notes || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'strength_notes')
                        }
                      />
                    </div>
                    <div>
                      <label>Improvement Notes</label>
                      <textarea
                        className='form-input'
                        value={form.improvement_notes || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'improvement_notes')
                        }
                      />
                    </div>
                    <div>
                      <label>Remarks</label>
                      <textarea
                        className='form-input'
                        value={form.remarks || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'remarks')
                        }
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
                    <button type='submit' className='btn btn-primary ml-4'>
                      Save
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

export default ModalPerformance;
