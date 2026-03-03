import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useCreateWorkCenter } from '@/hooks/manufacturing/work_centre/useCreateWorkCenter';
import { useGetWorkCenterByPkid } from '@/hooks/manufacturing/work_centre/useGetWorkCenterByPkid';
import { useUpdateWorkCenter } from '@/hooks/manufacturing/work_centre/useUpdateWorkCenter';

import GoogleMapComponent from '@/components/commons/map-input';
import PriceInput from '@/components/commons/price-input';
import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { workCentreInitialState } from '@/helpers/utils/manufacturing/work_centre';

interface IModalRegisterWorkCentreProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalWorkCentre = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterWorkCentreProps) => {
  const { t } = getTranslation();
  const { mutateAsync: createWorkCentre } = useCreateWorkCenter();
  const { mutateAsync: updateWorkCentre } = useUpdateWorkCenter();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(workCentreInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const {
    data: workCentreDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetWorkCenterByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (workCentreDetail) {
      setForm(workCentreDetail);
    }
  }, [workCentreDetail]);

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
      'description',
      'tenant_id',
      'latitude',
      'longitude',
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
  const handleOnChange = (value: string, key: string) => {
    setForm({ ...form, [key]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(workCentreInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(workCentreInitialState);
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
            setForm(workCentreInitialState);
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

              await updateWorkCentre({
                pkid: pkid,
                data: formAfterDeletion,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createWorkCentre(form);
              setModal(false);
            }
            setForm(workCentreInitialState);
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

  const handleCoordinateChange = (lat: number, lng: number) => {
    setForm(prev => ({
      ...prev,
      latitude: lat,
      longitude: lng,
    }));
  };
  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(workCentreInitialState);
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
                  {modal ? 'New' : 'Edit'} {t('work_centre')}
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
                      {t('form_mf_work_centre_name')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='name'
                      name='name'
                      type='text'
                      placeholder='Nama Work Centre'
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
                    <label htmlFor='name'>
                      {t('form_mf_work_centre_location_map')}
                    </label>
                    <GoogleMapComponent
                      onLocationChange={handleCoordinateChange}
                      defaultLocation={
                        form.latitude && form.longitude
                          ? {
                              lat: Number(form.latitude),
                              lng: Number(form.longitude),
                            }
                          : undefined
                      }
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='latitude'>
                        {t('form_mf_work_centre_latitude')}
                      </label>
                      <input
                        id='latitude'
                        name='latitude'
                        type='number'
                        placeholder='Latitude'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'latitude')
                        }
                        value={form.latitude || ''}
                        style={{
                          borderColor: emptyField.includes('latitude')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='longitude'>
                        {t('form_mf_work_centre_longitude')}
                      </label>
                      <input
                        id='longitude'
                        name='longitude'
                        type='number'
                        placeholder='Longitude'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'longitude')
                        }
                        value={form.longitude || ''}
                        style={{
                          borderColor: emptyField.includes('longitude')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor='location'>
                      {t('form_mf_work_centre_location')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <textarea
                      id='location'
                      name='location'
                      placeholder='Lokasi Work Centre'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'location')
                      }
                      value={form.location || ''}
                      style={{
                        borderColor: emptyField.includes('location')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>
                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='cost_per_hour'>
                        {t('form_mf_work_centre_cost_per_hour')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <PriceInput
                        currencyCode='IDR'
                        placeholder='Cost Per Hour'
                        value={form.cost_per_hour?.toString() ?? ''}
                        isDisabled={false}
                        isError={emptyField.includes('cost_per_hour')}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'cost_per_hour',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='operating_hours'>
                        {t('form_mf_work_centre_operating_hours')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <QuantityInput
                        quantityUnit='hour'
                        isDisabled={modalEdit}
                        isError={emptyField.includes('operating_hours')}
                        placeholder='Operating Hours'
                        value={form.operating_hours?.toString() ?? ''}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'operating_hours',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='capacity'>
                        {t('form_mf_work_centre_capacity')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <QuantityInput
                        quantityUnit='hour'
                        isDisabled={modalEdit}
                        isError={emptyField.includes('capacity')}
                        placeholder='Operating Hours'
                        value={form.capacity?.toString() ?? ''}
                        onChange={e =>
                          handleOnChange(
                            e.target.value.replace(/[^0-9]/g, ''),
                            'capacity',
                          )
                        }
                      />
                    </div>
                  </div>
                  <div className='col-span-3'>
                    <label htmlFor='description'>
                      {t('form_mf_work_centre_description')}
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

export default ModalWorkCentre;
