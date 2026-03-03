import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxPeriod,
  TaxPeriodForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_period/types';
import { useUpdateTaxPeriod } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/useUpdateTaxPeriod';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxPeriodProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxPeriodForm) => void;
  refetch: () => void;
  currentData?: TaxPeriod;
}

const initialForm: TaxPeriodForm = {
  taxpayer_id: '',
  tax_type_id: '',
  period_month: new Date().getMonth() + 1,
  period_year: new Date().getFullYear(),
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date().toISOString().slice(0, 10),
  filing_deadline: new Date().toISOString().slice(0, 10),
  payment_deadline: new Date().toISOString().slice(0, 10),
  filing_status_id: '',
  payment_status_id: '',
  locked_by_system: false,
  locked_date: null,
  notes: '',
};

function setChangedField<K extends keyof TaxPeriodForm>(
  obj: Partial<TaxPeriodForm>,
  key: K,
  value: TaxPeriodForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxPeriod | undefined): TaxPeriodForm {
  if (!source) return { ...initialForm };
  return {
    taxpayer_id: source.taxpayer_id || '',
    tax_type_id: source.tax_type_id || '',
    period_month: source.period_month,
    period_year: source.period_year,
    start_date: source.start_date,
    end_date: source.end_date,
    filing_deadline: source.filing_deadline,
    payment_deadline: source.payment_deadline,
    filing_status_id: source.filing_status_id,
    payment_status_id: source.payment_status_id,
    locked_by_system: !!source.locked_by_system,
    locked_date: source.locked_date ?? null,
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

const ModalUpdateTaxPeriod = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxPeriodProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxPeriodForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxPeriod();
  const { data: paymentStatusData, isLoading: isPaymentStatusLoading } =
    useGetDropdownLookupValue('payment_status');
  const { data: filingStatusData, isLoading: isFilingStatusLoading } =
    useGetDropdownLookupValue('filing_status');
  // hooks consumed via DropdownApiSearch.useApiHook prop

  function getIdOrCode(
    item: string | LookupValueDropdownItem | null | undefined,
  ): string {
    if (item && typeof item === 'object') {
      if ('id' in item && item.id) return item.id as string;
      if ('code' in item && item.code) return item.code as string;
    }
    if (typeof item === 'string') return item;
    return '';
  }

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

  const handleOnChange = <K extends keyof TaxPeriodForm>(
    value: TaxPeriodForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxPeriodForm) => ({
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

    const changedFields: Partial<TaxPeriodForm> = {};
    (Object.keys(form) as (keyof TaxPeriodForm)[]).forEach(key => {
      let oldVal: unknown;
      switch (key) {
        case 'taxpayer_id':
          oldVal = currentData.taxpayer_id;
          break;
        case 'tax_type_id':
          oldVal = currentData.tax_type_id;
          break;
        case 'period_month':
          oldVal = currentData.period_month;
          break;
        case 'period_year':
          oldVal = currentData.period_year;
          break;
        case 'start_date':
          oldVal = currentData.start_date;
          break;
        case 'end_date':
          oldVal = currentData.end_date;
          break;
        case 'filing_deadline':
          oldVal = currentData.filing_deadline;
          break;
        case 'payment_deadline':
          oldVal = currentData.payment_deadline;
          break;
        case 'filing_status_id':
          oldVal = currentData.filing_status_id;
          break;
        case 'payment_status_id':
          oldVal = currentData.payment_status_id;
          break;
        case 'locked_by_system':
          oldVal = currentData.locked_by_system;
          break;
        case 'locked_date':
          oldVal = currentData.locked_date;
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
                  {t('edit')} {t('tax_period') || 'Tax Period'}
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
                    <label htmlFor='taxpayer_id'>
                      {t('taxpayer') || 'Taxpayer'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                      {t('taxpayer') || 'Taxpayer'}
                    </label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      label=''
                      value={form.taxpayer_id}
                      onChange={item =>
                        handleOnChange(
                          item && typeof item === 'object' && 'id' in item
                            ? String(item.id)
                            : String(item ?? ''),
                          'taxpayer_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxpayer}
                      getOptions={data => (Array.isArray(data) ? data : [])}
                      className='!max-w-full'
                      getLabel={item =>
                        item.tax_number && item.company_name
                          ? `${item.tax_number} - ${item.company_name}`
                          : item.tax_number || item.company_name || ''
                      }
                      getValue={item => item.id}
                      searchFilter={(item, search) =>
                        (item.tax_number
                          ? item.tax_number
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.company_name
                          ? item.company_name
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='tax_type_id'>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                      {t('tax_type') || 'Tax Type'}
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
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='period_month'>
                        {t('month') || 'Month'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('month') || 'Month'}
                      </label>
                      <input
                        id='period_month'
                        type='number'
                        className='form-input'
                        value={form.period_month}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'period_month')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='period_year'>
                        {t('year') || 'Year'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='period_year'
                        type='number'
                        className='form-input'
                        value={form.period_year}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'period_year')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='start_date'>
                        {t('start_date')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='start_date'
                        type='date'
                        className='form-input'
                        value={form.start_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'start_date')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='end_date'>
                        {t('end_date')} <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='end_date'
                        type='date'
                        className='form-input'
                        value={form.end_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'end_date')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='filing_deadline'>
                        {t('filing_deadline')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('filing_deadline')}
                      </label>
                      <input
                        id='filing_deadline'
                        type='date'
                        className='form-input'
                        value={form.filing_deadline}
                        onChange={e =>
                          handleOnChange(e.target.value, 'filing_deadline')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='payment_deadline'>
                        {t('payment_deadline')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('payment_deadline')}
                      </label>
                      <input
                        id='payment_deadline'
                        type='date'
                        className='form-input'
                        value={form.payment_deadline}
                        onChange={e =>
                          handleOnChange(e.target.value, 'payment_deadline')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='filing_status_id'>
                        {t('filing_status') || 'Filing Status'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('filing_status') || 'Filing Status'}
                      </label>
                      <DropdownApiSearch<LookupValueDropdownItem>
                        width='w-full'
                        label=''
                        value={String(form.filing_status_id ?? '')}
                        allowCustomInput={true}
                        customValueLabel={input =>
                          t('use_custom_value') || `Manual: "${input}"`
                        }
                        onChange={item =>
                          handleOnChange(
                            getIdOrCode(
                              item as string | LookupValueDropdownItem | null,
                            ),
                            'filing_status_id',
                          )
                        }
                        placeholder={t('choose_option')}
                        useApiHook={() => ({
                          data: filingStatusData,
                          isLoading: isFilingStatusLoading,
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
                      <label htmlFor='payment_status_id'>
                        {t('payment_status') || 'Payment Status'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('payment_status') || 'Payment Status'}
                      </label>
                      <DropdownApiSearch<LookupValueDropdownItem>
                        width='w-full'
                        label=''
                        value={String(form.payment_status_id ?? '')}
                        allowCustomInput={true}
                        customValueLabel={input =>
                          t('use_custom_value') || `Manual: "${input}"`
                        }
                        onChange={item =>
                          handleOnChange(
                            getIdOrCode(
                              item as string | LookupValueDropdownItem | null,
                            ),
                            'payment_status_id',
                          )
                        }
                        placeholder={t('choose_option')}
                        useApiHook={() => ({
                          data: paymentStatusData,
                          isLoading: isPaymentStatusLoading,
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
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div className='flex items-center gap-2'>
                      <input
                        id='locked_by_system'
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.locked_by_system}
                        onChange={e =>
                          handleOnChange(e.target.checked, 'locked_by_system')
                        }
                      />
                      <label htmlFor='locked_by_system'>
                        {t('locked_by_system') || 'Locked by system'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                        {t('locked_by_system') || 'Locked by system'}
                      </label>
                    </div>
                    <div>
                      <label htmlFor='locked_date'>
                        {t('locked_date') || 'Locked date'}
                      </label>
                      <input
                        id='locked_date'
                        type='date'
                        className='form-input'
                        value={form.locked_date ?? ''}
                        onChange={e =>
                          handleOnChange(e.target.value || null, 'locked_date')
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor='notes'>{t('notes')}</label>
                    <input
                      id='notes'
                      type='text'
                      className='form-input'
                      value={form.notes ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'notes')}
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

export default ModalUpdateTaxPeriod;
