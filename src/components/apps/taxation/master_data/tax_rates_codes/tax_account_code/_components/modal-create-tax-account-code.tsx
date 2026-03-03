import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxAccountCodeForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useCreateTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useCreateTaxAccountCode';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxAccountCodeProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: TaxAccountCodeForm = {
  code: '',
  name: '',
  tax_type_id: '',
  description: '',
};

const mandatoryFields: (keyof TaxAccountCodeForm)[] = [
  'code',
  'name',
  'tax_type_id',
];

const ModalCreateTaxAccountCode = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxAccountCodeProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxAccountCodeForm>(initialForm);
  const [_emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createItem } = useCreateTaxAccountCode();

  const mandatoryValidation = () => {
    const required: string[] = [];
    mandatoryFields.forEach(field => {
      const value = form[field];
      if (
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '')
      ) {
        required.push(field);
      }
    });
    setEmptyField(required);
    return required.length === 0;
  };

  const handleChange = <K extends keyof TaxAccountCodeForm>(
    key: K,
    value: TaxAccountCodeForm[K],
  ) => setForm(prev => ({ ...prev, [key]: value }));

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

    const filteredBody = Object.fromEntries(
      Object.entries(form).filter(([, v]) =>
        typeof v === 'string' ? v.trim() !== '' : v !== undefined && v !== null,
      ),
    ) as TaxAccountCodeForm;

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
          await createItem(filteredBody);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire('Saved!', 'Saved.', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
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
                  {t('add')} {t('tax_account_code') || 'Tax Account Code'}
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
                    <label htmlFor='code'>
                      {t('code') || 'Code'}{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='code'
                      className='form-input'
                      type='text'
                      value={String(form.code || '')}
                      onChange={e => handleChange('code', e.target.value)}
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
                      type='text'
                      value={String(form.name || '')}
                      onChange={e => handleChange('name', e.target.value)}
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
                      value={String(form.tax_type_id || '')}
                      onChange={item =>
                        handleChange(
                          'tax_type_id',
                          item && typeof item === 'object' && 'id' in item
                            ? String((item as TaxTypeDropdownItem).id)
                            : String(item ?? ''),
                        )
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
                  <div className='col-span-2'>
                    <label htmlFor='description'>
                      {t('description') || 'Description'}
                    </label>
                    <input
                      id='description'
                      className='form-input'
                      type='text'
                      value={String(form.description || '')}
                      onChange={e =>
                        handleChange('description', e.target.value)
                      }
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end gap-2'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                    type='button'
                    onClick={handleSubmit}
                  >
                    {t('save')}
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

export default ModalCreateTaxAccountCode;
