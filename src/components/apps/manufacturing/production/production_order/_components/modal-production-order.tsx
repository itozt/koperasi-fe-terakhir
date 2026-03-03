import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAssetCategoryByPkid } from '@/hooks/fixed_asset/asset_category/useGetAssetCategoryByPkid';
import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';
import { useGetAllWarehouseByDropdown } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouseByDropdown';
import { useCreateProductionOrder } from '@/hooks/manufacturing/production_order/useCreateProductionOrder';
import { useGetAllEligibleProductionRequest } from '@/hooks/manufacturing/production_order/useGetAllEligibleProductionRequest';
import { useGetAllProductionOrderStatus } from '@/hooks/manufacturing/production_order/useGetAllProductionOrderStatus';
import { useUpdateProductionOrder } from '@/hooks/manufacturing/production_order/useUpdateProductionOrder';

import PredictTimeline from '@/components/apps/manufacturing/production/production_request/_components/timeline';
import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

// import { useGetPredictProduction } from '@/hooks/scheduling/manufacture_scheduling/useGetPredictProduction';
import { productionOrderInitialState } from '@/helpers/utils/manufacturing/production_order';
import { PredictResultProperty } from '@/helpers/utils/scheduling/predict';
interface OptionSelect {
  pkid: string | number;
  value: string | number;
  label: string;
  name: string | number;
  code: string | number;
}
interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}
interface IModalRegisterProductionOrderProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalProductionOrder = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterProductionOrderProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { data: listProductionRequest } = useGetAllEligibleProductionRequest();

  const { mutateAsync: createProductionOrder } = useCreateProductionOrder();
  const { mutateAsync: updateProductionOrder } = useUpdateProductionOrder();
  // const { mutateAsync: getPredictProduction } = useGetPredictProduction();
  const { data: listEndProducts } = useGetItemByCategory(1);
  const { data: listWarehouse } = useGetAllWarehouseByDropdown();
  const { data: listStatus } = useGetAllProductionOrderStatus();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(productionOrderInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [listPredict, _setListPredict] = useState<PredictResultProperty[]>([]);
  const [openModalPredict, setOpenModalPredict] = useState(false);

  const {
    data: assetCategoryDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetAssetCategoryByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (assetCategoryDetail) {
      setForm(assetCategoryDetail);
    }
  }, [assetCategoryDetail]);

  useEffect(() => {
    if (form.production_request_pkid && modal) {
      const selectedProductionRequest = listProductionRequest?.find(
        (item: { pkid: number }) => item.pkid === form.production_request_pkid,
      );

      if (selectedProductionRequest) {
        setForm(prevForm => ({
          ...prevForm,
          item_pkid: selectedProductionRequest.item_pkid,
          start_date: selectedProductionRequest.start_date,
          end_date: selectedProductionRequest.end_date,
          quantity: selectedProductionRequest.quantity,
          warehouse_pkid: selectedProductionRequest.warehouse_pkid,
        }));
      } else {
        setForm(prevForm => ({
          ...prevForm,
          item_pkid: null,
          start_date: null,
          end_end: null,
          quantity: null,
          warehouse_pkid: null,
        }));
      }
    }
  }, [form.production_request_pkid, listProductionRequest, modal]);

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
      'pkid',
      'description',
      'code',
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

    setForm({ ...form, [name]: value });
  };
  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(productionOrderInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(productionOrderInitialState);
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
            setForm(productionOrderInitialState);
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

              await updateProductionOrder({
                pkid: pkid,
                data: tempForm,
              });
              setModalEdit(false);
            }
            if (modal) {
              delete (form as unknown as { pkid?: number }).pkid;

              await createProductionOrder(form);
              setModal(false);
            }
            setForm(productionOrderInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your production request has been saved.',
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
  const handleOpenPredict = async () => {
    // const responsePredict = await getPredictProduction({
    //   item_pkid: form.item_pkid,
    //   quantity: form.quantity,
    // });

    // if (responsePredict) {
    //   setListPredict(responsePredict.predict);
    //   setOpenModalPredict(true);
    //   localStorage.setItem('predict', JSON.stringify(responsePredict));
    //   setForm((prevFrom: typeof form) => ({
    //     ...prevFrom,
    //     end_date: responsePredict.end_date,
    //   }));
    // } else {
    //   Swal.fire('Error', 'Routing Data Tidak Tersedia', 'error');
    // }
    setForm((prevFrom: typeof form) => ({
      ...prevFrom,
      end_date: new Date(),
    }));
  };

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(productionOrderInitialState);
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
                  {modal ? 'New' : 'Edit'} Production Order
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
                    <label htmlFor='production_request_pkid'>
                      {t('form_mf_production_order_find_production_request')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <Select
                      id='production_request_pkid'
                      name='production_request_pkid'
                      placeholder='Pilih Production Request'
                      className='basic-single'
                      options={listProductionRequest?.map(
                        (item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.code,
                        }),
                      )}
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
                          borderColor: emptyField.includes(
                            'production_request_pkid',
                          )
                            ? 'red'
                            : '',
                        }),
                      }}
                      onChange={(selectedOption: SelectedOption | null) =>
                        handleOnChange(
                          selectedOption?.value || '',
                          'production_request_pkid',
                        )
                      }
                      value={
                        form.production_request_pkid
                          ? {
                              value: form.production_request_pkid ?? '',
                              label:
                                listProductionRequest?.find(
                                  (item: OptionSelect) =>
                                    item.pkid === form.production_request_pkid,
                                )?.code ?? '',
                            }
                          : null
                      }
                    />
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='item_pkid'>
                        {t('form_mf_production_order_item_name')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='item_pkid'
                        name='item_pkid'
                        placeholder='Pilih Item'
                        className='basic-single'
                        options={listEndProducts?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.name,
                        }))}
                        isDisabled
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
                          handleOnChange(
                            selectedOption?.value || '',
                            'item_pkid',
                          )
                        }
                        value={
                          form.item_pkid
                            ? {
                                value: form.item_pkid ?? '',
                                label:
                                  listEndProducts?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.item_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='warehouse_pkid'>
                        {t('form_mf_production_order_warehouse')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='warehouse_pkid'
                        name='warehouse_pkid'
                        placeholder='Pilih Warehouse'
                        isDisabled
                        className='basic-single'
                        options={listWarehouse?.map((item: OptionSelect) => ({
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
                            borderColor: emptyField.includes('warehouse_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || '',
                            'warehouse_pkid',
                          )
                        }
                        value={
                          form.warehouse_pkid
                            ? {
                                value: form.warehouse_pkid ?? '',
                                label:
                                  listWarehouse?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.warehouse_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='start_date'>
                        {t('form_mf_production_order_start_date')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        // value={date1}
                        id='start_date'
                        name='start_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d-H:i:S',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date => handleOnChange(date[0], 'start_date')}
                        value={form.start_date || ''}
                        style={{
                          borderColor: emptyField.includes('start_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='end_date'>
                        {t('form_mf_production_order_end_date')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        // value={date1}
                        id='end_date'
                        name='end_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          dateFormat: 'Y-m-d-H:i:S',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date => handleOnChange(date[0], 'end_date')}
                        value={form.end_date || ''}
                        style={{
                          borderColor: emptyField.includes('end_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='status'>
                        {t('form_mf_production_order_status')}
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
                          handleOnChange(selectedOption?.value || '', 'status')
                        }
                        value={
                          form.status
                            ? {
                                value: form.status ?? '',
                                label:
                                  listStatus?.find(
                                    (item: OptionSelect) =>
                                      item.value === form.status,
                                  )?.label ?? '',
                              }
                            : null
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='quantity'>
                        {t('form_mf_production_order_quantity')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <QuantityInput
                        quantityUnit='kg'
                        isDisabled={true}
                        value={form.quantity?.toString() ?? ''}
                        isError={emptyField.includes('quantity')}
                        onChange={e =>
                          handleOnChange(e.target.value, 'quantity')
                        }
                        placeholder='Masukkan Quantity'
                      />
                    </div>
                  </div>
                  <div>
                    <label htmlFor='description'>
                      {t('form_mf_production_order_description')}
                    </label>
                    <textarea
                      id='description'
                      name='description'
                      className='form-input'
                      value={form.description ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'description')
                      }
                    />
                  </div>
                  <div>
                    <div className='w-full bg-red-200'>
                      <button
                        onClick={handleOpenPredict}
                        type='button'
                        className='btn btn-primary w-full'
                        disabled={!form.item_pkid || !form.quantity}
                      >
                        Prediksi Penjadwalan Produksi
                      </button>
                    </div>
                    <PredictTimeline
                      data={listPredict}
                      modal={openModalPredict}
                      setModal={setOpenModalPredict}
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

export default ModalProductionOrder;
