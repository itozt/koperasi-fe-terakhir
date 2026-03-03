import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  PersonalTaxAllowance,
  PersonalTaxAllowanceForm,
} from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/types';
import { useUpdatePersonalTaxAllowance } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/useUpdatePersonalTaxAllowance';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdatePersonalTaxAllowanceProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: PersonalTaxAllowanceForm) => void;
  refetch: () => void;
  currentData?: PersonalTaxAllowance;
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

const _mandatoryFields: (keyof PersonalTaxAllowanceForm)[] = [
  'code',
  'marital_status_id',
  'dependents_count',
  'annual_amount',
  'monthly_amount',
  'effective_date',
];

function setChangedField<K extends keyof PersonalTaxAllowanceForm>(
  obj: Partial<PersonalTaxAllowanceForm>,
  key: K,
  value: PersonalTaxAllowanceForm[K],
) {
  obj[key] = value;
}

function normalizeForm(
  source: PersonalTaxAllowance | undefined,
): PersonalTaxAllowanceForm {
  if (!source) return { ...initialForm };
  return {
    code: source.code || '',
    marital_status_id: source.marital_status_id || '',
    dependents_count: source.dependents_count ?? 0,
    annual_amount: source.annual_amount ?? 0,
    monthly_amount: source.monthly_amount ?? 0,
    effective_date: source.effective_date || '',
    end_date: source.end_date || '',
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
  item: string | LookupValueDropdownItem | null | undefined,
): string {
  if (item && typeof item === 'object') {
    if ('id' in item && item.id) return item.id as string;
    if ('code' in item && item.code) return item.code as string;
  }
  if (typeof item === 'string') return item;
  return '';
}

const ModalUpdatePersonalTaxAllowance = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdatePersonalTaxAllowanceProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<PersonalTaxAllowanceForm>(initialForm);

  const { mutateAsync: updatePTKP } = useUpdatePersonalTaxAllowance();

  const { data: maritalStatusData, isLoading: isMaritalStatusLoading } =
    useGetDropdownLookupValue('marital_status');

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.code) {
        setForm(normalizeForm(currentData));
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof PersonalTaxAllowanceForm>(
    value: PersonalTaxAllowanceForm[K],
    key: K,
  ) => {
    setForm((prevForm: PersonalTaxAllowanceForm) => ({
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

    const changedFields: Partial<PersonalTaxAllowanceForm> = {};
    (Object.keys(form) as (keyof PersonalTaxAllowanceForm)[]).forEach(key => {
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
          await updatePTKP({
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
                  {t('edit')} {t('personal_tax_allowance')}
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
                        minWidth: 180,
                      }}
                      disabled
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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
                      style={{ minWidth: 180 }}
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

export default ModalUpdatePersonalTaxAllowance;
