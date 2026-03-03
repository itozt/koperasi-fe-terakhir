'use client';

import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'sonner';

import { useCreateInventoryReceive } from '@/hooks/inventory/inventory_receive/useCreateInventoryReceive';
import { useGetInventoryReceiveByPkid } from '@/hooks/inventory/inventory_receive/useGetInventoryReceiveByPkid';
import { useUpdateInventoryReceive } from '@/hooks/inventory/inventory_receive/useUpdateInventoryReceive';
import { useGetAllItem } from '@/hooks/inventory/items/item/useGetAllItem';
import { useGetAllWarehouseByDropdown } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouseByDropdown';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';
import { usePurchaseOrderForDropdown } from '@/hooks/purchasing/purchase_order/usePurchaseOrderForDropdown';
import { useGetSupplierForDropdown } from '@/hooks/purchasing/supplier/useGetSupplierForDropdown';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import { receiveStatus } from '@/helpers/utils/inventory/inventory_receive_item';
import {
  inventoryReceiveItemDetailInitialState,
  InventoryReceiveItemDetailProperty,
  inventoryReceiveItemInitialState,
  InventoryReceiveItemProperty,
} from '@/helpers/utils/inventory/inventory_receive_item';
import { PurchaseOrderDetailProperty } from '@/helpers/utils/purchasing/purchase_order';

interface IModalGoodsReceiveProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

interface OptionSelect {
  pkid: string | number;
  name: string | number;
  code: string | number;
  number: string | number;
}

interface SelectedOption {
  value: string | number | null | undefined;
  label: string | number;
}

const ModalGoodsReceive = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalGoodsReceiveProps) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [form, setForm] = useState<InventoryReceiveItemProperty>({
    ...inventoryReceiveItemInitialState,
    type: 'purchase', // Fixed for Goods Receive
  });

  const [emptyField, setEmptyField] = useState<string[]>([]);
  const [selectedReferenceNumber, setSelectedReferenceNumber] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [enabledPurchaseOrderDetail, setEnabledPurchaseOrderDetail] =
    useState(false);
  const [receiveDetail, setReceiveDetail] = useState<
    InventoryReceiveItemDetailProperty[]
  >(inventoryReceiveItemDetailInitialState);

  const { mutateAsync: createInventoryReceive } = useCreateInventoryReceive();
  const { mutateAsync: updateInventoryReceive } = useUpdateInventoryReceive();
  const { data: listSupplier } = useGetSupplierForDropdown();
  const { data: listWarehouse } = useGetAllWarehouseByDropdown();
  const { data: listItem } = useGetAllItem();
  const { data: listPurchaseOrder } = usePurchaseOrderForDropdown(true);

  const {
    data: purchaseOrderDetailData,
    isLoading: isLoadingPurchaseOrderDetail,
  } = useGetPurchaseOrderByPkid(
    selectedReferenceNumber,
    enabledPurchaseOrderDetail,
  );

  const {
    data: inventoryReceiveDataDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetInventoryReceiveByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (inventoryReceiveDataDetail && modalEdit && !isLoading) {
      setForm(inventoryReceiveDataDetail);
      if (inventoryReceiveDataDetail.receiveDetails) {
        const tempReceiveDetail = inventoryReceiveDataDetail.receiveDetails.map(
          (item: InventoryReceiveItemDetailProperty) => ({
            ...item,
            unit: item.item?.unit?.symbol ?? '',
          }),
        );
        setReceiveDetail(tempReceiveDetail);
      }
    }
  }, [inventoryReceiveDataDetail, modalEdit, isLoading]);

  useEffect(() => {
    if (selectedReferenceNumber) {
      setEnabledPurchaseOrderDetail(true);

      if (purchaseOrderDetailData && !isLoadingPurchaseOrderDetail) {
        setReceiveDetail(
          purchaseOrderDetailData.purchaseOrderDetails.map(
            (item: PurchaseOrderDetailProperty) => ({
              item_pkid: item.item_pkid,
              item_quantity: item.quantity,
              item_accepted_quantity: Number(item.quantity),
              item_rejected_quantity: 0,
              expiry_date: null,
              notes: item.description,
              unit: item.item?.unit?.symbol ?? '',
            }),
          ),
        );
        setForm(prevForm => ({
          ...prevForm,
          supplier_pkid: purchaseOrderDetailData.supplier_pkid,
        }));
      }
    }
  }, [
    isLoadingPurchaseOrderDetail,
    purchaseOrderDetailData,
    selectedReferenceNumber,
  ]);

  const handleClose = () => {
    setModal(false);
    setModalEdit(false);
    setForm({
      ...inventoryReceiveItemInitialState,
      type: 'purchase',
    });
    setEmptyField([]);
    setReceiveDetail(inventoryReceiveItemDetailInitialState);
    setEnabled(false);
    setEnabledPurchaseOrderDetail(false);
    setSelectedReferenceNumber(0);
  };

  const mandatoryValidation = () => {
    const requiredField = [
      'type',
      'warehouse_pkid',
      'reference_number',
      'received_date',
      'supplier_pkid',
    ];
    const missingFields = requiredField.filter(field => {
      const value = form[field as keyof InventoryReceiveItemProperty];
      return (
        value === null || value === undefined || value === '' || value === 0
      );
    });

    if (missingFields.length > 0) {
      setEmptyField(missingFields);
      return false;
    }
    return true;
  };

  const handleCreate = async () => {
    const inputForm = { ...form, receiveDetails: receiveDetail };
    await createInventoryReceive(inputForm);
  };

  const handleUpdate = async () => {
    const tempForm = { ...form, receiveDetails: receiveDetail };
    await updateInventoryReceive({
      pkid: pkid,
      data: tempForm,
    });
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      toast.error('Please fill all mandatory fields');
      return;
    }

    const confirmed = window.confirm('Are you sure you want to save?');
      if (confirmed) {
        try {
          if (modalEdit) {
            await handleUpdate();
          } else {
            await handleCreate();
          }
          handleClose();
          toast.success('Goods receive has been saved.');
            refetch();
        } catch {
          toast.error('Something went wrong');
        }
      }
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
    code?: string,
  ) => {
    if (name.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      value = `${year}-${month}-${day}`;
    }

    if (name === 'reference_number') {
      setSelectedReferenceNumber((value ?? 0) as number);
      value = code ?? '';
    }

    setForm({ ...form, [name]: value });
  };

  const handleOnChangeInventoryReceiveDetail = (
    value: string | number | boolean | Date | null,
    key: string,
    index: number,
  ) => {
    const numericValue = Number(value);

    setReceiveDetail(prev =>
      prev.map((item, i) => {
        if (i !== index) return item;

        const updatedItem = { ...item, [key]: numericValue };

        if (key === 'item_accepted_quantity') {
          updatedItem.item_rejected_quantity =
            (item.item_quantity ?? 0) - numericValue;
        } else if (key === 'item_rejected_quantity') {
          updatedItem.item_accepted_quantity =
            (item.item_quantity ?? 0) - numericValue;
        }

        return updatedItem;
      }),
    );
  };

  const handleCancel = () => {
    if (
      JSON.stringify(form) ===
      JSON.stringify({ ...inventoryReceiveItemInitialState, type: 'purchase' })
    ) {
      handleClose();
    } else {
      const confirmed = window.confirm('Your data will not be saved!');
      if (confirmed) {
        handleClose();
      }
    }
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={handleClose}>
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
                  {modalEdit ? 'Edit Goods Receive' : 'New Goods Receive'}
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
                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div>
                      <label htmlFor='warehouse_pkid'>
                        Warehouse <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='warehouse_pkid'
                        placeholder='Choose Warehouse'
                        options={listWarehouse?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.name,
                        }))}
                        classNamePrefix='react-select'
                        isSearchable={true}
                        isClearable={true}
                        className='basic-single'
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || null,
                            'warehouse_pkid',
                          )
                        }
                        isDisabled={modalEdit}
                        value={
                          form.warehouse_pkid
                            ? {
                                value: form.warehouse_pkid ?? '',
                                label:
                                  listWarehouse?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === Number(form.warehouse_pkid),
                                  )?.name ?? '',
                              }
                            : null
                        }
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('warehouse_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='received_date'>
                        Received Date <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Flatpickr
                        id='received_date'
                        name='received_date'
                        placeholder='Choose Date'
                        options={{
                          dateFormat: 'Y-m-d',
                          position: isRtl ? 'auto right' : 'auto left',
                        }}
                        className='form-input'
                        onChange={date =>
                          handleOnChange(date[0], 'received_date')
                        }
                        value={form.received_date || ''}
                        style={{
                          borderColor: emptyField.includes('received_date')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                    <div>
                      <label htmlFor='reference_number'>
                        Reference Number (Purchase Order){' '}
                        <span style={{ color: 'red' }}>*</span>
                      </label>
                      <Select
                        id='reference_number'
                        classNamePrefix='react-select'
                        placeholder='Choose Reference Number'
                        options={listPurchaseOrder?.map(
                          (item: OptionSelect) => ({
                            value: item.pkid,
                            label: item.code,
                            code: item.code,
                          }),
                        )}
                        isDisabled={modalEdit}
                        isSearchable={true}
                        isClearable={false}
                        className='basic-single'
                        onChange={(selectedOption: SelectedOption | null) =>
                          handleOnChange(
                            selectedOption?.value || null,
                            'reference_number',
                            selectedOption?.label as string,
                          )
                        }
                        value={
                          form.reference_number
                            ? {
                                value: form.reference_number ?? '',
                                label: form.reference_number,
                              }
                            : null
                        }
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('reference_number')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='supplier_pkid'>Supplier</label>
                      <Select
                        id='supplier_pkid'
                        classNamePrefix='react-select'
                        placeholder='Choose Supplier'
                        options={listSupplier?.map((item: OptionSelect) => ({
                          value: item.pkid,
                          label: item.name,
                        }))}
                        isDisabled
                        className='basic-single'
                        value={
                          form.supplier_pkid
                            ? {
                                value: form.supplier_pkid ?? '',
                                label:
                                  listSupplier?.find(
                                    (item: OptionSelect) =>
                                      item.pkid === form.supplier_pkid,
                                  )?.name ?? '',
                              }
                            : null
                        }
                        styles={{
                          control: provided => ({
                            ...provided,
                            borderColor: emptyField.includes('supplier_pkid')
                              ? 'red'
                              : '',
                          }),
                        }}
                      />
                    </div>
                  </div>
                  {modalEdit && (
                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                      <div>
                        <label htmlFor='status'>
                          Receive Status <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Select
                          id='status'
                          classNamePrefix='react-select'
                          placeholder='Choose Receive Status'
                          options={receiveStatus}
                          isSearchable={true}
                          isClearable={true}
                          className='basic-single'
                          onChange={(selectedOption: SelectedOption | null) =>
                            handleOnChange(
                              selectedOption?.value || null,
                              'status',
                            )
                          }
                          value={
                            form.status
                              ? {
                                  value: form.status ?? '',
                                  label:
                                    receiveStatus.find(
                                      (item: { value: string }) =>
                                        item.value === form.status,
                                    )?.label ?? '',
                                }
                              : null
                          }
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('status')
                                ? 'red'
                                : '',
                            }),
                          }}
                        />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className='flex cursor-pointer items-center'>
                      <span className='text-white-dark mr-2'>
                        Does it have reject item?
                      </span>
                      <input
                        id='is_rejected'
                        type='checkbox'
                        className='form-checkbox'
                        onChange={e =>
                          handleOnChange(e.target.checked, 'is_rejected')
                        }
                        checked={form.is_rejected || false}
                      />
                    </label>
                  </div>
                  <div>
                    <label className='text-center text-xl' htmlFor='list_item'>
                      List Items
                    </label>
                    <div className='mt-2 w-full'>
                      <div className='rounded-xl border bg-gray-50 p-3 dark:border-[#2c3b50] dark:bg-[#1b293b]'>
                        <div className='max-h-[500px] overflow-y-auto pr-2'>
                          <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                            {receiveDetail.map((item, index) => (
                              <div
                                key={index}
                                className='rounded-lg border bg-white p-4 shadow-sm dark:border-[#17263c] dark:bg-[#121c2c]'
                              >
                                <div className='mb-2 text-sm font-semibold text-gray-600 dark:text-gray-300'>
                                  #{index + 1}
                                </div>
                                <div className='mb-3'>
                                  <p className='text-xs font-medium text-gray-500'>
                                    Item Name
                                  </p>
                                  <p className='text-sm font-semibold'>
                                    {listItem?.find(
                                      (i: OptionSelect) =>
                                        i.pkid === item.item_pkid,
                                    )?.name || '-'}
                                  </p>
                                </div>
                                <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                                  <div>
                                    <p className='mb-1 text-xs font-medium text-gray-500'>
                                      Total Quantity
                                    </p>
                                    <QuantityInput
                                      quantityUnit={item.unit ?? ''}
                                      isDisabled
                                      value={
                                        item.item_quantity?.toString() ?? ''
                                      }
                                    />
                                  </div>
                                  <div>
                                    <p className='mb-1 text-xs font-medium text-gray-500'>
                                      Accepted Quantity
                                    </p>
                                    <QuantityInput
                                      quantityUnit={item.unit ?? ''}
                                      placeholder='Quantity Accept'
                                      value={
                                        item.item_accepted_quantity?.toString() ??
                                        '0'
                                      }
                                      isDisabled={form?.is_rejected ?? false}
                                      onChange={e =>
                                        handleOnChangeInventoryReceiveDetail(
                                          e.target.value.replace(/\D/g, ''),
                                          'item_accepted_quantity',
                                          index,
                                        )
                                      }
                                    />
                                  </div>
                                  <div>
                                    <p className='mb-1 text-xs font-medium text-gray-500'>
                                      Rejected Quantity
                                    </p>
                                    <QuantityInput
                                      quantityUnit={item.unit ?? ''}
                                      placeholder='Quantity Reject'
                                      value={
                                        item.item_rejected_quantity?.toString() ??
                                        '0'
                                      }
                                      isDisabled={form?.is_rejected ?? false}
                                      onChange={e =>
                                        handleOnChangeInventoryReceiveDetail(
                                          e.target.value.replace(/\D/g, ''),
                                          'item_rejected_quantity',
                                          index,
                                        )
                                      }
                                    />
                                  </div>
                                  <div>
                                    <p className='mb-1 text-xs font-medium text-gray-500'>
                                      Expiry Date
                                    </p>
                                    <Flatpickr
                                      placeholder='Choose Date'
                                      options={{
                                        dateFormat: 'Y-m-d',
                                        position: isRtl
                                          ? 'auto right'
                                          : 'auto left',
                                      }}
                                      className='form-input'
                                      onChange={date =>
                                        handleOnChangeInventoryReceiveDetail(
                                          date[0],
                                          'expiry_date',
                                          index,
                                        )
                                      }
                                      value={item.expiry_date || ''}
                                    />
                                  </div>
                                  <div className='sm:col-span-2'>
                                    <p className='mb-1 text-xs font-medium text-gray-500'>
                                      Notes
                                    </p>
                                    <input
                                      type='text'
                                      className='form-input w-full'
                                      placeholder='Notes'
                                      value={item.notes || ''}
                                      onChange={e =>
                                        handleOnChangeInventoryReceiveDetail(
                                          e.target.value,
                                          'notes',
                                          index,
                                        )
                                      }
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <label htmlFor='description'>Description</label>
                    <textarea
                      id='description'
                      name='description'
                      rows={3}
                      className='form-textarea'
                      placeholder='Enter Description'
                      onChange={e =>
                        handleOnChange(String(e.target.value), 'description')
                      }
                      value={form.description || ''}
                    ></textarea>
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

export default ModalGoodsReceive;
