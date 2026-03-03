import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { useCreateFiscalType } from '@/hooks/fixed_asset/fiscal_type/useCreateFiscalType';
import { useGetFiscalTypeByPkid } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeByPkid';
import { useUpdateFiscalType } from '@/hooks/fixed_asset/fiscal_type/useUpdateFiscalType';

import { IRootState } from '@/store';

import {
  FiscalTypeApiPayload,
  fiscalTypeInitialState,
  FiscalTypeProperty,
} from '@/helpers/utils/fixed_asset/fiscal_type';

interface IModalFiscalTypeProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}
const typeOptions = [
  { value: 'Garis Lurus', label: 'Garis Lurus' },
  { value: 'Saldo Menurun', label: 'Saldo Menurun' },
];
const ModalFiscalType = ({
  modal,
  modalEdit,
  setModal,
  refetch,
  setModalEdit,
}: IModalFiscalTypeProps) => {
  const { mutateAsync: createFiscalType } = useCreateFiscalType();
  const { mutateAsync: updateFiscalType } = useUpdateFiscalType();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [createForm, setCreateForm] = useState(fiscalTypeInitialState);
  const [updateForm, setUpdateForm] = useState(fiscalTypeInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const {
    data: fiscalTypeDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetFiscalTypeByPkid(pkid, enabled);

  const { t } = useTranslation();

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (fiscalTypeDetail && modalEdit) {
      setUpdateForm({
        id: fiscalTypeDetail.id,
        pkid: fiscalTypeDetail.pkid,
        name: fiscalTypeDetail.name || '',
        estimated_life: fiscalTypeDetail.estimated_life || '',
        depreciation_method: fiscalTypeDetail.depreciation_method || '',
        depreciation_rate: fiscalTypeDetail.depreciation_rate || 0,
        description: fiscalTypeDetail.description || '',
      });
    }
  }, [fiscalTypeDetail, modalEdit]);

  useEffect(() => {
    if (modal) {
      setCreateForm(fiscalTypeInitialState);
      setEmptyField([]);
    }
  }, [modal]);

  const validateForm = (formState: FiscalTypeProperty) => {
    const requiredField = [] as string[];
    if (!formState.name) requiredField.push('name');
    if (!formState.estimated_life) requiredField.push('estimated_life');
    if (!formState.depreciation_method)
      requiredField.push('depreciation_method');
    if (
      formState.depreciation_rate === '' ||
      formState.depreciation_rate === undefined
    )
      requiredField.push('depreciation_rate');

    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }
    return true;
  };

  const handleOnChange = (
    value: string | number,
    key: string,
    mode: 'create' | 'update',
  ) => {
    if (mode === 'create') {
      setCreateForm({ ...createForm, [key]: value });
    } else {
      setUpdateForm({ ...updateForm, [key]: value });
    }
  };

  const handleCancel = () => {
    const currentForm = modalEdit ? updateForm : createForm;
    const isInitial =
      JSON.stringify(currentForm) === JSON.stringify(fiscalTypeInitialState);

    if (isInitial) {
      handleClose();
    } else {
      Swal.fire({
        title: t('are_you_sure'),
        text: t('discard_message'),
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: t('yes_discard'),
        cancelButtonText: t('no_cancel'),
      }).then(async result => {
        if (result.isConfirmed) {
          handleClose();
        }
      });
    }
  };

  const handleSubmit = async () => {
    const mode = modalEdit ? 'update' : 'create';
    const formToValidate = mode === 'update' ? updateForm : createForm;
    const isValid = validateForm(formToValidate);

    if (!isValid) {
      Swal.fire({
        title: t('please_fix_errors_before_submitting'),
        text: t('please_fill_all_mandatory_field'),
        icon: 'error',
        confirmButtonText: t('close'),
      });
      return;
    }

    Swal.fire({
      title: t('are_you_sure'),
      text: t('save_confirmation'),
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: t('yes_save'),
      cancelButtonText: t('no_cancel'),
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          const payload: FiscalTypeApiPayload = {
            name: formToValidate.name,
            estimated_life: Number(formToValidate.estimated_life),
            depreciation_method: formToValidate.depreciation_method,
            depreciation_rate: Number(formToValidate.depreciation_rate),
            description: formToValidate.description,
          };

          if (mode === 'update') {
            await updateFiscalType({
              pkid: pkid,
              data: payload,
            });
            setModalEdit(false);
          } else {
            await createFiscalType(payload);
            setModal(false);
          }

          Swal.fire(
            t('saved'),
            t('fiscal_type_saved_successfully'),
            'success',
          ).then(() => {
            refetch();
          });
        } catch {
          Swal.fire(t('error'), t('something_went_wrong'), 'error');
        }
      }
    });
  };

  const handleClose = () => {
    if (modalEdit) setModalEdit(false);
    if (modal) setModal(false);
    setCreateForm(fiscalTypeInitialState);
    setUpdateForm(fiscalTypeInitialState);
    setEmptyField([]);
  };

  const currentForm = modalEdit ? updateForm : createForm;
  const mode = modalEdit ? 'update' : 'create';

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog
        as='div'
        open={modal || modalEdit}
        onClose={handleClose}
        className='relative z-[998]'
      >
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 bg-[black]/60' />
        </Transition.Child>
        <div className='fixed inset-0 overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4 py-8'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-font-teks-tebal'>
              <div className='flex items-center justify-between bg-panel px-5 py-3'>
                <h5 className='text-lg font-bold'>
                  {modal ? t('add_new_fiscal_type') : t('edit_fiscal_type')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <X />
                </button>
              </div>
              <div className='p-5'>
                <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
                  <div>
                    <label htmlFor='name'>
                      {t('fiscal_type.fiscal_type_name')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      placeholder={t('fiscal_type.fiscal_type_name')}
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'name', mode)
                      }
                      value={currentForm.name || ''}
                      style={{
                        borderColor: emptyField.includes('name') ? 'red' : '',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='estimated_life'>
                      {t('estimated_life')} ({t('years')})
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='estimated_life'
                      name='estimated_life'
                      type='number'
                      placeholder={t('estimated_life')}
                      className='form-input'
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'estimated_life',
                          mode,
                        )
                      }
                      value={currentForm.estimated_life || ''}
                      style={{
                        borderColor: emptyField.includes('estimated_life')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='depreciation_method'>
                      {t('depreciation_method')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='depreciation_method'
                      name='depreciation_method'
                      placeholder={t('choose_option')}
                      className='basic-single'
                      options={typeOptions}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      menuPortalTarget={
                        typeof document !== 'undefined' ? document.body : null
                      }
                      styles={{
                        menuPortal: base => ({ ...base, zIndex: 9999 }),
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes(
                            'depreciation_method',
                          )
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(
                          selectedOption?.value || '',
                          'depreciation_method',
                          mode,
                        )
                      }
                      value={
                        currentForm.depreciation_method
                          ? {
                              value: currentForm.depreciation_method ?? '',
                              label: currentForm.depreciation_method ?? '',
                            }
                          : null
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='depreciation_rate'>
                      {t('depreciation_rate')} (%)
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='depreciation_rate'
                      name='depreciation_rate'
                      type='number'
                      step='0.01'
                      placeholder={t('depreciation_rate')}
                      className='form-input'
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'depreciation_rate',
                          mode,
                        )
                      }
                      value={currentForm.depreciation_rate ?? ''}
                      style={{
                        borderColor: emptyField.includes('depreciation_rate')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>
                  <div className='md:col-span-2'>
                    <label htmlFor='description'>{t('description')}</label>
                    <textarea
                      id='description'
                      name='description'
                      rows={3}
                      placeholder={t('description')}
                      className='form-textarea'
                      onChange={e =>
                        handleOnChange(
                          String(e.target.value),
                          'description',
                          mode,
                        )
                      }
                      value={currentForm.description || ''}
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='kop-btn kop-btn-danger'
                  >
                    {t('cancel')}
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='kop-btn kop-btn-primary ltr:ml-4 rtl:mr-4'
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

export default ModalFiscalType;
