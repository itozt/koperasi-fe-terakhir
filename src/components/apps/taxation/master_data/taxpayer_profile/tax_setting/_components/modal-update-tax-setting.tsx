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
import type {
  TaxSetting,
  TaxSettingForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';
import { useUpdateTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useUpdateTaxSetting';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxSettingProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxSettingForm) => void;
  refetch: () => void;
  currentData?: TaxSetting;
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

function setChangedField<K extends keyof TaxSettingForm>(
  obj: Partial<TaxSettingForm>,
  key: K,
  value: TaxSettingForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxSetting | undefined): TaxSettingForm {
  if (!source) return { ...initialForm };
  return {
    taxpayer_id: source.taxpayer_id || '',
    branch_id: source.branch_id || '',
    code: source.code,
    name: source.name,
    value: source.value,
    value_type: source.value_type,
    setting_scope: source.setting_scope,
    notes: source.notes || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown): boolean {
  if (typeof oldVal === 'boolean' || typeof newVal === 'boolean')
    return oldVal !== newVal;
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  )
    return false;
  return String(oldVal ?? '') !== String(newVal ?? '');
}

const ModalUpdateTaxSetting = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxSettingProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxSettingForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxSetting();
  const taxpayerQuery = useGetDropdownTaxpayer();
  const branchQuery = useGetDropdownTaxpayerBranch(
    form.taxpayer_id ? { taxpayerId: form.taxpayer_id } : undefined,
  );
  const branchOptions: TaxpayerBranchDropdownItem[] = Array.isArray(
    (branchQuery.data as TaxpayerBranchDropdownResponse | undefined)?.data,
  )
    ? (branchQuery.data as TaxpayerBranchDropdownResponse).data
    : [];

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

  const handleOnChange = <K extends keyof TaxSettingForm>(
    value: TaxSettingForm[K],
    key: K,
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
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

    const changedFields: Partial<TaxSettingForm> = {};
    (Object.keys(form) as (keyof TaxSettingForm)[]).forEach(key => {
      let oldVal: unknown;
      switch (key) {
        case 'taxpayer_id':
          oldVal = currentData.taxpayer_id;
          break;
        case 'branch_id':
          oldVal = currentData.branch_id;
          break;
        case 'code':
          oldVal = currentData.code;
          break;
        case 'name':
          oldVal = currentData.name;
          break;
        case 'value':
          oldVal = currentData.value;
          break;
        case 'value_type':
          oldVal = currentData.value_type;
          break;
        case 'setting_scope':
          oldVal = currentData.setting_scope;
          break;
        case 'notes':
          oldVal = currentData.notes;
          break;
        default:
          oldVal = undefined;
      }
      if (isDifferent(oldVal, form[key]))
        setChangedField(changedFields, key, form[key]);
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
                  {t('edit')} {t('tax_setting') || 'Tax Setting'}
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
                            : String(item || ''),
                          'taxpayer_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => taxpayerQuery}
                      getOptions={data => (Array.isArray(data) ? data : [])}
                      className='!max-w-full'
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
                      label=''
                      value={form.branch_id || ''}
                      onChange={item =>
                        handleOnChange(
                          item && typeof item === 'object' && 'id' in item
                            ? String(item.id)
                            : String(item || ''),
                          'branch_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: branchOptions,
                        isLoading: branchQuery.isLoading,
                        error: branchQuery.error,
                      })}
                      getOptions={data =>
                        Array.isArray(data)
                          ? (data as TaxpayerBranchDropdownItem[])
                          : []
                      }
                      className='!max-w-full'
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

export default ModalUpdateTaxSetting;
