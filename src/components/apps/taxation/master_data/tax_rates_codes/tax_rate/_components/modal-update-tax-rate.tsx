import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxObjectCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/types';
import { useGetDropdownTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useGetDropdownTaxObjectCode';
import type {
  TaxRate,
  TaxRateForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/types';
import { useUpdateTaxRate } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/useUpdateTaxRate';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxRateProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxRateForm) => void;
  refetch: () => void;
  currentData?: TaxRate;
}

const initialForm: TaxRateForm = {
  tax_type_id: '',
  tax_object_code_id: '',
  code: '',
  description: '',
  percentage: 0,
  effective_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  min_threshold: null,
  max_threshold: null,
  notes: '',
};

function setChangedField<K extends keyof TaxRateForm>(
  obj: Partial<TaxRateForm>,
  key: K,
  value: TaxRateForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxRate | undefined): TaxRateForm {
  if (!source) return { ...initialForm };
  return {
    tax_type_id: source.tax_type_id || '',
    tax_object_code_id: source.tax_object_code_id || '',
    code: source.code,
    description: source.description,
    percentage: source.percentage,
    effective_date: source.effective_date,
    end_date: source.end_date ?? null,
    min_threshold: source.min_threshold ?? null,
    max_threshold: source.max_threshold ?? null,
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

const ModalUpdateTaxRate = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxRateProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxRateForm>(initialForm);
  // Local string states to preserve user typing (including comma) before numeric parse
  const [decimalInputs, setDecimalInputs] = useState<{
    percentage: string;
    min_threshold: string;
    max_threshold: string;
  }>({ percentage: '', min_threshold: '', max_threshold: '' });

  const { mutateAsync: updateItem } = useUpdateTaxRate();

  // helper removed (not needed)

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.id) {
        setForm(normalizeForm(currentData));
        setDecimalInputs({
          percentage: String(currentData.percentage ?? ''),
          min_threshold:
            currentData.min_threshold === null ||
            currentData.min_threshold === undefined
              ? ''
              : String(currentData.min_threshold),
          max_threshold:
            currentData.max_threshold === null ||
            currentData.max_threshold === undefined
              ? ''
              : String(currentData.max_threshold),
        });
      } else {
        setForm(initialForm);
        setDecimalInputs({
          percentage: '',
          min_threshold: '',
          max_threshold: '',
        });
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxRateForm>(
    value: TaxRateForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxRateForm) => ({
      ...prevForm,
      [key]: value,
    }));
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
    setDecimalInputs({ percentage: '', min_threshold: '', max_threshold: '' });
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Partial<TaxRateForm> = {};
    (Object.keys(form) as (keyof TaxRateForm)[]).forEach(key => {
      let oldVal: unknown;
      switch (key) {
        case 'tax_type_id':
          oldVal = currentData.tax_type_id;
          break;
        case 'tax_object_code_id':
          oldVal = currentData.tax_object_code_id;
          break;
        case 'code':
          oldVal = currentData.code;
          break;
        case 'description':
          oldVal = currentData.description;
          break;
        case 'percentage':
          oldVal = currentData.percentage;
          break;
        case 'effective_date':
          oldVal = currentData.effective_date;
          break;
        case 'end_date':
          oldVal = currentData.end_date;
          break;
        case 'min_threshold':
          oldVal = currentData.min_threshold;
          break;
        case 'max_threshold':
          oldVal = currentData.max_threshold;
          break;
        case 'notes':
          oldVal = currentData.notes;
          break;
        default:
          oldVal = undefined;
      }
      if (isDifferent(oldVal, form[key])) {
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
    setDecimalInputs({ percentage: '', min_threshold: '', max_threshold: '' });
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
                  {t('edit')} {t('tax_rate') || 'Tax Rate'}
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
                <div className='grid grid-cols-1 gap-5'>
                  <div>
                    <label htmlFor='tax_type_id'>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxTypeDropdownItem>
                      label=''
                      value={form.tax_type_id}
                      onChange={item =>
                        handleOnChange(
                          item && typeof item === 'object' && 'id' in item
                            ? String(item.id)
                            : String(item ?? ''),
                          'tax_type_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxType}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: TaxTypeDropdownItem[] }).data
                          : []
                      }
                      className='!max-w-full'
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
                    <label htmlFor='tax_object_code_id'>
                      {t('tax_object_code') || 'Tax Object Code'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxObjectCodeDropdownItem>
                      label=''
                      value={form.tax_object_code_id}
                      onChange={item =>
                        handleOnChange(
                          item && typeof item === 'object' && 'id' in item
                            ? String(item.id)
                            : String(item ?? ''),
                          'tax_object_code_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxObjectCode}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: TaxObjectCodeDropdownItem[] }).data
                          : []
                      }
                      className='!max-w-full'
                      getLabel={item =>
                        item.code && item.description
                          ? `${item.code} - ${item.description}`
                          : item.code || item.description || ''
                      }
                      getValue={item => item.id}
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
                  <div className='grid grid-cols-2 gap-4'>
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
                        onChange={e => handleOnChange(e.target.value, 'code')}
                      />
                    </div>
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
                          handleOnChange(e.target.value, 'description')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='percentage'>
                        {t('percentage') || 'Percentage'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='percentage'
                        type='text'
                        inputMode='decimal'
                        step='any'
                        className='form-input'
                        value={decimalInputs.percentage}
                        onChange={e => {
                          const raw = e.target.value;
                          const replaced = raw.replace(/,/g, '.');
                          setDecimalInputs(prev => ({
                            ...prev,
                            percentage: replaced,
                          }));
                          const num = Number(replaced);
                          if (!isNaN(num)) {
                            handleOnChange(num, 'percentage');
                          }
                          if (replaced.trim() === '')
                            handleOnChange(0, 'percentage');
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='effective_date'>
                        {t('effective_date') || 'Effective Date'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='effective_date'
                        type='date'
                        className='form-input'
                        value={form.effective_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'effective_date')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='end_date'>
                        {t('end_date') || 'End Date'}
                      </label>
                      <input
                        id='end_date'
                        type='date'
                        className='form-input'
                        value={form.end_date ?? ''}
                        onChange={e =>
                          handleOnChange(e.target.value || null, 'end_date')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='min_threshold'>
                        {t('min_threshold') || 'Min Threshold'}
                      </label>
                      <input
                        id='min_threshold'
                        type='text'
                        inputMode='decimal'
                        step='any'
                        className='form-input'
                        value={decimalInputs.min_threshold}
                        onChange={e => {
                          const raw = e.target.value;
                          const replaced = raw.replace(/,/g, '.');
                          setDecimalInputs(prev => ({
                            ...prev,
                            min_threshold: replaced,
                          }));
                          if (replaced.trim() === '') {
                            handleOnChange(null, 'min_threshold');
                            return;
                          }
                          const num = Number(replaced);
                          if (!isNaN(num)) handleOnChange(num, 'min_threshold');
                        }}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='max_threshold'>
                        {t('max_threshold') || 'Max Threshold'}
                      </label>
                      <input
                        id='max_threshold'
                        type='text'
                        inputMode='decimal'
                        step='any'
                        className='form-input'
                        value={decimalInputs.max_threshold}
                        onChange={e => {
                          const raw = e.target.value;
                          const replaced = raw.replace(/,/g, '.');
                          setDecimalInputs(prev => ({
                            ...prev,
                            max_threshold: replaced,
                          }));
                          if (replaced.trim() === '') {
                            handleOnChange(null, 'max_threshold');
                            return;
                          }
                          const num = Number(replaced);
                          if (!isNaN(num)) handleOnChange(num, 'max_threshold');
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='notes'>{t('notes') || 'Notes'}</label>
                      <input
                        id='notes'
                        type='text'
                        className='form-input'
                        value={form.notes ?? ''}
                        onChange={e => handleOnChange(e.target.value, 'notes')}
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

export default ModalUpdateTaxRate;
