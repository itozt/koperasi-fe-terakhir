import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  TaxAccountCode,
  TaxAccountCodeForm,
} from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useUpdateTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useUpdateTaxAccountCode';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxAccountCodeProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxAccountCodeForm) => void;
  refetch: () => void;
  currentData?: TaxAccountCode;
}

const initialForm: TaxAccountCodeForm = {
  code: '',
  name: '',
  tax_type_id: '',
  description: '',
};

const ModalUpdateTaxAccountCode = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxAccountCodeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxAccountCodeForm>(initialForm);

  const { mutateAsync: updateItem } = useUpdateTaxAccountCode();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.code) {
        setForm({
          code: currentData.code,
          name: currentData.name,
          tax_type_id: currentData.tax_type_id,
          description: currentData.description || '',
        });
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxAccountCodeForm>(
    value: TaxAccountCodeForm[K],
    key: K,
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.code) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Partial<TaxAccountCodeForm> = {};
    if (form.name !== currentData.name) changedFields.name = form.name;
    if (form.tax_type_id !== currentData.tax_type_id)
      changedFields.tax_type_id = form.tax_type_id;
    if ((form.description || '') !== (currentData.description || ''))
      changedFields.description = form.description;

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
            code: String(currentData.code),
            payload: changedFields,
          });
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire('Saved!', 'Updated.', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={handleCancel}>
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
                  {t('edit')} {t('tax_account_code') || 'Tax Account Code'}
                </h5>
                <button
                  onClick={handleCancel}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label htmlFor='code'>{t('code') || 'Code'}</label>
                    <input
                      id='code'
                      type='text'
                      className='form-input'
                      disabled
                      value={String(form.code)}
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
                      value={String(form.name || '')}
                      onChange={e => handleOnChange(e.target.value, 'name')}
                    />
                  </div>
                  <div>
                    <label htmlFor='tax_type_id'>
                      {t('tax_type') || 'Tax Type'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <DropdownApiSearch<TaxTypeDropdownItem>
                      label=''
                      value={String(form.tax_type_id || '')}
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
                  <div className='col-span-2'>
                    <label htmlFor='description'>
                      {t('description') || 'Description'}
                    </label>
                    <input
                      id='description'
                      type='text'
                      className='form-input'
                      value={String(form.description || '')}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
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

export default ModalUpdateTaxAccountCode;
