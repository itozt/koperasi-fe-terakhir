import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  TaxpayerBranchDropdownItem,
  TaxpayerBranchDropdownResponse,
} from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';
import { useGetDropdownTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetDropdownTaxPayerBranch';
import type { TaxSettingForm } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';
import { useCreateTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useCreateTaxSetting';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxSettingProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}
const initialForm: TaxSettingForm = {
  taxpayer_id: '',
  branch_id: '',
  code: '',
  name: '',
  value: '',
  value_type: '',
  setting_scope: '',
  notes: '',
};

const mandatoryFields: (keyof TaxSettingForm)[] = [
  'taxpayer_id',
  'code',
  'name',
  'value',
  'value_type',
  'setting_scope',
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

const ModalCreateTaxSetting = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxSettingProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxSettingForm>(initialForm);
  const [_emptyField, setEmptyField] = useState<string[]>([]);
  const { mutateAsync: createItem } = useCreateTaxSetting();
  // taxpayer dropdown fetched via hook directly in component usage; no local variable needed
  const branchQuery = useGetDropdownTaxpayerBranch(
    form.taxpayer_id ? { taxpayerId: form.taxpayer_id } : undefined,
  );
  const branchOptions: TaxpayerBranchDropdownItem[] = Array.isArray(
    (branchQuery.data as TaxpayerBranchDropdownResponse | undefined)?.data,
  )
    ? (branchQuery.data as TaxpayerBranchDropdownResponse).data
    : [];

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

  const handleOnChange = <K extends keyof TaxSettingForm>(
    value: TaxSettingForm[K],
    key: K,
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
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
          await createItem(filteredBody as TaxSettingForm);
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
                  {t('add')} {t('tax_setting') || 'Tax Setting'}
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
                        (item.tax_number || '')
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        (item.company_name || '')
                          .toLowerCase()
                          .includes(search.toLowerCase())
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='branch_id'>{t('branch') || 'Branch'}</label>
                    <DropdownApiSearch<TaxpayerBranchDropdownItem>
                      width='w-full'
                      label=''
                      value={String(form.branch_id ?? '')}
                      onChange={item =>
                        setForm(prev => ({
                          ...prev,
                          branch_id:
                            item && typeof item === 'object' && 'id' in item
                              ? String((item as TaxpayerBranchDropdownItem).id)
                              : String(item ?? ''),
                        }))
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: branchOptions,
                        isLoading: branchQuery.isLoading,
                        error: branchQuery.error,
                      })}
                      getOptions={data => (Array.isArray(data) ? data : [])}
                      getLabel={item =>
                        item.branch_code && item.branch_name
                          ? `${item.branch_code} - ${item.branch_name}`
                          : item.branch_code || item.branch_name || ''
                      }
                      getValue={item => item.id}
                      searchFilter={(item, search) =>
                        (item.branch_code || '')
                          .toLowerCase()
                          .includes(search.toLowerCase()) ||
                        (item.branch_name || '')
                          .toLowerCase()
                          .includes(search.toLowerCase())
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
                        className='form-input'
                        value={form.name}
                        onChange={e => handleOnChange(e.target.value, 'name')}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='value'>
                        {t('value') || 'Value'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='value'
                        className='form-input'
                        value={form.value}
                        onChange={e => handleOnChange(e.target.value, 'value')}
                      />
                    </div>
                    <div>
                      <label htmlFor='value_type'>
                        {t('value_type') || 'Value Type'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='value_type'
                        className='form-input'
                        value={form.value_type}
                        onChange={e =>
                          handleOnChange(e.target.value, 'value_type')
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor='setting_scope'>
                      {t('setting_scope') || 'Scope'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='setting_scope'
                      className='form-input'
                      value={form.setting_scope}
                      onChange={e =>
                        handleOnChange(e.target.value, 'setting_scope')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='notes'>{t('notes')}</label>
                    <input
                      id='notes'
                      className='form-input'
                      value={form.notes || ''}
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

export default ModalCreateTaxSetting;
