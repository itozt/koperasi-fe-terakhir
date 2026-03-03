/* eslint-disable simple-import-sort/imports */
import React, { Fragment, useEffect, useState } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import Swal from 'sweetalert2';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';
import { X as IconX } from 'lucide-react';
import { getTranslation } from '@/lib/lang/i18n';

import type { TaxGroupStructureForm } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/types';
import { useCreateTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useCreateTaxGroupStructure';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';

interface IModalCreateTaxGroupStructureProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxGroupStructureForm = {
  parent_taxpayer_id: '',
  child_taxpayer_id: '',
  group_relation_type: '',
  effective_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  notes: '',
};

const mandatoryFields: (keyof TaxGroupStructureForm)[] = [
  'parent_taxpayer_id',
  'child_taxpayer_id',
  'group_relation_type',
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

function getId(item: string | TaxpayerDropdown | null | undefined): string {
  if (item && typeof item === 'object') {
    if ('id' in item && item.id) return item.id as string;
  }
  if (typeof item === 'string') return item;
  return '';
}

const ModalCreateTaxGroupStructure = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxGroupStructureProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxGroupStructureForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);
  const { mutateAsync: createItem } = useCreateTaxGroupStructure();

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
    if (
      form.parent_taxpayer_id &&
      form.child_taxpayer_id &&
      form.parent_taxpayer_id === form.child_taxpayer_id
    ) {
      requiredField.push('child_taxpayer_id');
    }
    setEmptyField(requiredField);
    return requiredField.length === 0;
  };

  const handleOnChange = <K extends keyof TaxGroupStructureForm>(
    value: TaxGroupStructureForm[K],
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
          await createItem(filteredBody as TaxGroupStructureForm);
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
                  {t('add')} {t('tax_group_structure') || 'Tax Group Structure'}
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
                    <label htmlFor='parent_taxpayer_id'>
                      {t('parent_taxpayer')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      label=''
                      value={form.parent_taxpayer_id}
                      onChange={item =>
                        handleOnChange(getId(item), 'parent_taxpayer_id')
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
                    {emptyField.includes('parent_taxpayer_id') && (
                      <div className='text-red-500 text-xs mt-1'>
                        {t('field_required')}
                      </div>
                    )}
                  </div>
                  <div>
                    <label htmlFor='child_taxpayer_id'>
                      {t('child_taxpayer')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      label=''
                      value={form.child_taxpayer_id}
                      onChange={item =>
                        handleOnChange(getId(item), 'child_taxpayer_id')
                      }
                      className='!max-w-full'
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
                    {emptyField.includes('child_taxpayer_id') && (
                      <div className='text-red-500 text-xs mt-1'>
                        {t('field_required')}
                      </div>
                    )}
                    {form.parent_taxpayer_id &&
                      form.child_taxpayer_id &&
                      form.parent_taxpayer_id === form.child_taxpayer_id && (
                        <div className='text-red-500 text-xs mt-1'>
                          {t('parent_and_child_must_be_different') ||
                            'Parent and child must be different'}
                        </div>
                      )}
                  </div>
                  <div>
                    <label htmlFor='group_relation_type'>
                      {t('group_relation_type')}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='group_relation_type'
                      name='group_relation_type'
                      type='text'
                      className='form-input'
                      placeholder={t('group_relation_type')}
                      value={form.group_relation_type}
                      onChange={e =>
                        handleOnChange(e.target.value, 'group_relation_type')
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
                      type='date'
                      className='form-input'
                      placeholder={t('effective_date')}
                      value={form.effective_date}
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
                      type='date'
                      className='form-input'
                      placeholder={t('end_date')}
                      value={form.end_date ?? ''}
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

export default ModalCreateTaxGroupStructure;
