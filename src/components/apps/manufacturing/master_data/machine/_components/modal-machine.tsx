import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllAsset } from '@/hooks/fixed_asset/asset_registration/useGetAllAsset';
import { useCreateMachine } from '@/hooks/manufacturing/machine/useCreateMachine';
import { useGetAllMachineStatusList } from '@/hooks/manufacturing/machine/useGetAllMachineStatusList';
import { useGetMachineByPkid } from '@/hooks/manufacturing/machine/useGetMachineByPkid';
import { useUpdateMachineByPkid } from '@/hooks/manufacturing/machine/useUpdateMachine';
import { useGetAllWorkCenter } from '@/hooks/manufacturing/work_centre/useGetAllWorkCenter';

import PriceInput from '@/components/commons/price-input';

import { IRootState } from '@/store';

import { AssetProperty } from '@/helpers/utils/fixed_asset/asset_registration';
import {
  isMachineActive,
  machineInitialState,
} from '@/helpers/utils/manufacturing/machine';
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  value: string | number;
  label: string;
}

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}
interface IModalRegisterMachineProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalMachine = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterMachineProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { mutateAsync: createMachine } = useCreateMachine();
  const { mutateAsync: updateMachine } = useUpdateMachineByPkid();
  const { data: listAsset } = useGetAllAsset();
  const { data: listWorkCentre } = useGetAllWorkCenter();
  const { data: listStatus } = useGetAllMachineStatusList();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(machineInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [customPrice, setCustomPrice] = useState(false as boolean);
  const {
    data: machineDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetMachineByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (machineDetail && modalEdit) {
      setForm(machineDetail);
    }
  }, [machineDetail, modalEdit]);

  useEffect(() => {
    if (form.asset_pkid && modal) {
      const selectedAsset = listAsset.find(
        (item: AssetProperty) => item.pkid === form.asset_pkid,
      );

      if (selectedAsset) {
        const calculatedCostPerHour =
          (selectedAsset.monthly_depreciation_tax ?? 0) /
          ((selectedAsset.actual_hours_per_day > 0
            ? selectedAsset.actual_hours_per_day
            : 1) *
            (selectedAsset.actual_days_per_week > 0
              ? selectedAsset.actual_days_per_week
              : 1));
        setForm(prevForm => ({
          ...prevForm,
          name: selectedAsset.name || '',
          description: selectedAsset.name || '',
          cost_per_hour: calculatedCostPerHour || 0,
        }));
      } else {
        setForm(prevForm => ({
          ...prevForm,
          description: '',
          cost_per_hour: 0,
        }));
      }
    }
  }, [form.asset_pkid, listAsset, modal]);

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
      'waiting_time_hours',
      'waiting_time_minutes',
      'last_used_date',
      'description',
      'is_active',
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

  const handleOnChange = (value: string | number | Date, key: string) => {
    setForm(prevForm => ({ ...prevForm, [key]: value }));
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(machineInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(machineInitialState);
      setEmptyField([]);
      setCustomPrice(false);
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
            setForm(machineInitialState);
            setEmptyField([]);
            setCustomPrice(false);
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
              delete (tempForm as { waiting_time?: number }).waiting_time;
              const formAfterDeletion = deleteBaseAttributes(tempForm);

              await updateMachine({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createMachine(form);
              setModal(false);
            }
            setForm(machineInitialState);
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
      setForm(machineInitialState);
      setCustomPrice(false);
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
                  {modal ? 'New' : 'Edit'} Machine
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
                      <label htmlFor='asset_pkid'>
                        {t('form_mf_machine_asset_name')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='asset_pkid'
                        name='asset_pkid'
                        placeholder='Pilih Work Centre'
                        className='basic-single'
                        options={listAsset?.map((item: OptionSelect) => ({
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
                            zIndex: 9999,
                          }),
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('asset_pkid')
                              ? 'red'
                              : '',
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
                        isDisabled={modalEdit}
                      />
                    </div>
                    <div>
                      <label htmlFor='work_centre_pkid'>
                        {t('form_mf_machine_work_centre')}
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
                  </div>
                  <div>
                    <label className='flex cursor-pointer items-center'>
                      <span className='text-white-dark mr-2'>
                        {t('form_mf_machine_is_custom_price')}
                      </span>
                      <input
                        type='checkbox'
                        className='form-checkbox'
                        onChange={e =>
                          setCustomPrice(e.target.checked ? true : false)
                        }
                        checked={customPrice || false}
                      />
                    </label>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='cost_per_hour'>
                        Biaya Per Jam
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <PriceInput
                        currencyCode='IDR'
                        placeholder='Biaya Pemakain Per Jam'
                        value={form.cost_per_hour?.toString() ?? ''}
                        isDisabled={!customPrice}
                        isError={emptyField.includes('cost_per_hour')}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'cost_per_hour',
                          )
                        }
                      />
                    </div>
                    <div className={`${modalEdit && 'grid grid-cols-2 gap-4'}`}>
                      <div>
                        <label htmlFor='status'>
                          {t('form_mf_machine_status')}
                          <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Select
                          id='status'
                          name='status'
                          placeholder='Pilih Status'
                          className='basic-single'
                          options={listStatus?.map((item: OptionSelect) => ({
                            value: item.value,
                            label: item.label,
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
                            form.status
                              ? {
                                  value: form.status ?? '',
                                  label:
                                    listStatus?.find(
                                      (item: OptionSelect) =>
                                        item.value == form.status,
                                    )?.label ?? '',
                                }
                              : null
                          }
                        />
                      </div>
                      {modalEdit && (
                        <div>
                          <label htmlFor='is_active'>
                            {t('form_mf_machine_is_active')}
                            <span className='text-red-500'>*</span>
                          </label>
                          <Select
                            id='is_active'
                            name='is_active'
                            placeholder='Choose Bank Account is_active'
                            className='basic-single'
                            options={isMachineActive}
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
                                borderColor: emptyField.includes('is_active')
                                  ? 'red'
                                  : '',
                              }),
                            }}
                            onChange={(selectedOption: SelectedOption | null) =>
                              handleOnChange(
                                selectedOption?.value || '',
                                'is_active',
                              )
                            }
                            value={
                              form.is_active !== undefined
                                ? {
                                    value: String(form.is_active),
                                    label:
                                      isMachineActive.find(
                                        (item: { value: string }) =>
                                          item.value == String(form.is_active),
                                      )?.label ?? '',
                                  }
                                : null
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='last_used_date'>
                        {t('form_mf_machine_last_used_date')}
                      </label>
                      <Flatpickr
                        id='last_used_date'
                        name='last_used_date'
                        placeholder='Select Date'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date =>
                          handleOnChange(date[0], 'last_used_date')
                        }
                        value={form.last_used_date || ''}
                        style={{
                          borderColor: emptyField.includes('last_used_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div className='grid grid-cols-2 gap-4'>
                      <div>
                        <label htmlFor='waiting_time_hours'>
                          {t('form_mf_machine_waiting_time_hours')}
                        </label>
                        <input
                          id='waiting_time_hours'
                          name='waiting_time_hours'
                          type='number'
                          placeholder='Waktu Tunggu (Jam)'
                          className='form-input'
                          onChange={e =>
                            handleOnChange(
                              Number(e.target.value),
                              'waiting_time_hours',
                            )
                          }
                          value={form.waiting_time_hours || ''}
                          style={{
                            borderColor: emptyField.includes(
                              'waiting_time_hours',
                            )
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                      <div>
                        <label htmlFor='waiting_time_minutes'>
                          {t('form_mf_machine_waiting_time_minutes')}
                        </label>
                        <input
                          id='waiting_time_minutes'
                          name='waiting_time_minutes'
                          type='number'
                          placeholder='Waktu Tunggu (Menit)'
                          className='form-input'
                          onChange={e =>
                            handleOnChange(
                              Number(e.target.value),
                              'waiting_time_minutes',
                            )
                          }
                          value={form.waiting_time_minutes || ''}
                          style={{
                            borderColor: emptyField.includes(
                              'waiting_time_minutes',
                            )
                              ? 'red'
                              : '',
                          }}
                        />
                      </div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor='description'>
                      {t('form_mf_machine_description')}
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

export default ModalMachine;
