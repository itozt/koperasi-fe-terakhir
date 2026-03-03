import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxObjectCodeForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/types';
import { useCreateTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useCreateTaxObjectCode';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxObjectCodeProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxObjectCodeForm = {
  tax_type_id: '',
  code: '',
  description: '',
  default_rate: 0,
  is_final: false,
  requires_facility: false,
  effective_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  tax_authority_reference: '',
};

// Mandatory fields must match DTO/model
const mandatoryFields: (keyof TaxObjectCodeForm)[] = [
  'tax_type_id',
  'code',
  'description',
  'default_rate',
  'is_final',
  'requires_facility',
  'effective_date',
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

// removed getIdOrCode and dropdown usages to keep this modal minimal and error-free for now

const ModalCreateTaxObjectCode = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxObjectCodeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxObjectCodeForm>(initialForm);
  const [_emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createItem } = useCreateTaxObjectCode();

  // no extra helpers needed here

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

  const _handleOnChange = <K extends keyof TaxObjectCodeForm>(
    value: TaxObjectCodeForm[K],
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
          await createItem(filteredBody as TaxObjectCodeForm);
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
                  {t('add')} {t('tax_object_code') || 'Tax Object Code'}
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
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='tax_type_id'>
                        {t('tax_type') || 'Tax Type'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <DropdownApiSearch<TaxTypeDropdownItem>
                        width='w-full'
                        label=''
                        value={String(form.tax_type_id)}
                        onChange={item =>
                          setForm(prev => ({
                            ...prev,
                            tax_type_id:
                              item && typeof item === 'object' && 'id' in item
                                ? String((item as TaxTypeDropdownItem).id)
                                : String(item ?? ''),
                          }))
                        }
                        placeholder={t('choose_option')}
                        useApiHook={useGetDropdownTaxType}
                        getOptions={data =>
                          data && typeof data === 'object' && 'data' in data
                            ? (data as { data: TaxTypeDropdownItem[] }).data
                            : []
                        }
                        getLabel={item =>
                          item.code && item.name
                            ? `${item.code} - ${item.name}`
                            : item.code || item.name || ''
                        }
                        getValue={item => item.id}
                        searchFilter={(item, search) =>
                          (item.code
                            ? item.code
                                .toLowerCase()
                                .includes(search.toLowerCase())
                            : false) ||
                          (item.name
                            ? item.name
                                .toLowerCase()
                                .includes(search.toLowerCase())
                            : false)
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='code'>
                        {t('code') || 'Code'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='code'
                        type='text'
                        className='form-input'
                        value={form.code}
                        onChange={e =>
                          setForm(prev => ({ ...prev, code: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='description'>
                        {t('description') || 'Description'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='description'
                        type='text'
                        className='form-input'
                        value={form.description}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='default_rate'>
                        {t('default_rate') || 'Default Rate'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='default_rate'
                        type='number'
                        className='form-input'
                        value={form.default_rate}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            default_rate: Number(e.target.value),
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='effective_date'>
                        {t('effective_date')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='effective_date'
                        type='date'
                        className='form-input'
                        value={form.effective_date}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            effective_date: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='end_date'>{t('end_date')}</label>
                      <input
                        id='end_date'
                        type='date'
                        className='form-input'
                        value={form.end_date ?? ''}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            end_date: e.target.value || null,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div className='flex items-center gap-2'>
                      <input
                        id='is_final'
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.is_final}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            is_final: e.target.checked,
                          }))
                        }
                      />
                      <label htmlFor='is_final'>
                        {t('is_final') || 'Final'}
                      </label>
                    </div>
                    <div className='flex items-center gap-2'>
                      <input
                        id='requires_facility'
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.requires_facility}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            requires_facility: e.target.checked,
                          }))
                        }
                      />
                      <label htmlFor='requires_facility'>
                        {t('requires_facility') || 'Requires Facility'}
                      </label>
                    </div>
                  </div>
                  <div>
                    <label htmlFor='tax_authority_reference'>
                      {t('tax_authority_reference') ||
                        'Tax Authority Reference'}
                    </label>
                    <input
                      id='tax_authority_reference'
                      type='text'
                      className='form-input'
                      value={form.tax_authority_reference ?? ''}
                      onChange={e =>
                        setForm(prev => ({
                          ...prev,
                          tax_authority_reference: e.target.value,
                        }))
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

export default ModalCreateTaxObjectCode;
