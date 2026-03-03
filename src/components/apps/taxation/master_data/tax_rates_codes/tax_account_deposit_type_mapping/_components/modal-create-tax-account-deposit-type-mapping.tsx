// CLEAN FILE: legacy TaxPeriod content removed.
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { DepositTypeCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';
import { useGetDropdownDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGetDropdownDepositTypeCode';
import type { TaxAccountCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useGetDropdownTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGetDropdownTaxAccountCode';
import type { TaxAccountDepositTypeMappingForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/types';
import { useCreateTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useCreateTaxAccountDepositTypeMapping';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}
const initialForm: TaxAccountDepositTypeMappingForm = {
  tax_account_code: '',
  deposit_type_code: '',
  tax_type_id: '',
  description: '',
};
const mandatory: (keyof TaxAccountDepositTypeMappingForm)[] = [
  'tax_account_code',
  'deposit_type_code',
  'tax_type_id',
  'description',
];
const filterEmpty = <T extends object>(o: T): Partial<T> => {
  const r: Partial<T> = {};
  Object.entries(o).forEach(([k, v]) => {
    if (
      v !== undefined &&
      v !== null &&
      !(typeof v === 'string' && v.trim() === '')
    )
      r[k as keyof T] = v as T[keyof T];
  });
  return r;
};

// Type guards for dropdown selected value (object or primitive)
function isTaxTypeItem(v: unknown): v is TaxTypeDropdownItem {
  return typeof v === 'object' && v !== null && 'id' in v;
}
function isTaxAccountCodeItem(v: unknown): v is TaxAccountCodeDropdownItem {
  return typeof v === 'object' && v !== null && 'code' in v;
}
function isDepositTypeCodeItem(v: unknown): v is DepositTypeCodeDropdownItem {
  return typeof v === 'object' && v !== null && 'code' in v;
}

const ModalCreateTaxAccountDepositTypeMapping = ({
  modal,
  setModal,
  refetch,
}: IModalCreateProps) => {
  const { t } = getTranslation();
  const [form, setForm] =
    useState<TaxAccountDepositTypeMappingForm>(initialForm);
  const [_empty, setEmpty] = useState<string[]>([]);
  const { mutateAsync: createItem } = useCreateTaxAccountDepositTypeMapping();
  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setEmpty([]);
    }
  }, [modal]);
  const validate = () => {
    const miss: string[] = [];
    mandatory.forEach(f => {
      const v = form[f];
      if (
        v === undefined ||
        v === null ||
        (typeof v === 'string' && v.trim() === '')
      )
        miss.push(f);
    });
    setEmpty(miss);
    return miss.length === 0;
  };
  const close = () => {
    setModal(false);
    setForm(initialForm);
    setEmpty([]);
  };
  const submit = () => {
    if (!validate()) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }
    const body = filterEmpty(form);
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
          await createItem(body as TaxAccountDepositTypeMappingForm);
          close();
          Swal.fire('Saved!', 'Saved.', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };
  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={close}>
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
                  {t('add')}{' '}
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
                <div className='grid grid-cols-1 gap-4'>
                  <div>
                    <label>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxTypeDropdownItem>
                      label=''
                      value={form.tax_type_id}
                      onChange={i =>
                        setForm(p => ({
                          ...p,
                          tax_type_id: isTaxTypeItem(i)
                            ? String(i.id)
                            : String(i ?? ''),
                        }))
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
                      onChange={i =>
                        setForm(p => ({
                          ...p,
                          tax_account_code: isTaxAccountCodeItem(i)
                            ? String(i.code)
                            : String(i ?? ''),
                        }))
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
                      onChange={i =>
                        setForm(p => ({
                          ...p,
                          deposit_type_code: isDepositTypeCodeItem(i)
                            ? String(i.code)
                            : String(i ?? ''),
                        }))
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
                      onChange={e =>
                        setForm(p => ({ ...p, description: e.target.value }))
                      }
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={close}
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
export default ModalCreateTaxAccountDepositTypeMapping;
