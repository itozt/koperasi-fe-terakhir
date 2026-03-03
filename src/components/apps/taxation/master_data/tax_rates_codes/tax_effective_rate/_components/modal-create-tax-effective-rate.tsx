/* eslint-disable simple-import-sort/imports */
import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Swal from 'sweetalert2';

import type { TaxEffectiveRateForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/types';
import { useCreateTaxEffectiveRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/useCreateTaxEffectiveRate';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';
import { X as IconX } from 'lucide-react';
import { getTranslation } from '@/lib/lang/i18n';

interface IModalCreateTaxEffectiveRateProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxEffectiveRateForm = {
  tax_type_id: '',
  marital_status_id: '',
  employment_type: '',
  dependents_count: 0,
  income_min: 0,
  income_max: 0,
  effective_rate: 0,
  year: new Date().getFullYear(),
  notes: '',
};

const mandatoryFields: (keyof TaxEffectiveRateForm)[] = [
  'tax_type_id',
  'marital_status_id',
  'employment_type',
  'dependents_count',
  'income_min',
  'income_max',
  'effective_rate',
  'year',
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

function getIdOrCode(
  item:
    | string
    | LookupValueDropdownItem
    | TaxTypeDropdownItem
    | null
    | undefined,
): string {
  if (item && typeof item === 'object') {
    if ('id' in item && item.id) return item.id as string;
    if ('code' in item && item.code) return item.code as string;
  }
  if (typeof item === 'string') return item;
  return '';
}

const ModalCreateTaxEffectiveRate = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxEffectiveRateProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxEffectiveRateForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createItem } = useCreateTaxEffectiveRate();

  const { data: maritalStatusData, isLoading: isMaritalStatusLoading } =
    useGetDropdownLookupValue('marital_status');
  // Tax Type dropdown
  const { data: taxTypeDropdown, isLoading: isTaxTypeLoading } =
    useGetDropdownTaxType();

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

  const handleOnChange = <K extends keyof TaxEffectiveRateForm>(
    value: TaxEffectiveRateForm[K],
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
          await createItem(filteredBody as TaxEffectiveRateForm);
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
                  {t('add')} {t('tax_effective_rate') || 'Tax Effective Rate'}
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
                    <label htmlFor='tax_type_id'>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxTypeDropdownItem>
                      label=''
                      value={form.tax_type_id}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') || `Manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'tax_type_id')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: taxTypeDropdown,
                        isLoading: isTaxTypeLoading,
                        error: undefined,
                      })}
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
                      getValue={item => (item.id ? item.id : item.code)}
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
                    {emptyField.includes('tax_type_id') && (
                      <div className='text-red-500 text-xs mt-1'>
                        {t('field_required')}
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor='marital_status_id'>
                      {t('marital_status')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      label=''
                      value={form.marital_status_id}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'marital_status_id')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: maritalStatusData,
                        isLoading: isMaritalStatusLoading,
                        error: undefined,
                      })}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: LookupValueDropdownItem[] }).data
                          : []
                      }
                      getLabel={item =>
                        item.code && item.description
                          ? `${item.code} - ${item.description}`
                          : item.code || item.description || ''
                      }
                      getValue={item => (item.id ? item.id : item.code)}
                      searchFilter={(item, search) =>
                        (item.code
                          ? item.code
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.description
                          ? item.description
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                    {emptyField.includes('marital_status_id') && (
                      <div className='text-red-500 text-xs mt-1'>
                        {t('field_required')}
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor='employment_type'>
                      {t('employment_type') || 'Employment Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='employment_type'
                      name='employment_type'
                      type='text'
                      className='form-input'
                      placeholder={t('employment_type') || 'Employment Type'}
                      value={form.employment_type}
                      onChange={e =>
                        handleOnChange(e.target.value, 'employment_type')
                      }
                      style={{
                        borderColor: emptyField.includes('employment_type')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='dependents_count'>
                      {t('dependents_count')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='dependents_count'
                      name='dependents_count'
                      type='number'
                      className='form-input'
                      placeholder={t('dependents_count')}
                      value={form.dependents_count ?? ''}
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'dependents_count',
                        )
                      }
                      style={{
                        borderColor: emptyField.includes('dependents_count')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='income_min'>
                      {t('income_min')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='income_min'
                      name='income_min'
                      type='number'
                      className='form-input'
                      placeholder={t('income_min')}
                      value={form.income_min ?? ''}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'income_min')
                      }
                      style={{
                        borderColor: emptyField.includes('income_min')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='income_max'>
                      {t('income_max')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='income_max'
                      name='income_max'
                      type='number'
                      className='form-input'
                      placeholder={t('income_max')}
                      value={form.income_max ?? ''}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'income_max')
                      }
                      style={{
                        borderColor: emptyField.includes('income_max')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='effective_rate'>
                      {t('effective_rate')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='effective_rate'
                      name='effective_rate'
                      type='number'
                      className='form-input'
                      placeholder={t('effective_rate')}
                      value={form.effective_rate}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'effective_rate')
                      }
                      style={{
                        borderColor: emptyField.includes('effective_rate')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='year'>{t('year')}</label>
                    <input
                      id='year'
                      name='year'
                      type='number'
                      className='form-input'
                      placeholder={t('year')}
                      value={form.year}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'year')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='notes'>{t('notes')}</label>
                    <input
                      id='notes'
                      name='notes'
                      type='text'
                      className='form-input'
                      placeholder={t('notes')}
                      value={form.notes ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'notes')}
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

export default ModalCreateTaxEffectiveRate;
