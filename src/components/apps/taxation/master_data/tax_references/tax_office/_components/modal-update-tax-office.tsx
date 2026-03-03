import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxOffice,
  TaxOfficeForm,
} from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useUpdateTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useUpdateTaxOffice';

interface IModalUpdateTaxOfficeProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxOfficeForm) => void;
  refetch: () => void;
  currentData?: TaxOffice;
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

const ModalUpdateTaxOffice = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxOfficeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxOfficeForm>(initialForm);

  const { mutateAsync: updateTaxOffice } = useUpdateTaxOffice();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.code) {
        setForm({
          code: currentData.code,
          name: currentData.name,
          office_type: currentData.office_type ?? '',
          parent_office_code: currentData.parent_office_code ?? '',
          is_head_office: currentData.is_head_office ?? false,
          address: currentData.address ?? '',
          city: currentData.city ?? '',
          state_province: currentData.state_province ?? '',
          postal_code: currentData.postal_code ?? '',
          phone: currentData.phone ?? '',
          email: currentData.email ?? '',
        });
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxOfficeForm>(
    value: TaxOfficeForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxOfficeForm) => ({ ...prevForm, [key]: value }));
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.code) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Record<string, string | boolean> = {};
    (Object.keys(form) as (keyof TaxOfficeForm)[]).forEach(key => {
      if (key === 'code') return;
      const oldValue = currentData[key] ?? '';
      const newValue = form[key] ?? '';
      if (
        typeof oldValue === 'boolean' || typeof newValue === 'boolean'
          ? oldValue !== newValue
          : String(oldValue) !== String(newValue)
      ) {
        const value = form[key];
        if (typeof value === 'string' || typeof value === 'boolean') {
          changedFields[key] = value;
        }
      }
    });

    if (Object.keys(changedFields).length === 0) {
      Swal.fire('No Changes', 'No fields have been changed.', 'info');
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
          await updateTaxOffice({
            code: String(currentData.code),
            payload: changedFields as Partial<Omit<TaxOfficeForm, 'code'>>,
          });
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire(
            'Saved!',
            'Your tax office has been updated.',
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
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={handleClose}>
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
                  {t('edit')} {t('tax_office')}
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
                      disabled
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

export default ModalUpdateTaxOffice;
