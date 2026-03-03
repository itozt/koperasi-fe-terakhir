import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import {
  type AssetRevaluationProperty,
  useCreateAssetRevaluation,
} from '@/hooks/fixed_asset/asset_revaluation/useCreateAssetRevaluation';
import { useGetAssetRevaluationByPkid } from '@/hooks/fixed_asset/asset_revaluation/useGetAssetRevaluationByPkid';
import { useUpdateAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useUpdateAssetRevaluation';

import { IRootState } from '@/store';

import { AssetCombobox } from '@/components/apps/asset/asset_registration/AssetCombobox';

interface IModalAssetRevaluationProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalAssetRevaluation = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalAssetRevaluationProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { mutateAsync: createAssetRevaluation } = useCreateAssetRevaluation();
  const { mutateAsync: updateAssetRevaluation } = useUpdateAssetRevaluation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [form, setForm] = useState<AssetRevaluationProperty>({
    title: '',
    revaluation_amount: 0,
    revaluation_date: '',
    revaluation_year: new Date().getFullYear(),
    description: '',
    asset_id: 0,
  });
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const {
    data: assetRevaluationDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetAssetRevaluationByPkid(pkid, { enabled });

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (assetRevaluationDetail && modalEdit) {
      setForm({
        title: assetRevaluationDetail.title,
        revaluation_amount: assetRevaluationDetail.revaluation_amount,
        revaluation_date: assetRevaluationDetail.revaluation_date,
        revaluation_year: assetRevaluationDetail.revaluation_year,
        description: assetRevaluationDetail.description,
        asset_id: assetRevaluationDetail.asset_id,
      });
    }
  }, [assetRevaluationDetail, modalEdit]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = ['description', 'status'] as string[];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === '' ||
        temp[field as keyof typeof temp] === 0 ||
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
    value: string | number | boolean | Date,
    key: string,
  ) => {
    if (key === 'revaluation_date' && value instanceof Date) {
      const year = value.getFullYear();
      setForm({
        ...form,
        revaluation_date: value.toISOString().split('T')[0],
        revaluation_year: year,
      });
    } else {
      setForm({ ...form, [key]: value });
    }
  };
  const handleCancel = () => {
    const initialState: AssetRevaluationProperty = {
      title: '',
      revaluation_amount: 0,
      revaluation_date: '',
      revaluation_year: new Date().getFullYear(),
      description: '',
      asset_id: 0,
    };
    if (JSON.stringify(form) === JSON.stringify(initialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(initialState);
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
            const initialState: AssetRevaluationProperty = {
              title: '',
              revaluation_amount: 0,
              revaluation_date: '',
              revaluation_year: new Date().getFullYear(),
              description: '',
              asset_id: 0,
            };
            setForm(initialState);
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
              await updateAssetRevaluation({
                pkid: pkid,
                data: form,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createAssetRevaluation(form);
              setModal(false);
            }
            const initialState: AssetRevaluationProperty = {
              title: '',
              revaluation_amount: 0,
              revaluation_date: '',
              revaluation_year: new Date().getFullYear(),
              description: '',
              asset_id: 0,
            };
            setForm(initialState);
            setEmptyField([]);
            Swal.fire('Saved!', 'Your request has been saved.', 'success').then(
              () => {
                refetch();
              },
            );
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };
  const handleClose = () => {
    const initialState: AssetRevaluationProperty = {
      title: '',
      revaluation_amount: 0,
      revaluation_date: '',
      revaluation_year: new Date().getFullYear(),
      description: '',
      asset_id: 0,
    };
    if (modalEdit) {
      setModalEdit(false);
      setForm(initialState);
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-font-teks-tebal'>
              <div className='flex items-center justify-between bg-panel px-5 py-3'>
                <h5 className='text-lg font-bold'>
                  {modal ? 'New' : 'Edit'} Revaluation Asset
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
                <div className='space-y-5'>
                  <div>
                    <label htmlFor='title'>
                      Judul Revaluasi <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='title'
                      name='title'
                      type='text'
                      placeholder='Judul Revaluasi'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'title')
                      }
                      value={form.title || ''}
                      style={{
                        borderColor: emptyField.includes('title') ? 'red' : '',
                      }}
                    />
                  </div>

                  <div>
                    <label htmlFor='asset_id'>
                      Aset <span style={{ color: 'red' }}>*</span>
                    </label>
                    <AssetCombobox
                      value={form.asset_id}
                      onChange={value => {
                        handleOnChange(Number(value), 'asset_id');
                      }}
                      mode='eligibleRevaluation'
                      disabled={modalEdit}
                      error={emptyField.includes('asset_id')}
                      className='w-full'
                    />
                  </div>

                  <div>
                    <label htmlFor='revaluation_amount'>
                      Nilai Revaluasi Baru{' '}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <input
                      id='revaluation_amount'
                      name='revaluation_amount'
                      type='number'
                      placeholder='Nilai Revaluasi Baru'
                      className='form-input'
                      onChange={e =>
                        handleOnChange(
                          Number(e.target.value),
                          'revaluation_amount',
                        )
                      }
                      value={form.revaluation_amount || ''}
                      style={{
                        borderColor: emptyField.includes('revaluation_amount')
                          ? 'red'
                          : '',
                      }}
                    />
                  </div>

                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div>
                      <label htmlFor='revaluation_date'>
                        Tanggal Revaluasi Aset{' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        id='revaluation_date'
                        name='revaluation_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date =>
                          handleOnChange(date[0], 'revaluation_date')
                        }
                        value={form.revaluation_date || ''}
                        style={{
                          borderColor: emptyField.includes('revaluation_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='description'>Deskripsi</label>
                      <input
                        id='description'
                        name='description'
                        type='text'
                        placeholder='Deskripsi'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(String(e.target.value), 'description')
                        }
                        value={form.description || ''}
                      />
                    </div>
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='kop-btn kop-btn-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='kop-btn kop-btn-primary ltr:ml-4 rtl:mr-4'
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

export default ModalAssetRevaluation;
