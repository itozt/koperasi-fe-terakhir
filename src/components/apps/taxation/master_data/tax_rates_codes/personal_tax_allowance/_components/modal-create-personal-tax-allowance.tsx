import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { PersonalTaxAllowanceForm } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/types';
import { useCreatePersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useCreatePersonalTaxAllowance';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreatePersonalTaxAllowanceProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: PersonalTaxAllowanceForm = {
  code: '',
  marital_status_id: '',
  dependents_count: 0,
  annual_amount: 0,
  monthly_amount: 0,
  effective_date: '',
  end_date: '',
  notes: '',
};

const mandatoryFields: (keyof PersonalTaxAllowanceForm)[] = [
  'code',
  'marital_status_id',
  'dependents_count',
  'annual_amount',
  'monthly_amount',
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

const ModalCreatePersonalTaxAllowance = ({
  modal,
  setModal,
  refetch,
}: IModalCreatePersonalTaxAllowanceProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<PersonalTaxAllowanceForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createPTKP } = useCreatePersonalTaxAllowance();

  const { data: maritalStatusData, isLoading: isMaritalStatusLoading } =
    useGetDropdownLookupValue('marital_status');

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

  const handleOnChange = <K extends keyof PersonalTaxAllowanceForm>(
    value: PersonalTaxAllowanceForm[K],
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
          await createPTKP(filteredBody as PersonalTaxAllowanceForm);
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
                  {t('add')} {t('personal_tax_allowance')}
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
                    <label htmlFor='annual_amount'>
                      {t('annual_amount')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='annual_amount'
                      name='annual_amount'
                      type='number'
                      className='form-input'
                      placeholder={t('annual_amount')}
                      value={form.annual_amount ?? ''}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'annual_amount')
                      }
                      style={{
                        borderColor: emptyField.includes('annual_amount')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='monthly_amount'>
                      {t('monthly_amount')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='monthly_amount'
                      name='monthly_amount'
                      type='number'
                      className='form-input'
                      placeholder={t('monthly_amount')}
                      value={form.monthly_amount ?? ''}
                      onChange={e =>
                        handleOnChange(Number(e.target.value), 'monthly_amount')
                      }
                      style={{
                        borderColor: emptyField.includes('monthly_amount')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='effective_date'>
                      {t('effective_date')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='effective_date'
                      name='effective_date'
                      type='text'
                      className='form-input'
                      placeholder={t('effective_date')}
                      value={String(form.effective_date ?? '')}
                      onChange={e =>
                        handleOnChange(e.target.value, 'effective_date')
                      }
                      style={{
                        borderColor: emptyField.includes('effective_date')
                          ? 'red'
                          : '',
                        minWidth: 180,
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='end_date'>{t('end_date')}</label>
                    <input
                      id='end_date'
                      name='end_date'
                      type='text'
                      className='form-input'
                      placeholder={t('end_date')}
                      value={String(form.end_date ?? '')}
                      onChange={e => handleOnChange(e.target.value, 'end_date')}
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

export default ModalCreatePersonalTaxAllowance;
