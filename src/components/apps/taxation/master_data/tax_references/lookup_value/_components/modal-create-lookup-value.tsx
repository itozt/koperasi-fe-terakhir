import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { LookupValueForm } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useCreateLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useCreateLookupValue';

interface IModalCreateLookupValueProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: LookupValueForm = {
  code: '',
  category: '',
  description: '',
  sequence_number: undefined,
};

const ModalCreateLookupValue = ({
  modal,
  setModal,
  refetch,
}: IModalCreateLookupValueProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<LookupValueForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createLookupValue } = useCreateLookupValue();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setEmptyField([]);
    }
  }, [modal]);

  const mandatoryValidation = () => {
    const requiredField: string[] = [];
    if (!form.code) requiredField.push('code');
    if (!form.category) requiredField.push('category');
    setEmptyField(requiredField);
    return requiredField.length === 0;
  };

  const handleOnChange = <K extends keyof LookupValueForm>(
    value: LookupValueForm[K],
    key: K,
  ) => {
    setForm(prevForm => ({ ...prevForm, [key]: value }));
  };

  const handleCancel = () => {
    setModal(false);
    setForm(initialForm);
    setEmptyField([]);
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await createLookupValue(form);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire(
            'Saved!',
            'Your lookup value has been saved.',
            'success',
          ).then(() => {
            refetch();
          });
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const handleClose = () => {
    setModal(false);
    setForm(initialForm);
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('add')} {t('lookup_value')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='space-y-5'>
                  <div>
                    <label htmlFor='code'>
                      Code <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='code'
                      name='code'
                      type='text'
                      className='form-input'
                      placeholder='Code'
                      value={form.code}
                      onChange={e => handleOnChange(e.target.value, 'code')}
                      style={{
                        borderColor: emptyField.includes('code') ? 'red' : '',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='category'>
                      Category <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='category'
                      name='category'
                      type='text'
                      className='form-input'
                      placeholder='Category'
                      value={form.category}
                      onChange={e => handleOnChange(e.target.value, 'category')}
                      style={{
                        borderColor: emptyField.includes('category')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='sequence_number'>Sequence Number</label>
                    <input
                      id='sequence_number'
                      name='sequence_number'
                      type='number'
                      className='form-input'
                      placeholder='Sequence Number'
                      value={form.sequence_number ?? ''}
                      onChange={e =>
                        handleOnChange(
                          e.target.value === ''
                            ? undefined
                            : Number(e.target.value),
                          'sequence_number',
                        )
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='description'>Description</label>
                    <input
                      id='description'
                      name='description'
                      type='text'
                      className='form-input'
                      placeholder='Description'
                      value={form.description}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                    />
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
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                  >
                    Save
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalCreateLookupValue;
