import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { useCreateTraining } from '@/hooks/hrm/training/useCreateTraining';

interface IModalTrainingProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const trainingTypeOptions = [
  { value: 'TECHNICAL', label: 'Technical' },
  { value: 'SOFT_SKILL', label: 'Soft Skill' },
  { value: 'CERTIFICATION', label: 'Certification' },
  { value: 'OTHER', label: 'Other' },
];
const providerOptions = [
  { value: 'internal', label: 'Internal' },
  { value: 'external', label: 'External' },
];

const ModalTraining = ({ modal, setModal, refetch }: IModalTrainingProps) => {
  const [form, setForm] = useState({
    code: '',
    title: '',
    description: '',
    training_type: '',
    start_date: '',
    end_date: '',
    location: '',
    provider: '',
  });
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createTraining } = useCreateTraining();

  const handleOnChange = (value: string | Date, key: string) => {
    setForm({ ...form, [key]: value });
  };

  const mandatoryValidation = () => {
    const requiredFields = [
      'code',
      'title',
      'training_type',
      'start_date',
      'end_date',
      'provider',
    ];
    const missing = requiredFields.filter(
      field =>
        form[field as keyof typeof form] === '' ||
        form[field as keyof typeof form] === null ||
        form[field as keyof typeof form] === undefined,
    );
    setEmptyField(missing);
    return missing.length === 0;
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      await Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }
    try {
      await createTraining({
        ...form,
        start_date: new Date(form.start_date),
        end_date: new Date(form.end_date),
        provider: form.provider as 'internal' | 'external',
      });
      setModal(false);
      setForm({
        code: '',
        title: '',
        description: '',
        training_type: '',
        start_date: '',
        end_date: '',
        location: '',
        provider: '',
      });
      setEmptyField([]);
      Swal.fire('Saved!', 'Your training has been saved.', 'success').then(
        () => {
          refetch();
        },
      );
    } catch {
      await Swal.fire('Error!', 'Something went wrong', 'error');
    }
  };

  const handleCancel = () => {
    setModal(false);
    setForm({
      code: '',
      title: '',
      description: '',
      training_type: '',
      start_date: '',
      end_date: '',
      location: '',
      provider: '',
    });
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3'>
                <h5 className='text-lg font-bold'>New Training</h5>
                <button onClick={handleCancel} type='button'>
                  X
                </button>
              </div>
              <div className='p-5'>
                <form
                  onSubmit={e => {
                    e.preventDefault();
                    handleSubmit();
                  }}
                >
                  <div className='grid grid-cols-1 gap-6 md:grid-cols-2'>
                    <div className='space-y-5'>
                      <div>
                        <label>Code *</label>
                        <input
                          className='form-input'
                          value={form.code}
                          onChange={e => handleOnChange(e.target.value, 'code')}
                          style={{
                            borderColor: emptyField.includes('code')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Title *</label>
                        <input
                          className='form-input'
                          value={form.title}
                          onChange={e =>
                            handleOnChange(e.target.value, 'title')
                          }
                          style={{
                            borderColor: emptyField.includes('title')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>Description</label>
                        <textarea
                          className='form-input'
                          value={form.description}
                          onChange={e =>
                            handleOnChange(e.target.value, 'description')
                          }
                        />
                      </div>
                      <div>
                        <label>Location</label>
                        <input
                          className='form-input'
                          value={form.location}
                          onChange={e =>
                            handleOnChange(e.target.value, 'location')
                          }
                        />
                      </div>
                    </div>
                    <div className='space-y-5'>
                      <div>
                        <label>Training Type *</label>
                        <select
                          className='form-input'
                          value={form.training_type}
                          onChange={e =>
                            handleOnChange(e.target.value, 'training_type')
                          }
                          style={{
                            borderColor: emptyField.includes('training_type')
                              ? 'red'
                              : '',
                          }}
                        >
                          <option value=''>Select type</option>
                          {trainingTypeOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label>Provider *</label>
                        <select
                          className='form-input'
                          value={form.provider}
                          onChange={e =>
                            handleOnChange(e.target.value, 'provider')
                          }
                          style={{
                            borderColor: emptyField.includes('provider')
                              ? 'red'
                              : '',
                          }}
                        >
                          <option value=''>Select provider</option>
                          {providerOptions.map(opt => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label>Start Date *</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.start_date}
                          onChange={e =>
                            handleOnChange(e.target.value, 'start_date')
                          }
                          style={{
                            borderColor: emptyField.includes('start_date')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label>End Date *</label>
                        <input
                          type='date'
                          className='form-input'
                          value={form.end_date}
                          onChange={e =>
                            handleOnChange(e.target.value, 'end_date')
                          }
                          style={{
                            borderColor: emptyField.includes('end_date')
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className='mt-8 flex items-center justify-end'>
                    <button
                      onClick={handleCancel}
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
export default ModalTraining;
