import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  SignatoryInput,
  SignatoryRow,
} from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import type { GlobalSignatoryDropdownRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import { useGetDropdownGlobalSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGetDropdownGlobalSignatory';
import { useUpdateSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useUpdateSignatory';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateSignatoryProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: SignatoryInput) => void;
  refetch: () => void;
  currentData?: SignatoryRow;
}

const initialForm: SignatoryInput = {
  taxpayer_id: '',
  global_signatory_id: '',
  tax_id: '',
};

function setChangedField<K extends keyof SignatoryInput>(
  obj: Partial<SignatoryInput>,
  key: K,
  value: SignatoryInput[K],
) {
  obj[key] = value;
}

function normalizeForm(source: SignatoryRow | undefined): SignatoryInput {
  if (!source) return { ...initialForm };
  return {
    taxpayer_id: source.taxpayer_id || '',
    global_signatory_id: source.global_signatory_id || '',
    tax_id: source.tax_id || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown): boolean {
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  ) {
    return false;
  }
  return String(oldVal ?? '') !== String(newVal ?? '');
}

const ModalUpdateSignatory = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateSignatoryProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<SignatoryInput>(initialForm);

  const { mutateAsync: updateSignatory } = useUpdateSignatory();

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

  const handleOnChange = <K extends keyof SignatoryInput>(
    value: SignatoryInput[K],
    key: K,
  ) => {
    setForm((prevForm: SignatoryInput) => ({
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

    const changedFields: Partial<SignatoryInput> = {};
    (Object.keys(form) as (keyof SignatoryInput)[]).forEach(key => {
      if (isDifferent(currentData[key], form[key])) {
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
          await updateSignatory({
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
                  {t('edit')} {t('signatory')}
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
                    <label htmlFor='taxpayer_id'>{t('taxpayer')}</label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      label={undefined}
                      value={form.taxpayer_id}
                      onChange={selected => {
                        if (selected && typeof selected !== 'string') {
                          handleOnChange(selected.id, 'taxpayer_id');
                        } else if (typeof selected === 'string') {
                          handleOnChange(selected, 'taxpayer_id');
                        }
                      }}
                      placeholder={t('taxpayer')}
                      width='w-full'
                      useApiHook={useGetDropdownTaxpayer}
                      getOptions={res =>
                        Array.isArray(res) ? (res as TaxpayerDropdown[]) : []
                      }
                      getLabel={item =>
                        `${item.company_name} - ${item.tax_number}`
                      }
                      getValue={item => item.id}
                      allowCustomInput={true}
                    />
                  </div>
                  <div>
                    <label htmlFor='global_signatory_id'>
                      {t('signatory')}
                    </label>
                    <DropdownApiSearch<GlobalSignatoryDropdownRow>
                      label={undefined}
                      value={form.global_signatory_id}
                      onChange={selected => {
                        if (selected && typeof selected !== 'string') {
                          handleOnChange(
                            String(selected.pkid),
                            'global_signatory_id',
                          );
                        } else if (typeof selected === 'string') {
                          handleOnChange(selected, 'global_signatory_id');
                        }
                      }}
                      placeholder={t('signatory')}
                      width='w-full'
                      useApiHook={useGetDropdownGlobalSignatory}
                      getOptions={res =>
                        Array.isArray(res)
                          ? (res as GlobalSignatoryDropdownRow[])
                          : []
                      }
                      getLabel={item =>
                        `${item.name}${
                          item.position ? ' - ' + item.position : ''
                        }`
                      }
                      getValue={item => String(item.pkid)}
                      allowCustomInput={true}
                    />
                  </div>
                  <div>
                    <label htmlFor='tax_id'>{t('tax')}</label>
                    <input
                      id='tax_id'
                      name='tax_id'
                      type='text'
                      className='form-input'
                      placeholder={t('tax')}
                      value={form.tax_id}
                      onChange={e => handleOnChange(e.target.value, 'tax_id')}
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

export default ModalUpdateSignatory;
