import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  DepositTypeCode,
  DepositTypeCodeForm,
} from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';
import { useUpdateDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useUpdateDepositTypeCode';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateDepositTypeCodeProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: DepositTypeCodeForm) => void;
  refetch: () => void;
  currentData?: DepositTypeCode;
}

const initialForm: DepositTypeCodeForm = {
  code: '',
  name: '',
  tax_type_id: '',
  description: '',
};

const mandatoryFields: (keyof DepositTypeCodeForm)[] = ['name', 'tax_type_id'];

const ModalUpdateDepositTypeCode = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateDepositTypeCodeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<DepositTypeCodeForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: updateItem } = useUpdateDepositTypeCode();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.code) {
        setForm({
          code: currentData.code,
          name: currentData.name ?? '',
          tax_type_id: currentData.tax_type_id ?? '',
          description: currentData.description ?? '',
        });
        setEmptyField([]);
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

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

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
    setEmptyField([]);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.code) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    if (!mandatoryValidation()) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    const changed: Partial<DepositTypeCodeForm> = {};
    if (form.name !== (currentData.name ?? '')) changed.name = form.name;
    if (form.tax_type_id !== (currentData.tax_type_id ?? ''))
      changed.tax_type_id = form.tax_type_id;
    if ((form.description ?? '') !== (currentData.description ?? ''))
      changed.description = form.description;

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
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await updateItem({ code: currentData.code, payload: changed });
          setModalEdit(false, undefined);
          setForm(initialForm);
          setEmptyField([]);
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
    setEmptyField([]);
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
                  {t('edit')} {t('deposit_type_code') || 'Deposit Type Code'}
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
                      <label htmlFor='code'>{t('code') || 'Code'}</label>
                      <input
                        id='code'
                        type='text'
                        className='form-input'
                        value={form.code}
                        disabled
                        readOnly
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
                        className={`form-input ${
                          emptyField.includes('name') ? 'border-danger' : ''
                        }`}
                        value={form.name}
                        onChange={e =>
                          setForm(prev => ({ ...prev, name: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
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
                    <div>
                      <label htmlFor='description'>
                        {t('description') || 'Description'}
                      </label>
                      <input
                        id='description'
                        type='text'
                        className='form-input'
                        value={form.description ?? ''}
                        onChange={e =>
                          setForm(prev => ({
                            ...prev,
                            description: e.target.value,
                          }))
                        }
                      />
                    </div>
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

export default ModalUpdateDepositTypeCode;
