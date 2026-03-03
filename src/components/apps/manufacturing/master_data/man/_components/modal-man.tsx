import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAssetForDropdown } from '@/hooks/fixed_asset/asset_registration/useGetAssetForDropdown';
import { useCreateMan } from '@/hooks/manufacturing/man/useCreateMan';
import { useGetManByPkid } from '@/hooks/manufacturing/man/useGetManByPkid';
import { useUpdateMan } from '@/hooks/manufacturing/man/useUpdateMan';

import PriceInput from '@/components/commons/price-input';

import { IRootState } from '@/store';

import {
  manInitialState,
  ManSkillStatus,
} from '@/helpers/utils/manufacturing/man';
interface OptionSelect {
  pkid: string | number;
  name: string | number;
}
interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}
interface IModalRegisterManSkillProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalMan = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterManSkillProps) => {
  const { t } = getTranslation();
  const { mutateAsync: createMan } = useCreateMan();
  const { mutateAsync: updateMan } = useUpdateMan();
  const { data: listAsset } = useGetAssetForDropdown();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(manInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const {
    data: manSkillDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetManByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (manSkillDetail && modalEdit) {
      setForm(manSkillDetail);
    }
  }, [manSkillDetail, modalEdit]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'created_by',
      'created_date',
      'created_host',
      'updated_by',
      'updated_date',
      'updated_host',
      'is_deleted',
      'deleted_by',
      'deleted_date',
      'deleted_host',
      'status',
      'description',
      'tenant_id',
    ] as string[];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === '' ||
        temp[field as keyof typeof temp] === undefined
      ) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }
    return true;
  };
  const handleOnChange = (value: string | number, key: string) => {
    setForm({ ...form, [key]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(manInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(manInitialState);
      setEmptyField([]);
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Your data will not be saved!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Discard it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          try {
            if (modalEdit) {
              setModalEdit(false);
            }
            if (modal) {
              setModal(false);
            }
            setForm(manInitialState);
            setEmptyField([]);
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    } else {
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
            if (modalEdit) {
              const tempForm = { ...form };
              const formAfterDeletion = deleteBaseAttributes(tempForm);

              await updateMan({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createMan(form);
              setModal(false);
            }
            setForm(manInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your category has been saved.',
              'success',
            ).then(() => {
              refetch();
            });
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };
  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(manInitialState);
    }
    if (modal) {
      setModal(false);
    }
  };
  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog
        as='div'
        open={modal || modalEdit}
        onClose={() => {
          if (modalEdit) {
            setModalEdit(true);
          }
          if (modal) {
            setModal(true);
          }
        }}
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
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modal ? 'New' : 'Edit'} Man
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
                      <label htmlFor='skill'>
                        {t('form_mf_man_skill_skill_name')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='skill'
                        name='skill'
                        type='text'
                        placeholder='Nama Skill'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'skill')
                        }
                        value={form.skill || ''}
                        style={{
                          borderColor: emptyField.includes('skill')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='position'>
                        {t('form_mf_man_skill_position_name')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <input
                        id='position'
                        name='position'
                        type='text'
                        placeholder='Nama position'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'position')
                        }
                        value={form.position || ''}
                        style={{
                          borderColor: emptyField.includes('position')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='asset_pkid'>
                        {t('form_mf_man_skill_related_asset')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='asset_pkid'
                        name='asset_pkid'
                        placeholder='Pilih Asset'
                        className='basic-single'
                        options={listAsset?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.name,
                        }))}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPortalTarget={document.body}
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999, // Set a high z-index value
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('asset_pkid')
                              ? 'red'
                              : '',
                          }),
                          menuPortal: provided => ({
                            ...provided,
                            zIndex: 9999,
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'asset_pkid',
                          )
                        }
                        value={
                          form.asset_pkid
                            ? {
                                value: form.asset_pkid ?? '',
                                label:
                                  listAsset?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.asset_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div className={`${modalEdit && 'grid grid-cols-2 gap-4'}`}>
                      <div>
                        <label htmlFor='cost_per_hour'>
                          {t('form_mf_man_skill_cost_per_hour')}
                          <span style={{ color: 'red' }}>*</span>
                        </label>
                        <PriceInput
                          currencyCode='IDR'
                          placeholder='Biaya Pemakain Per Jam'
                          value={form.cost_per_hour?.toString() ?? ''}
                          isDisabled={modalEdit}
                          isError={emptyField.includes('cost_per_hour')}
                          onChange={e =>
                            handleOnChange(
                              e.target.value.replace(/[^0-9]/g, ''),
                              'cost_per_hour',
                            )
                          }
                        />
                      </div>
                      {modalEdit && (
                        <div>
                          <label htmlFor='status'>
                            {t('form_mf_man_skill_status')}
                            <span className='text-red-500'>*</span>
                          </label>
                          <Select
                            id='status'
                            name='status'
                            placeholder='Choose Bank Account status'
                            className='basic-single'
                            options={ManSkillStatus}
                            isSearchable={true}
                            maxMenuHeight={150}
                            menuPlacement='top'
                            styles={{
                              menu: provided => ({
                                ...provided,
                                zIndex: 9999, // Set a high z-index value
                              }),
                              control: provided => ({
                                ...provided,
                                borderColor: emptyField.includes('status')
                                  ? 'red'
                                  : '',
                              }),
                            }}
                            onChange={(selectedOption: SelectedOption | null) =>
                              handleOnChange(
                                selectedOption?.value || '',
                                'status',
                              )
                            }
                            value={
                              form.status !== undefined
                                ? {
                                    value: String(form.status),
                                    label:
                                      ManSkillStatus.find(
                                        (item: { value: string }) =>
                                          item.value == String(form.status),
                                      )?.label ?? '',
                                  }
                                : null
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className='col-span-3'>
                    <label htmlFor='description'>
                      {t('form_mf_man_skill_description')}
                    </label>
                    <textarea
                      id='description'
                      className='form-textarea mt-1 block w-full'
                      rows={3}
                      placeholder='Description'
                      maxLength={255}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                      value={form.description || ''}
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

export default ModalMan;
