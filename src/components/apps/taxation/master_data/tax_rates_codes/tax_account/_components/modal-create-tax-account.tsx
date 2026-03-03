import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxAccountForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_account/types';
import { useCreateTaxAccount } from '@/hooks/taxation/master_data/tax_rates_code/tax_account/useCreateTaxAccount';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxAccountProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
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

const mandatoryFields: (keyof TaxAccountForm)[] = [
  'taxpayer_id',
  'tax_type_id',
  'code',
  'name',
  'gl_account_code',
  'debit_credit_id',
];

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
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

const ModalCreateTaxAccount = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxAccountProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxAccountForm>(initialForm);
  const [_emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createItem } = useCreateTaxAccount();
  const { data: debitCreditData, isLoading: isDebitCreditLoading } =
    useGetDropdownLookupValue('DEBIT_CREDIT');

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

  // no-op helper removed; inline setForm used in inputs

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
          await createItem(filteredBody as TaxAccountForm);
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
                  {t('add')} {t('tax_account') || 'Tax Account'}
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
                        onChange={e =>
                          setForm(prev => ({ ...prev, name: e.target.value }))
                        }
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
                          setForm(prev => ({
                            ...prev,
                            gl_account_code: e.target.value,
                          }))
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
                        onChange={item =>
                          setForm(prev => ({
                            ...prev,
                            debit_credit_id:
                              item && typeof item === 'object' && 'id' in item
                                ? String((item as LookupValueDropdownItem).id)
                                : String(item ?? ''),
                          }))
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
                      onChange={e =>
                        setForm(prev => ({ ...prev, notes: e.target.value }))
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

export default ModalCreateTaxAccount;
