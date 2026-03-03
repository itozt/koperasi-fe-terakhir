/* eslint-disable simple-import-sort/imports */
import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';
import { X as IconX } from 'lucide-react';

import type {
  TaxEffectiveRate,
  TaxEffectiveRateForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/types';
import { useUpdateTaxEffectiveRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/useUpdateTaxEffectiveRate';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';

interface IModalUpdateTaxEffectiveRateProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxEffectiveRateForm) => void;
  refetch: () => void;
  currentData?: TaxEffectiveRate;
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

const _mandatoryFields: (keyof TaxEffectiveRateForm)[] = [
  'tax_type_id',
  'marital_status_id',
  'employment_type',
  'dependents_count',
  'income_min',
  'income_max',
  'effective_rate',
  'year',
];

function setChangedField<K extends keyof TaxEffectiveRateForm>(
  obj: Partial<TaxEffectiveRateForm>,
  key: K,
  value: TaxEffectiveRateForm[K],
) {
  obj[key] = value;
}

function normalizeForm(
  source: TaxEffectiveRate | undefined,
): TaxEffectiveRateForm {
  if (!source) return { ...initialForm };
  return {
    tax_type_id: source.tax_type_id || '',
    marital_status_id: source.marital_status_id || '',
    employment_type: source.employment_type || '',
    dependents_count: source.dependents_count ?? 0,
    income_min: source.income_min ?? 0,
    income_max: source.income_max ?? 0,
    effective_rate: source.effective_rate ?? 0,
    year: source.year ?? new Date().getFullYear(),
    notes: source.notes || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown): boolean {
  if (typeof oldVal === 'boolean' || typeof newVal === 'boolean') {
    return oldVal !== newVal;
  }
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  ) {
    return false;
  }
  return String(oldVal ?? '') !== String(newVal ?? '');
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

const ModalUpdateTaxEffectiveRate = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxEffectiveRateProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxEffectiveRateForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxEffectiveRate();

  const { data: maritalStatusData, isLoading: isMaritalStatusLoading } =
    useGetDropdownLookupValue('marital_status');
  const { data: taxTypeDropdown, isLoading: isTaxTypeLoading } =
    useGetDropdownTaxType();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.id) {
        setForm(normalizeForm(currentData));
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxEffectiveRateForm>(
    value: TaxEffectiveRateForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxEffectiveRateForm) => ({
      ...prevForm,
      [key]: value,
    }));
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Partial<TaxEffectiveRateForm> = {};
    (Object.keys(form) as (keyof TaxEffectiveRateForm)[]).forEach(key => {
      if (isDifferent(currentData[key], form[key])) {
        setChangedField(changedFields, key, form[key]);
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
          await updateItem({
            id: String(currentData.id),
            payload: changedFields,
          });
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire('Saved!', 'Updated.', 'success').then(() => {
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
                  {t('edit')} {t('tax_effective_rate') || 'Tax Effective Rate'}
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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

export default ModalUpdateTaxEffectiveRate;
