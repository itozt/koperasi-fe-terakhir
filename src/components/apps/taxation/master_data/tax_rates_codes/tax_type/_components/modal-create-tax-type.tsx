import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxTypeForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useCreateTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useCreateTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxTypeProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxTypeForm = {
  code: '',
  name: '',
  description: '',
  return_type_id: '',
  reporting_period: '',
  filing_deadline_days: 0,
  payment_deadline_days: 0,
  is_withholding: false,
  withholding_slip_format: '',
  is_final: false,
};

const mandatoryFields: (keyof TaxTypeForm)[] = [
  'code',
  'name',
  'return_type_id',
  'reporting_period',
  'filing_deadline_days',
  'payment_deadline_days',
  'is_withholding',
  'is_final',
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
  item: string | LookupValueDropdownItem | null | undefined,
): string {
  if (item && typeof item === 'object') {
    if ('id' in item && item.id) return item.id as string;
    if ('code' in item && item.code) return item.code as string;
  }
  if (typeof item === 'string') return item;
  return '';
}

const ModalCreateTaxType = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxTypeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxTypeForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createTaxType } = useCreateTaxType();

  const { data: returnTypeData, isLoading: isReturnTypeLoading } =
    useGetDropdownLookupValue('return_type');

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

  const handleOnChange = <K extends keyof TaxTypeForm>(
    value: TaxTypeForm[K],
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
          await createTaxType(filteredBody as TaxTypeForm);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire('Saved!', 'Your tax type has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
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
                  {t('add')} {t('tax_type')}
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
                      {t('code')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='code'
                      name='code'
                      type='text'
                      className='form-input'
                      placeholder={t('code')}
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
                      {t('name')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      className='form-input'
                      placeholder={t('name')}
                      value={form.name}
                      onChange={e => handleOnChange(e.target.value, 'name')}
                      style={{
                        borderColor: emptyField.includes('name') ? 'red' : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='description'>{t('description')}</label>
                    <input
                      id='description'
                      name='description'
                      type='text'
                      className='form-input'
                      placeholder={t('description')}
                      value={form.description ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='return_type_id'>
                      {t('return_type_id')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      label=''
                      value={form.return_type_id}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'return_type_id')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: returnTypeData,
                        isLoading: isReturnTypeLoading,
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
                    {emptyField.includes('return_type_id') && (
                      <div className='text-red-500 text-xs mt-1'>
                        {t('field_required')}
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor='reporting_period'>
                      {t('reporting_period')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='reporting_period'
                      name='reporting_period'
                      type='text'
                      className='form-input'
                      placeholder={t('reporting_period')}
                      value={form.reporting_period ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'reporting_period')
                      }
                      style={{
                        borderColor: emptyField.includes('reporting_period')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='filing_deadline_days'>
                      {t('filing_deadline_days')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='filing_deadline_days'
                      name='filing_deadline_days'
                      type='number'
                      className='form-input'
                      placeholder={t('filing_deadline_days')}
                      value={form.filing_deadline_days ?? ''}
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'filing_deadline_days',
                        )
                      }
                      style={{
                        borderColor: emptyField.includes('filing_deadline_days')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='payment_deadline_days'>
                      {t('payment_deadline_days')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='payment_deadline_days'
                      name='payment_deadline_days'
                      type='number'
                      className='form-input'
                      placeholder={t('payment_deadline_days')}
                      value={form.payment_deadline_days ?? ''}
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'payment_deadline_days',
                        )
                      }
                      style={{
                        borderColor: emptyField.includes(
                          'payment_deadline_days',
                        )
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='is_withholding'>
                      {t('is_withholding')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <select
                      id='is_withholding'
                      name='is_withholding'
                      className='form-input'
                      value={form.is_withholding ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(
                          e.target.value === 'true',
                          'is_withholding',
                        )
                      }
                      style={{
                        borderColor: emptyField.includes('is_withholding')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    >
                      <option value='false'>{t('no')}</option>
                      <option value='true'>{t('yes')}</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor='withholding_slip_format'>
                      {t('withholding_slip_format')}
                    </label>
                    <input
                      id='withholding_slip_format'
                      name='withholding_slip_format'
                      type='text'
                      className='form-input'
                      placeholder={t('withholding_slip_format')}
                      value={form.withholding_slip_format ?? ''}
                      onChange={e =>
                        handleOnChange(
                          e.target.value,
                          'withholding_slip_format',
                        )
                      }
                      style={{ minWidth: 180 }}
                    />
                  </div>
                  <div>
                    <label htmlFor='is_final'>
                      {t('is_final')} <span style={{ color: 'red' }}>*</span>
                    </label>
                    <select
                      id='is_final'
                      name='is_final'
                      className='form-input'
                      value={form.is_final ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(e.target.value === 'true', 'is_final')
                      }
                      style={{
                        borderColor: emptyField.includes('is_final')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    >
                      <option value='false'>{t('no')}</option>
                      <option value='true'>{t('yes')}</option>
                    </select>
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

export default ModalCreateTaxType;
