import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllItemForDropdown } from '@/hooks/inventory/items/item/useGetAllItemForDropdown';
import { useGetAllMachine } from '@/hooks/manufacturing/machine/useGetAllMachine';
import { useGetAllMan } from '@/hooks/manufacturing/man/useGetAllMan';
import { useCreateOperation } from '@/hooks/manufacturing/operation/useCreateOperation';
import { useGetOperationByPkid } from '@/hooks/manufacturing/operation/useGetOperationByPkid';
import { useUpdateOperation } from '@/hooks/manufacturing/operation/useUpdateOperation';
import { useGetAllWorkCenter } from '@/hooks/manufacturing/work_centre/useGetAllWorkCenter';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import {
  operationInitialState,
  operationStatus,
} from '@/helpers/utils/manufacturing/operation';
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  description?: string | number;
  skill?: string | number;
}
interface SelectedOption {
  value: string | number | boolean | Date | null | undefined;
  label: string;
}
interface IModalRegisterOperationProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalOperation = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterOperationProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { mutateAsync: createOperation } = useCreateOperation();
  const { mutateAsync: updateOperation } = useUpdateOperation();
  const { data: listItem } = useGetAllItemForDropdown();
  const { data: listManSkill } = useGetAllMan();
  const { data: listMachine } = useGetAllMachine();
  const { data: listWorkCentre } = useGetAllWorkCenter();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(operationInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [selectedItemUnit, setSelectedItemUnit] = useState('');
  const {
    data: operationDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetOperationByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (operationDetail && modalEdit) {
      setForm(operationDetail);
      setSelectedItemUnit(operationDetail.item.unit.symbol);
    }
  }, [operationDetail, modalEdit]);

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
      'tenant_id',
      'description',
      'status',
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
  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    if (name.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      value = `${year}-${month}-${day}`;
    }
    if (name === 'item_pkid') {
      setSelectedItemUnit(
        listItem?.find((item: OptionSelect) => item.pkid === value)
          ?.unit_symbol ?? '',
      );
    }
    if (name.includes('hour') && value instanceof Date) {
      const date = new Date(value.toString());
      const toMinutes = date.getHours() * 60 + date.getMinutes();
      value = toMinutes;
    }

    setForm({ ...form, [name]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(operationInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(operationInitialState);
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
            setForm(operationInitialState);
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

              await updateOperation({
                pkid: pkid,
                data: tempForm,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createOperation(form);
              setModal(false);
            }
            setForm(operationInitialState);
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
      setForm(operationInitialState);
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
                  {modal ? 'New' : 'Edit'} Operation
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
                    <label htmlFor='name'>
                      {t('form_mf_operation_name')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      placeholder='Nama Operasi'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'name')
                      }
                      value={form.name || ''}
                      style={{
                        borderColor: emptyField.includes('name') ? 'red' : '',
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor='item_pkid'>
                      {t('form_mf_operation_item')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='item_pkid'
                      name='item_pkid'
                      placeholder='Pilih Item'
                      className='basic-single'
                      options={listItem?.map((item: OptionSelect) => ({
                        value: item.pkid,
                        label: item.name,
                      }))}
                      isSearchable={true}
                      isClearable={true}
                      maxMenuHeight={150}
                      menuPlacement='top'
                      styles={{
                        menu: provided => ({
                          ...provided,
                          zIndex: 9999, // Set a high z-index value
                        }),
                        control: provided => ({
                          ...provided,
                          borderColor: emptyField.includes('item_pkid')
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(selectedOption?.value || '', 'item_pkid')
                      }
                      value={
                        form.item_pkid
                          ? {
                              value: form.item_pkid ?? '',
                              label:
                                listItem?.find(
                                  (item: OptionSelect) =>
                                    item.pkid === form.item_pkid,
                                )?.name ?? '',
                            }
                          : null
                      }
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='item_max'>
                        {t('form_mf_operation_max_quantity')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <QuantityInput
                        quantityUnit={selectedItemUnit}
                        isDisabled={false}
                        placeholder='Kuantitas Hasil Produksi'
                        value={form.item_max?.toString() ?? ''}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'item_max',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='man_skill_quantity'>
                        Banyak Pekerja<span style={{ color: 'red' }}>*</span>
                      </label>
                      <QuantityInput
                        quantityUnit='orang'
                        isDisabled={false}
                        placeholder='Kuantitas Pekerja'
                        value={form.man_skill_quantity?.toString() ?? ''}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'man_skill_quantity',
                          )
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='work_centre_pkid'>
                        {t('form_mf_operation_work_centre')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='work_centre_pkid'
                        name='work_centre_pkid'
                        placeholder='Pilih Work Centre'
                        className='basic-single'
                        options={listWorkCentre?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.name,
                        }))}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999, // Set a high z-index value
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('work_centre_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'work_centre_pkid',
                          )
                        }
                        value={
                          form.work_centre_pkid
                            ? {
                                value: form.work_centre_pkid ?? '',
                                label:
                                  listWorkCentre?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.work_centre_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='machine_pkid'>
                        {t('form_mf_operation_machine')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='machine_pkid'
                        name='machine_pkid'
                        placeholder='Pilih Mesin'
                        className='basic-single'
                        options={listMachine?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item?.name ?? '',
                        }))}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999, // Set a high z-index value
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('machine_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'machine_pkid',
                          )
                        }
                        value={
                          form.machine_pkid
                            ? {
                                value: form.machine_pkid ?? '',
                                label:
                                  listMachine?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.machine_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='man_skill_pkid'>
                        {t('form_mf_operation_man_skill')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='man_skill_pkid'
                        name='man_skill_pkid'
                        placeholder='Pilih Item'
                        className='basic-single'
                        options={listManSkill?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.skill,
                        }))}
                        isSearchable={true}
                        isClearable={true}
                        maxMenuHeight={150}
                        menuPlacement='top'
                        styles={{
                          menu: provided => ({
                            ...provided,
                            zIndex: 9999, // Set a high z-index value
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('man_skill_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'man_skill_pkid',
                          )
                        }
                        value={
                          form.man_skill_pkid
                            ? {
                                value: form.man_skill_pkid ?? '',
                                label:
                                  listManSkill?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.man_skill_pkid,
                                  )?.skill ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                  </div>
                  <div className={`${modalEdit && 'grid grid-cols-2 gap-4'}`}>
                    <div>
                      <label htmlFor='machine_hour'>
                        {t('form_mf_operation_machine_hour')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        placeholder='Pilih Waktu'
                        options={{
                          noCalendar: true,
                          enableTime: true,
                          dateFormat: 'H:i',
                          time_24hr: true,
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        value={form.machine_hour || ''}
                        className='form-input'
                        onChange={date =>
                          handleOnChange(date[0], 'machine_hour')
                        }
                      />
                    </div>
                    {modalEdit && (
                      <div>
                        <label htmlFor='status'>
                          {t('form_mf_machine_status')}
                          <span className='text-red-500'>*</span>
                        </label>
                        <Select
                          id='status'
                          name='status'
                          placeholder='Choose Bank Account status'
                          className='basic-single'
                          options={operationStatus}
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
                                    operationStatus.find(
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
                  <div>
                    <label htmlFor='description'>
                      {t('form_mf_operation_description')}
                    </label>
                    <textarea
                      id='description'
                      name='description'
                      placeholder='Lokasi Work Centre'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'description')
                      }
                      value={form.description || ''}
                      style={{
                        borderColor: emptyField.includes('description')
                          ? 'red'
                          : '',
                      }}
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

export default ModalOperation;
