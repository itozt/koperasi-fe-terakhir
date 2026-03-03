import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxPeriodForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/types';
import { useCreateTaxPeriod } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/useCreateTaxPeriod';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxPeriodProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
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

// Mandatory fields must match DTO/model (locked_date, notes are optional)
const mandatoryFields: (keyof TaxPeriodForm)[] = [
  'taxpayer_id',
  'tax_type_id',
  'period_month',
  'period_year',
  'start_date',
  'end_date',
  'filing_deadline',
  'payment_deadline',
  'filing_status_id',
  'payment_status_id',
  'locked_by_system',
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

const ModalCreateTaxPeriod = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxPeriodProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxPeriodForm>(initialForm);
  const [_emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createItem } = useCreateTaxPeriod();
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

  const _handleOnChange = <K extends keyof TaxPeriodForm>(
    value: TaxPeriodForm[K],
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
          await createItem(filteredBody as TaxPeriodForm);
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
                  {t('add')} {t('tax_period') || 'Tax Period'}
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
                      <label htmlFor='taxpayer_id'>
                        {t('taxpayer') || 'Taxpayer'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <DropdownApiSearch<TaxpayerDropdown>
                        width='w-full'
                        label=''
                        value={String(form.taxpayer_id ?? '')}
                        onChange={item =>
                          setForm(prev => ({
                            ...prev,
                            taxpayer_id:
                              item && typeof item === 'object' && 'id' in item
                                ? String((item as TaxpayerDropdown).id)
                                : String(item ?? ''),
                          }))
                        }
                        placeholder={t('choose_option')}
                        useApiHook={useGetDropdownTaxpayer}
                        getOptions={data => (Array.isArray(data) ? data : [])}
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
                      </label>
                      <DropdownApiSearch<TaxTypeDropdownItem>
                        width='w-full'
                        label=''
                        value={String(form.tax_type_id ?? '')}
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
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='period_month'>
                        {t('month') || 'Month'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='period_month'
                        type='number'
                        className='form-input'
                        value={form.period_month}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            period_month: Number(e.target.value),
                          }))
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
                          setForm(prev => ({
                            ...prev,
                            period_year: Number(e.target.value),
                          }))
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
                          setForm(prev => ({
                            ...prev,
                            start_date: e.target.value,
                          }))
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
                          setForm(prev => ({
                            ...prev,
                            end_date: e.target.value,
                          }))
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='filing_deadline'>
                        {t('filing_deadline')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='filing_deadline'
                        type='date'
                        className='form-input'
                        value={form.filing_deadline}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            filing_deadline: e.target.value,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='payment_deadline'>
                        {t('payment_deadline')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='payment_deadline'
                        type='date'
                        className='form-input'
                        value={form.payment_deadline}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            payment_deadline: e.target.value,
                          }))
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
                          setForm(prev => ({
                            ...prev,
                            locked_by_system: e.target.checked,
                          }))
                        }
                      />
                      <label htmlFor='locked_by_system'>
                        {t('locked_by_system') || 'Locked by system'}{' '}
                        <span style={{ color: 'red' }}>*</span>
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
                          setForm(prev => ({
                            ...prev,
                            locked_date: e.target.value || null,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <div>
                        <label htmlFor='notes'>{t('notes')}</label>
                        <input
                          id='notes'
                          type='text'
                          className='form-input'
                          value={form.notes ?? ''}
                          onChange={e =>
                            setForm(prev => ({
                              ...prev,
                              notes: e.target.value,
                            }))
                          }
                        />
                      </div>
                      <label htmlFor='filing_status_id'>
                        {t('filing_status') || 'Filing Status'}{' '}
                        <span style={{ color: 'red' }}>*</span>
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
                          setForm(prev => ({
                            ...prev,
                            filing_status_id: getIdOrCode(
                              item as string | LookupValueDropdownItem | null,
                            ),
                          }))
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
                          setForm(prev => ({
                            ...prev,
                            payment_status_id: getIdOrCode(
                              item as string | LookupValueDropdownItem | null,
                            ),
                          }))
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

export default ModalCreateTaxPeriod;
