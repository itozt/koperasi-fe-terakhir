import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetItemByCategory } from '@/hooks/inventory/items/item/useGetItemByCategory';
import { useGetAllWarehouseByDropdown } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouseByDropdown';
import { useCreateProductionRequest } from '@/hooks/manufacturing/production_request/useCreateProductionRequest';
import { useGetProductionRequestByPkid } from '@/hooks/manufacturing/production_request/useGetProductionRequestByPkid';
import { useUpdateProductionRequest } from '@/hooks/manufacturing/production_request/useUpdateProductionRequest';
import { useSalesOrderForDropdown } from '@/hooks/sales/sales_order/useSalesOrderForDropdown';

import PredictTimeline from '@/components/apps/manufacturing/production/production_request/_components/timeline';
import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

// import { useGetPredictProduction } from '@/hooks/scheduling/manufacture_scheduling/useGetPredictProduction';
import { productionRequestInitialState } from '@/helpers/utils/manufacturing/production_request';
import { PredictResultProperty } from '@/helpers/utils/scheduling/predict';
interface OptionSelect {
  pkid: string | number;
  name: string | number;
  code: string;
}

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}
const productiontypeOptions = [
  { value: 'make_to_stock', label: 'Make To Stock' },
  { value: 'make_to_order', label: 'Make To Order' },
];
interface IModalRegisterProductionRequestProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalProductionRequest = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterProductionRequestProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const { mutateAsync: createProductionRequest } = useCreateProductionRequest();
  const { mutateAsync: updateProductionRequest } = useUpdateProductionRequest();
  // const { mutateAsync: getPredictProduction } = useGetPredictProduction();
  const { data: listEndProducts } = useGetItemByCategory(1);
  const { data: listWarehouse } = useGetAllWarehouseByDropdown();
  const { data: salesOrderDropdown } = useSalesOrderForDropdown();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(productionRequestInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [openModalPredict, setOpenModalPredict] = useState(false);
  const [productionType, setProductionType] = useState<string>('make_to_stock');
  const [listPredict, _setListPredict] = useState<PredictResultProperty[]>([]);
  const [unit, setUnit] = useState('');
  const {
    data: productionRequestDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetProductionRequestByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (productionRequestDetail && modalEdit) {
      setForm(productionRequestDetail);
    }
  }, [productionRequestDetail, modalEdit]);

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
      'sales_order_pkid',
      'status',
      'end_date',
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
    if (name.includes('start') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      value = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
    } else if (name === 'item_pkid') {
      setUnit(
        listEndProducts?.find((item: OptionSelect) => item.pkid === value)?.unit
          .code ?? '',
      );
    }

    setForm({ ...form, [name]: value });
  };
  const handleCancel = () => {
    if (
      JSON.stringify(form) === JSON.stringify(productionRequestInitialState)
    ) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(productionRequestInitialState);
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
            setForm(productionRequestInitialState);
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
            delete (form as unknown as { status?: number }).status;
            delete (form as unknown as { sales_order_pkid?: number })
              .sales_order_pkid;
            if (modalEdit) {
              await updateProductionRequest({
                pkid: pkid,
                data: form,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createProductionRequest(form);
              setModal(false);
            }
            setForm(productionRequestInitialState);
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
      setForm(productionRequestInitialState);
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
                  {modal ? 'New' : 'Edit'} Production Request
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
                      <label htmlFor='item_pkid'>
                        {t('form_mf_production_request_item_name')}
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
                        {t('form_mf_production_request_warehouse_name')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='warehouse_pkid'
                        name='warehouse_pkid'
                        placeholder='Pilih Warehouse'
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
                        {t('form_mf_production_request_start_date')}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        // value={date1}
                        id='start_date'
                        name='start_date'
                        placeholder='Pilih Tanggal'
                        options={{
                          enableTime: true,
                          dateFormat: 'Y-m-d',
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
                    <div
                      className={`${
                        productionType == 'make_to_order'
                          ? 'grid grid-cols-2 gap-4'
                          : ''
                      }`}
                    >
                      <span data-tooltip-id='is_auto_generate'>
                        <div>
                          <label htmlFor='productionType'>
                            {t('form_mf_production_request_production_type')}
                            <span style={{ color: 'red' }}>*</span>
                          </label>
                          <Select
                            id='productionType'
                            placeholder='Pilih Tipe Produksi'
                            name='productionType'
                            className='basic-single'
                            options={productiontypeOptions}
                            isSearchable={true}
                            isClearable={true}
                            onChange={(
                              selectedOption: SelectedOption | null,
                            ) => {
                              setProductionType(
                                selectedOption?.value as string,
                              );
                            }}
                            value={
                              productionType
                                ? {
                                    value: productionType ?? '',
                                    label:
                                      productiontypeOptions.find(
                                        item => item.value === productionType,
                                      )?.label ?? '',
                                  }
                                : null
                            }
                            styles={{
                              control: provided => ({
                                ...provided,
                                borderColor: emptyField.includes(
                                  'productionType',
                                )
                                  ? 'red'
                                  : '',
                              }),
                            }}
                          />
                        </div>
                      </span>
                      {productionType == 'make_to_order' && (
                        <div>
                          <label htmlFor='sales_order_pkid'>
                            {t('form_ar_sales_invoice_purchase_order_code')}{' '}
                            <span className='text-red-500'>*</span>
                          </label>
                          <Select
                            id='sales_order_pkid'
                            name='sales_order_pkid'
                            placeholder='Pilih Sales Order Code'
                            className='basic-single'
                            options={salesOrderDropdown?.map(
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
                                  'sales_order_pkid',
                                )
                                  ? 'red'
                                  : '',
                              }),
                            }}
                            onChange={(selectedOption: SelectedOption | null) =>
                              handleOnChange(
                                selectedOption?.value as string,
                                'sales_order_pkid',
                              )
                            }
                            isDisabled={modalEdit}
                            value={
                              form.sales_order_pkid
                                ? {
                                    value: form.sales_order_pkid ?? '',
                                    label:
                                      salesOrderDropdown?.find(
                                        (item: OptionSelect) =>
                                          item.pkid === form.sales_order_pkid,
                                      )?.code ?? '',
                                  }
                                : null
                            }
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div>
                    <label htmlFor='quantity'>
                      {t('form_mf_production_request_quantity')}
                      <span style={{ color: 'red' }}>*</span>
                    </label>
                    <QuantityInput
                      quantityUnit={unit ?? ''}
                      isDisabled={false}
                      placeholder='Quantity'
                      value={form.quantity?.toString() ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'quantity')}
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
                        {t(
                          'form_mf_production_request_predict_production_button',
                        )}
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

export default ModalProductionRequest;
