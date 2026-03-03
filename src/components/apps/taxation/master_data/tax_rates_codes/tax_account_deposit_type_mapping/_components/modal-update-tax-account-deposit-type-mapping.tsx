// CLEAN MAPPING-ONLY UPDATE MODAL
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { DepositTypeCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';
import { useGetDropdownDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGetDropdownDepositTypeCode';
import type { TaxAccountCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useGetDropdownTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGetDropdownTaxAccountCode';
import type {
  TaxAccountDepositTypeMapping,
  TaxAccountDepositTypeMappingForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/types';
import { useUpdateTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useUpdateTaxAccountDepositTypeMapping';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateProps {
  modalEdit: boolean;
  setModalEdit: (
    value: boolean,
    data?: TaxAccountDepositTypeMappingForm,
  ) => void;
  refetch: () => void;
  currentData?: TaxAccountDepositTypeMapping;
}

const initialForm: TaxAccountDepositTypeMappingForm = {
  tax_account_code: '',
  deposit_type_code: '',
  tax_type_id: '',
  description: '',
};

const normalize = (
  src: TaxAccountDepositTypeMapping | undefined,
): TaxAccountDepositTypeMappingForm =>
  src
    ? {
        tax_account_code: src.tax_account_code || '',
        deposit_type_code: src.deposit_type_code || '',
        tax_type_id: src.tax_type_id || '',
        description: src.description || '',
      }
    : { ...initialForm };

const isDiff = (a: unknown, b: unknown) => {
  if (
    (a === null || a === undefined || a === '') &&
    (b === null || b === undefined || b === '')
  )
    return false;
  return String(a ?? '') !== String(b ?? '');
};

function setChangedField<K extends keyof TaxAccountDepositTypeMappingForm>(
  o: Partial<TaxAccountDepositTypeMappingForm>,
  k: K,
  v: TaxAccountDepositTypeMappingForm[K],
) {
  o[k] = v;
}

const ModalUpdateTaxAccountDepositTypeMapping = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateProps) => {
  const { t } = getTranslation();
  const [form, setForm] =
    useState<TaxAccountDepositTypeMappingForm>(initialForm);
  const { mutateAsync: updateItem } = useUpdateTaxAccountDepositTypeMapping();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.id) setForm(normalize(currentData));
      else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const onChange = <K extends keyof TaxAccountDepositTypeMappingForm>(
    v: TaxAccountDepositTypeMappingForm[K],
    k: K,
  ) => setForm(p => ({ ...p, [k]: v }));

  const cancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const submit = () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error!', 'No data to update!', 'error');
      cancel();
      return;
    }
    const changed: Partial<TaxAccountDepositTypeMappingForm> = {};
    (Object.keys(form) as (keyof TaxAccountDepositTypeMappingForm)[]).forEach(
      k => {
        let oldVal: unknown;
        switch (k) {
          case 'tax_account_code':
            oldVal = currentData.tax_account_code;
            break;
          case 'deposit_type_code':
            oldVal = currentData.deposit_type_code;
            break;
          case 'tax_type_id':
            oldVal = currentData.tax_type_id;
            break;
          case 'description':
            oldVal = currentData.description;
            break;
          default:
            oldVal = undefined;
        }
        if (isDiff(oldVal, form[k])) setChangedField(changed, k, form[k]);
      },
    );
    if (Object.keys(changed).length === 0) {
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
    }).then(async r => {
      if (r.isConfirmed) {
        try {
          await updateItem({ id: String(currentData.id), payload: changed });
          cancel();
          Swal.fire('Saved!', 'Updated.', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const close = () => cancel();

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={close}>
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
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-lg overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('edit')}{' '}
                  {t('tax_account_deposit_type_mapping') || 'Mapping'}
                </h5>
                <button
                  onClick={close}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='grid grid-cols-1 gap-5'>
                  <div>
                    <label>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxTypeDropdownItem>
                      label=''
                      value={form.tax_type_id}
                      onChange={item =>
                        onChange(
                          item && typeof item === 'object'
                            ? String((item as TaxTypeDropdownItem).id)
                            : String(item ?? ''),
                          'tax_type_id',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxType}
                      getOptions={d =>
                        d && typeof d === 'object' && 'data' in d
                          ? (d as { data: TaxTypeDropdownItem[] }).data
                          : []
                      }
                      className='!max-w-full'
                      getLabel={it =>
                        it.code && it.name
                          ? `${it.code} - ${it.name}`
                          : it.code || it.name || ''
                      }
                      getValue={it => it.id}
                      searchFilter={(it, s) =>
                        (it.code
                          ? it.code.toLowerCase().includes(s.toLowerCase())
                          : false) ||
                        (it.name
                          ? it.name.toLowerCase().includes(s.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label>
                      {t('tax_account_code') || 'Tax Account Code'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxAccountCodeDropdownItem>
                      label=''
                      value={form.tax_account_code}
                      onChange={item =>
                        onChange(
                          item && typeof item === 'object'
                            ? String((item as TaxAccountCodeDropdownItem).code)
                            : String(item ?? ''),
                          'tax_account_code',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxAccountCode}
                      getOptions={d =>
                        d && typeof d === 'object' && 'data' in d
                          ? (d as { data: TaxAccountCodeDropdownItem[] }).data
                          : []
                      }
                      className='!max-w-full'
                      getLabel={it =>
                        it.code && it.name
                          ? `${it.code} - ${it.name}`
                          : it.code || it.name || ''
                      }
                      getValue={it => it.code}
                      searchFilter={(it, s) =>
                        (it.code
                          ? it.code.toLowerCase().includes(s.toLowerCase())
                          : false) ||
                        (it.name
                          ? it.name.toLowerCase().includes(s.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label>
                      {t('deposit_type_code') || 'Deposit Type Code'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<DepositTypeCodeDropdownItem>
                      label=''
                      value={form.deposit_type_code}
                      onChange={item =>
                        onChange(
                          item && typeof item === 'object'
                            ? String((item as DepositTypeCodeDropdownItem).code)
                            : String(item ?? ''),
                          'deposit_type_code',
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownDepositTypeCode}
                      getOptions={d =>
                        d && typeof d === 'object' && 'data' in d
                          ? (d as { data: DepositTypeCodeDropdownItem[] }).data
                          : []
                      }
                      className='!max-w-full'
                      getLabel={it =>
                        it.code && it.name
                          ? `${it.code} - ${it.name}`
                          : it.code || it.name || ''
                      }
                      getValue={it => it.code}
                      searchFilter={(it, s) =>
                        (it.code
                          ? it.code.toLowerCase().includes(s.toLowerCase())
                          : false) ||
                        (it.name
                          ? it.name.toLowerCase().includes(s.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label>
                      {t('description') || 'Description'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      type='text'
                      className='form-input'
                      value={form.description}
                      onChange={e => onChange(e.target.value, 'description')}
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={cancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={submit}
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

export default ModalUpdateTaxAccountDepositTypeMapping;
