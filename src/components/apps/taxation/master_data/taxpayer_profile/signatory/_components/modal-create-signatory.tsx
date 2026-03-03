import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type { SignatoryInput } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import type { GlobalSignatoryDropdownRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import { useAssignSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useCreateSignatory';
import { useGetDropdownGlobalSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGetDropdownGlobalSignatory';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateSignatoryProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: SignatoryInput = {
  taxpayer_id: '',
  global_signatory_id: '',
  tax_id: '',
};

const mandatoryFields: (keyof SignatoryInput)[] = [
  'taxpayer_id',
  'global_signatory_id',
  'tax_id',
];

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === 'boolean') {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (typeof value === 'number' && !isNaN(value)) {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (
      value !== undefined &&
      value !== null &&
      !(typeof value === 'string' && value.trim() === '')
    ) {
      result[key as keyof T] = value as T[keyof T];
    }
  });
  return result;
}

//

const ModalCreateSignatory = ({
  modal,
  setModal,
  refetch,
}: IModalCreateSignatoryProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<SignatoryInput>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: assignSignatory } = useAssignSignatory();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setEmptyField([]);
    }
  }, [modal]);

  const mandatoryValidation = () => {
    const requiredField: string[] = [];
    mandatoryFields.forEach(field => {
      const value = form[field];
      if (
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '')
      ) {
        requiredField.push(field);
      }
    });
    setEmptyField(requiredField);
    return requiredField.length === 0;
  };

  const handleOnChange = <K extends keyof SignatoryInput>(
    value: SignatoryInput[K],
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
          await assignSignatory(filteredBody as SignatoryInput);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire('Saved!', 'Saved.', 'success').then(() => {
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
                  {t('add')} {t('signatory')}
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
                    <label htmlFor='taxpayer_id'>
                      {t('taxpayer')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      label={undefined}
                      value={form.taxpayer_id}
                      onChange={selected => {
                        if (selected && typeof selected !== 'string') {
                          handleOnChange(selected.id, 'taxpayer_id');
                        } else if (typeof selected === 'string') {
                          handleOnChange(selected, 'taxpayer_id');
                        } else {
                          handleOnChange('', 'taxpayer_id');
                        }
                      }}
                      placeholder={t('taxpayer')}
                      width='w-full'
                      useApiHook={useGetDropdownTaxpayer}
                      getOptions={res =>
                        Array.isArray(res) ? (res as TaxpayerDropdown[]) : []
                      }
                      getLabel={item =>
                        `${item.company_name} - ${item.tax_number}`
                      }
                      getValue={item => item.id}
                      allowCustomInput={true}
                    />
                    {emptyField.includes('taxpayer_id') && (
                      <small className='text-red-600'>{t('required')}</small>
                    )}
                  </div>
                  <div>
                    <label htmlFor='global_signatory_id'>
                      {t('signatory')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<GlobalSignatoryDropdownRow>
                      label={undefined}
                      value={form.global_signatory_id}
                      onChange={selected => {
                        if (selected && typeof selected !== 'string') {
                          handleOnChange(
                            String(selected.pkid),
                            'global_signatory_id',
                          );
                        } else if (typeof selected === 'string') {
                          handleOnChange(selected, 'global_signatory_id');
                        } else {
                          handleOnChange('', 'global_signatory_id');
                        }
                      }}
                      placeholder={t('signatory')}
                      width='w-full'
                      useApiHook={useGetDropdownGlobalSignatory}
                      getOptions={res =>
                        Array.isArray(res)
                          ? (res as GlobalSignatoryDropdownRow[])
                          : []
                      }
                      getLabel={item =>
                        `${item.name}${
                          item.position ? ' - ' + item.position : ''
                        }`
                      }
                      getValue={item => String(item.pkid)}
                      allowCustomInput={true}
                    />
                    {emptyField.includes('global_signatory_id') && (
                      <small className='text-red-600'>{t('required')}</small>
                    )}
                  </div>
                  <div>
                    <label htmlFor='tax_id'>
                      {t('tax')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='tax_id'
                      name='tax_id'
                      type='text'
                      className='form-input'
                      placeholder={t('tax')}
                      value={form.tax_id}
                      onChange={e => handleOnChange(e.target.value, 'tax_id')}
                      style={{
                        borderColor: emptyField.includes('tax_id') ? 'red' : '',
                        minWidth: 180,
                      }}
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

export default ModalCreateSignatory;
