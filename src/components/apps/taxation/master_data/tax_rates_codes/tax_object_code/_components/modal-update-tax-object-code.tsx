import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxObjectCode,
  TaxObjectCodeForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/types';
import { useUpdateTaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/useUpdateTaxObjectCode';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxObjectCodeProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxObjectCodeForm) => void;
  refetch: () => void;
  currentData?: TaxObjectCode;
}

const initialForm: TaxObjectCodeForm = {
  tax_type_id: '',
  code: '',
  description: '',
  default_rate: 0,
  is_final: false,
  requires_facility: false,
  effective_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  tax_authority_reference: '',
};

function setChangedField<K extends keyof TaxObjectCodeForm>(
  obj: Partial<TaxObjectCodeForm>,
  key: K,
  value: TaxObjectCodeForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxObjectCode | undefined): TaxObjectCodeForm {
  if (!source) return { ...initialForm };
  return {
    tax_type_id: source.tax_type_id || '',
    code: source.code,
    description: source.description,
    default_rate: source.default_rate,
    is_final: !!source.is_final,
    requires_facility: !!source.requires_facility,
    effective_date: source.effective_date,
    end_date: source.end_date ?? null,
    tax_authority_reference: source.tax_authority_reference || '',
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

const ModalUpdateTaxObjectCode = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxObjectCodeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxObjectCodeForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxObjectCode();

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

  const handleOnChange = <K extends keyof TaxObjectCodeForm>(
    value: TaxObjectCodeForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxObjectCodeForm) => ({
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

    const changedFields: Partial<TaxObjectCodeForm> = {};
    (Object.keys(form) as (keyof TaxObjectCodeForm)[]).forEach(key => {
      let oldVal: unknown;
      switch (key) {
        case 'tax_type_id':
          oldVal = currentData.tax_type_id;
          break;
        case 'code':
          oldVal = currentData.code;
          break;
        case 'description':
          oldVal = currentData.description;
          break;
        case 'default_rate':
          oldVal = currentData.default_rate;
          break;
        case 'is_final':
          oldVal = currentData.is_final;
          break;
        case 'requires_facility':
          oldVal = currentData.requires_facility;
          break;
        case 'effective_date':
          oldVal = currentData.effective_date;
          break;
        case 'end_date':
          oldVal = currentData.end_date;
          break;
        case 'tax_authority_reference':
          oldVal = currentData.tax_authority_reference;
          break;
        default:
          oldVal = undefined;
      }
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
                  {t('edit')} {t('tax_object_code') || 'Tax Object Code'}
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
                      <label htmlFor='default_rate'>
                        {t('default_rate') || 'Default Rate'}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='default_rate'
                        type='number'
                        className='form-input'
                        value={form.default_rate}
                        onChange={e =>
                          handleOnChange(Number(e.target.value), 'default_rate')
                        }
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor='description'>
                      {t('description') || 'Description'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='description'
                      type='text'
                      className='form-input'
                      value={form.description}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='effective_date'>
                        {t('effective_date')}{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='effective_date'
                        type='date'
                        className='form-input'
                        value={form.effective_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'effective_date')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='end_date'>{t('end_date')}</label>
                      <input
                        id='end_date'
                        type='date'
                        className='form-input'
                        value={form.end_date ?? ''}
                        onChange={e =>
                          handleOnChange(e.target.value || null, 'end_date')
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div className='flex items-center gap-2'>
                      <input
                        id='is_final'
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.is_final}
                        onChange={e =>
                          handleOnChange(e.target.checked, 'is_final')
                        }
                      />
                      <label htmlFor='is_final'>
                        {t('is_final') || 'Final'}
                      </label>
                    </div>
                    <div className='flex items-center gap-2'>
                      <input
                        id='requires_facility'
                        type='checkbox'
                        className='form-checkbox'
                        checked={form.requires_facility}
                        onChange={e =>
                          handleOnChange(e.target.checked, 'requires_facility')
                        }
                      />
                      <label htmlFor='requires_facility'>
                        {t('requires_facility') || 'Requires Facility'}
                      </label>
                    </div>
                  </div>
                  <div>
                    <label htmlFor='tax_authority_reference'>
                      {t('tax_authority_reference') ||
                        'Tax Authority Reference'}
                    </label>
                    <input
                      id='tax_authority_reference'
                      type='text'
                      className='form-input'
                      value={form.tax_authority_reference ?? ''}
                      onChange={e =>
                        handleOnChange(
                          e.target.value,
                          'tax_authority_reference',
                        )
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

export default ModalUpdateTaxObjectCode;
