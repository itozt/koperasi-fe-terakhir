import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxOfficeForm } from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useCreateTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useCreateTaxOffice';

interface IModalCreateTaxOfficeProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxOfficeForm = {
  code: '',
  name: '',
  office_type: '',
  parent_office_code: '',
  is_head_office: false,
  address: '',
  city: '',
  state_province: '',
  postal_code: '',
  phone: '',
  email: '',
};

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      value !== '' &&
      !(typeof value === 'string' && value.trim() === '')
    ) {
      result[key as keyof T] = value;
    }
    if (key === 'is_head_office') {
      result[key as keyof T] = value;
    }
  });
  return result;
}

const ModalCreateTaxOffice = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxOfficeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxOfficeForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createTaxOffice } = useCreateTaxOffice();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setEmptyField([]);
    }
  }, [modal]);

  const mandatoryValidation = () => {
    const requiredField: string[] = [];
    if (!form.code) requiredField.push('code');
    if (!form.name) requiredField.push('name');
    setEmptyField(requiredField);
    return requiredField.length === 0;
  };

  const handleOnChange = <K extends keyof TaxOfficeForm>(
    value: TaxOfficeForm[K],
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

    const filteredBody = filterEmptyFields(form);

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
          await createTaxOffice(filteredBody as TaxOfficeForm);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire(
            'Saved!',
            'Your tax office has been saved.',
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
                  {t('add')} {t('tax_office')}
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
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='name'>
                      Name <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      className='form-input'
                      placeholder='Name'
                      value={form.name}
                      onChange={e => handleOnChange(e.target.value, 'name')}
                      style={{
                        borderColor: emptyField.includes('name') ? 'red' : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='office_type'>Office Type</label>
                    <input
                      id='office_type'
                      name='office_type'
                      type='text'
                      className='form-input'
                      placeholder='Office Type'
                      value={form.office_type ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'office_type')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='parent_office_code'>
                      Parent Office Code
                    </label>
                    <input
                      id='parent_office_code'
                      name='parent_office_code'
                      type='text'
                      className='form-input'
                      placeholder='Parent Office Code'
                      value={form.parent_office_code ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'parent_office_code')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='is_head_office'>Head Office</label>
                    <select
                      id='is_head_office'
                      name='is_head_office'
                      className='form-input'
                      value={form.is_head_office ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(
                          e.target.value === 'true',
                          'is_head_office',
                        )
                      }
                      style={{ minWidth: 180 }}
                    >
                      <option value='false'>No</option>
                      <option value='true'>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor='address'>Address</label>
                    <input
                      id='address'
                      name='address'
                      type='text'
                      className='form-input'
                      placeholder='Address'
                      value={form.address ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'address')}
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='city'>City</label>
                    <input
                      id='city'
                      name='city'
                      type='text'
                      className='form-input'
                      placeholder='City'
                      value={form.city ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'city')}
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='state_province'>State/Province</label>
                    <input
                      id='state_province'
                      name='state_province'
                      type='text'
                      className='form-input'
                      placeholder='State/Province'
                      value={form.state_province ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'state_province')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='postal_code'>Postal Code</label>
                    <input
                      id='postal_code'
                      name='postal_code'
                      type='text'
                      className='form-input'
                      placeholder='Postal Code'
                      value={form.postal_code ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'postal_code')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='phone'>Phone</label>
                    <input
                      id='phone'
                      name='phone'
                      type='text'
                      className='form-input'
                      placeholder='Phone'
                      value={form.phone ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'phone')}
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='email'>Email</label>
                    <input
                      id='email'
                      name='email'
                      type='email'
                      className='form-input'
                      placeholder='Email'
                      value={form.email ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'email')}
                      style={{ minWidth: 180 }}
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

export default ModalCreateTaxOffice;
