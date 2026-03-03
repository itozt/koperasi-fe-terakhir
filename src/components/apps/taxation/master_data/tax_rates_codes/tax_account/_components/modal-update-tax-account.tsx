import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxAccount,
  TaxAccountForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_account/types';
import { useUpdateTaxAccount } from '@/hooks/taxation/master_data/tax_rates_code/tax_account/useUpdateTaxAccount';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxAccountProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxAccountForm) => void;
  refetch: () => void;
  currentData?: TaxAccount;
}

const initialForm: TaxAccountForm = {
  taxpayer_id: '',
  tax_type_id: '',
  code: '',
  name: '',
  gl_account_code: '',
  debit_credit_id: '',
  notes: '',
};

function setChangedField<K extends keyof TaxAccountForm>(
  obj: Partial<TaxAccountForm>,
  key: K,
  value: TaxAccountForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxAccount | undefined): TaxAccountForm {
  if (!source) return { ...initialForm };
  return {
    taxpayer_id: source.taxpayer_id || '',
    tax_type_id: source.tax_type_id || '',
    code: source.code || '',
    name: source.name || '',
    gl_account_code: source.gl_account_code || '',
    debit_credit_id: source.debit_credit_id || '',
    notes: source.notes || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown): boolean {
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  ) {
    return false;
  }
  return String(oldVal ?? '') !== String(newVal ?? '');
}

const ModalUpdateTaxAccount = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxAccountProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxAccountForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxAccount();
  const { data: debitCreditData, isLoading: isDebitCreditLoading } =
    useGetDropdownLookupValue('DEBIT_CREDIT');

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

  const handleOnChange = <K extends keyof TaxAccountForm>(
    value: TaxAccountForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxAccountForm) => ({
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

    const changedFields: Partial<TaxAccountForm> = {};
    (Object.keys(form) as (keyof TaxAccountForm)[]).forEach(key => {
      const oldVal = (currentData as unknown as Record<string, unknown>)[
        key as string
      ];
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
                  {t('edit')} {t('tax_account') || 'Tax Account'}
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
                      <label htmlFor='name'>
                        {t('name') || 'Name'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='name'
                        type='text'
                        className='form-input'
                        value={form.name}
                        onChange={e => handleOnChange(e.target.value, 'name')}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='gl_account_code'>
                        {t('gl_account_code') || 'GL Account Code'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='gl_account_code'
                        type='text'
                        className='form-input'
                        value={form.gl_account_code}
                        onChange={e =>
                          handleOnChange(e.target.value, 'gl_account_code')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='debit_credit_id'>
                        {t('debit_credit') || 'Debit/Credit'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <DropdownApiSearch<LookupValueDropdownItem>
                        width='w-full'
                        label=''
                        value={String(form.debit_credit_id ?? '')}
                        allowCustomInput={false}
                        onChange={item =>
                          handleOnChange(
                            item && typeof item === 'object' && 'id' in item
                              ? String(item.id)
                              : String(item ?? ''),
                            'debit_credit_id',
                          )
                        }
                        placeholder={t('choose_option')}
                        useApiHook={() => ({
                          data: debitCreditData,
                          isLoading: isDebitCreditLoading,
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

export default ModalUpdateTaxAccount;
