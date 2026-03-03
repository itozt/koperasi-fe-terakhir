import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import { Fragment, useEffect, useState } from 'react';
import Flatpickr from 'react-flatpickr';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { useCreateInventoryReceive } from '@/hooks/inventory/inventory_receive/useCreateInventoryReceive';
import { useGetInventoryReceiveByPkid } from '@/hooks/inventory/inventory_receive/useGetInventoryReceiveByPkid';
import { useUpdateInventoryReceive } from '@/hooks/inventory/inventory_receive/useUpdateInventoryReceive';
import { useGetAllItem } from '@/hooks/inventory/items/item/useGetAllItem';
import { useGetAllWarehouseByDropdown } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouseByDropdown';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';
import { usePurchaseOrderForDropdown } from '@/hooks/purchasing/purchase_order/usePurchaseOrderForDropdown';
import { useGetSupplierForDropdown } from '@/hooks/purchasing/supplier/useGetSupplierForDropdown';
import { useGetCustomerForDropdown } from '@/hooks/sales/customer/useGetCustomerForDropdown';
import { useGetSalesOrderByPkid } from '@/hooks/sales/sales_order/useGetSalesOrderByPkid';
import { useSalesOrderForDropdown } from '@/hooks/sales/sales_order/useSalesOrderForDropdown';

import QuantityInput from '@/components/commons/quantity-input';

import { IRootState } from '@/store';

import {
  receiveStatus,
  receiveType,
} from '@/helpers/utils/inventory/inventory_receive_item';
import {
  inventoryReceiveItemDetailInitialState,
  InventoryReceiveItemDetailProperty,
  inventoryReceiveItemInitialState,
} from '@/helpers/utils/inventory/inventory_receive_item';
import { PurchaseOrderDetailProperty } from '@/helpers/utils/purchasing/purchase_order';
import { SalesOrderDetailProperty } from '@/helpers/utils/sales/sales';

interface IModalNewReceiveItemProps {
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
// interface CustomePurchaseOrderDetailProperty{
//   item_pkid: string | number;
//   item_quantity: string | number;
//   item_accepted_quantity: string | number;
//   item_rejected_quantity: string | number;
//   expiry_date: string | Date | null;
//   notes: string;
//   unit: string;
// }
const ModalNewReceiveItem = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalNewReceiveItemProps) => {
  const { t } = getTranslation();
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(inventoryReceiveItemInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [selectedReferenceNumber, setSelectedReferenceNumber] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [enabledPurchasedOrder, setEnabledPurchasedOrder] = useState(false);
  const [enabledSalesOrder, setEnabledSalesOrder] = useState(false);
  const [enabledPurchaseOrderDetail, setEnabledPurchaseOrderDetail] =
    useState(false);
  const [enabledSalesOrderDetail, setEnabledSalesOrderDetail] = useState(false);
  const [receiveDetail, setReceiveDetail] = useState<
    InventoryReceiveItemDetailProperty[]
  >(inventoryReceiveItemDetailInitialState);

  const { mutateAsync: createInventoryReceive } = useCreateInventoryReceive();
  const { mutateAsync: updateInventoryReceive } = useUpdateInventoryReceive();
  const { data: listSupplier } = useGetSupplierForDropdown();
  const { data: listCustomer } = useGetCustomerForDropdown();
  const { data: listWarehouse } = useGetAllWarehouseByDropdown();
  const { data: listItem } = useGetAllItem();
  const { data: listPurchaseOrder } = usePurchaseOrderForDropdown(
    enabledPurchasedOrder,
  );
  const { data: listSalesOrder } = useSalesOrderForDropdown(enabledSalesOrder);
  const {
    data: purchaseOrderDetailData,
    isLoading: isLoadingPurchaseOrderDetail,
  } = useGetPurchaseOrderByPkid(
    selectedReferenceNumber,
    enabledPurchaseOrderDetail,
  );
  const { data: salesOrderDetailData, isLoading: isLoadingSalesOrderDetail } =
    useGetSalesOrderByPkid(selectedReferenceNumber, enabledSalesOrderDetail);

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
      // setReceiveDetail(inventoryReceiveDataDetail.receiveDetails);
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
    if (form.type === 'purchase') {
      setEnabledPurchasedOrder(true);
      setEnabledSalesOrder(false);
    }
    if (form.type === 'sales') {
      setEnabledSalesOrder(true);
      setEnabledPurchasedOrder(false);
    }
  }, [
    form.type,
    form.reference_number,
    setEnabledPurchasedOrder,
    setEnabledSalesOrder,
    form,
  ]);

  useEffect(() => {
    if (form.type === 'purchase' && selectedReferenceNumber) {
      setEnabledPurchaseOrderDetail(true);
      setEnabledSalesOrderDetail(false);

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
    form.type,
    isLoadingPurchaseOrderDetail,
    purchaseOrderDetailData,
    selectedReferenceNumber,
  ]);
  useEffect(() => {
    if (form.type === 'sales' && selectedReferenceNumber) {
      setEnabledSalesOrderDetail(true);
      setEnabledPurchaseOrderDetail(false);

      if (salesOrderDetailData && !isLoadingSalesOrderDetail) {
        setReceiveDetail(
          salesOrderDetailData.salesOrderDetails.map(
            (item: SalesOrderDetailProperty) => ({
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
          customer_pkid: salesOrderDetailData.customer_pkid,
        }));
      }
    }
  }, [
    form.type,
    isLoadingSalesOrderDetail,
    salesOrderDetailData,
    selectedReferenceNumber,
  ]);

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
      'customer_pkid',
      'supplier_pkid',
      'pkid',
      'code',
      'status',
      'tenant_id',
      'total_quantity',
      'total_accepted_quantity',
      'total_rejected_quantity',
      'description',
    ];
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    if (temp.type === 'production') {
      requiredData.push('customer_pkid');
      requiredData.push('supplier_pkid');
    }

    if (temp.type === 'sales') {
      requiredData.push('customer_pkid');
    }

    if (temp.type === 'purchase') {
      requiredData.push('supplier_pkid');
    }

    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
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
  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      toast.error('Please fill all mandatory field');
    } else {
      const confirmed = window.confirm('Are you sure you want to save?');
      if (confirmed) {
          try {
            if (modalEdit) {
              const tempForm = { ...form, receiveDetails: receiveDetail };

              await updateInventoryReceive({
                pkid: pkid,
                data: tempForm,
              });
              setModalEdit(false);
            }
            if (modal) {
              const inputForm = { ...form, receiveDetails: receiveDetail };

              await createInventoryReceive(inputForm);
              setModal(false);
            }
            setForm(inventoryReceiveItemInitialState);
            setEmptyField([]);
            toast.success('Your asset has been saved.');
            refetch();
          } catch {
            toast.error('Something went wrong');
          }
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
    if (name === 'type') {
      if (value === 'purchase') {
        form.is_rejected = false;
        form.customer_pkid = null;
      } else if (value === 'sales') {
        form.is_rejected = true;
        form.supplier_pkid = null;
      } else {
        form.is_rejected = false;
        form.supplier_pkid = null;
        form.customer_pkid = null;
      }
      form.reference_number = null;
      setReceiveDetail(inventoryReceiveItemDetailInitialState);
      setSelectedReferenceNumber(0);
      setEnabledSalesOrderDetail(false);
      setEnabledPurchaseOrderDetail(false);
    }

    if (name === 'reference_number') {
      setSelectedReferenceNumber((value ?? 0) as number);
      value = code ?? '';
    }

    setForm({ ...form, [name]: value });
  };
  const handleCancel = () => {
    if (
      JSON.stringify(form) === JSON.stringify(inventoryReceiveItemInitialState)
    ) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(inventoryReceiveItemInitialState);
      setEmptyField([]);
      setReceiveDetail(inventoryReceiveItemDetailInitialState);
    } else {
      const confirmed = window.confirm('Are you sure you want to discard?');
      if (confirmed) {
          try {
            if (modalEdit) {
              setModalEdit(false);
            }
            if (modal) {
              setModal(false);
            }
            setForm(inventoryReceiveItemInitialState);
            setEmptyField([]);
            setReceiveDetail(inventoryReceiveItemDetailInitialState);
          } catch {
            toast.error('Something went wrong');
          }
      }
    }
  };

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(inventoryReceiveItemInitialState);
      setReceiveDetail(inventoryReceiveItemDetailInitialState);
    }
    if (modal) {
      setModal(false);
    }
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

  return (
    <div>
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
              <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black sm:w-11/12 md:w-10/12 lg:w-8/12'>
                <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                  <h5 className='text-lg font-bold'>
                    {modal ? 'New' : 'Edit'} {t('inventory_receives')}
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
                        <label htmlFor='type'>
                          Receive Type <span style={{ color: 'red' }}>*</span>
                        </label>
                        <Select
                          id='type'
                          classNamePrefix='react-select'
                          placeholder='Choose Receive Type'
                          options={receiveType}
                          isSearchable={true}
                          isClearable={true}
                          className='basic-single'
                          onChange={(selectedOption: SelectedOption | null) =>
                            handleOnChange(
                              selectedOption?.value || null,
                              'type',
                            )
                          }
                          isDisabled={modalEdit}
                          value={
                            form.type
                              ? {
                                  value: form.type ?? '',
                                  label:
                                    receiveType.find(
                                      (item: { value: string }) =>
                                        item.value === form.type,
                                    )?.label ?? '',
                                }
                              : null
                          }
                          menuPortalTarget={document.body}
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('type')
                                ? 'red'
                                : '',
                              zIndex: 9999,
                            }),
                            menuPortal: provided => ({
                              ...provided,
                              zIndex: 9999,
                            }),
                          }}
                        />
                      </div>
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
                                        item.pkid === form.warehouse_pkid,
                                    )?.name ?? '',
                                }
                              : null
                          }
                          menuPortalTarget={document.body}
                          styles={{
                            control: provided => ({
                              ...provided,
                              borderColor: emptyField.includes('warehouse_pkid')
                                ? 'red'
                                : '',
                              zIndex: 9999,
                            }),
                            menuPortal: provided => ({
                              ...provided,
                              zIndex: 9999,
                            }),
                          }}
                        />
                      </div>
                    </div>
                    <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                      {form.type && (
                        <div>
                          <label htmlFor='reference_number'>
                            Reference Number{' '}
                            {form.type === 'sales'
                              ? 'Sales Order'
                              : 'Purchase Order'}
                            <span style={{ color: 'red' }}>*</span>
                          </label>
                          {form.type === 'purchase' ? (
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
                              menuPortalTarget={document.body}
                              onChange={(
                                selectedOption: SelectedOption | null,
                              ) =>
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
                                      label:
                                        listPurchaseOrder?.find(
                                          (item: OptionSelect) =>
                                            item.code === form.reference_number,
                                        )?.code ?? '',
                                    }
                                  : null
                              }
                              styles={{
                                control: provided => ({
                                  ...provided,
                                  borderColor: emptyField.includes(
                                    'reference_number',
                                  )
                                    ? 'red'
                                    : '',
                                  zIndex: 9999,
                                }),
                                menuPortal: provided => ({
                                  ...provided,
                                  zIndex: 9999,
                                }),
                              }}
                            />
                          ) : form.type === 'sales' ? (
                            <Select
                              id='reference_number'
                              classNamePrefix='react-select'
                              placeholder='Choose Reference Number'
                              options={listSalesOrder?.map(
                                (item: OptionSelect) => ({
                                  value: item.pkid,
                                  label: item.code,
                                }),
                              )}
                              isDisabled={modalEdit}
                              isSearchable={true}
                              isClearable={false}
                              className='basic-single'
                              menuPortalTarget={document.body}
                              onChange={(
                                selectedOption: SelectedOption | null,
                              ) =>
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
                                      label:
                                        listSalesOrder?.find(
                                          (item: OptionSelect) =>
                                            item.code === form.reference_number,
                                        )?.code ?? '',
                                    }
                                  : null
                              }
                              styles={{
                                control: provided => ({
                                  ...provided,
                                  borderColor: emptyField.includes(
                                    'reference_number',
                                  )
                                    ? 'red'
                                    : '',
                                  zIndex: 9999,
                                }),
                                menuPortal: provided => ({
                                  ...provided,
                                  zIndex: 9999,
                                }),
                              }}
                            />
                          ) : form.type === 'production' ? (
                            <Select
                              id='reference_number'
                              classNamePrefix='react-select'
                              placeholder='Choose Reference Number'
                              options={listSalesOrder?.map(
                                (item: OptionSelect) => ({
                                  value: item.pkid,
                                  label: item.code,
                                }),
                              )}
                              isSearchable={true}
                              isClearable={true}
                              className='basic-single'
                              menuPortalTarget={document.body}
                              onChange={(
                                selectedOption: SelectedOption | null,
                              ) =>
                                handleOnChange(
                                  selectedOption?.value || null,
                                  'reference_number',
                                )
                              }
                              value={
                                form.reference_number
                                  ? {
                                      value: form.reference_number ?? '',
                                      label:
                                        listSalesOrder?.find(
                                          (item: OptionSelect) =>
                                            item.code === form.reference_number,
                                        )?.code ?? '',
                                    }
                                  : null
                              }
                              styles={{
                                control: provided => ({
                                  ...provided,
                                  borderColor: emptyField.includes(
                                    'reference_number',
                                  )
                                    ? 'red'
                                    : '',
                                  zIndex: 9999,
                                }),
                                menuPortal: provided => ({
                                  ...provided,
                                  zIndex: 9999,
                                }),
                              }}
                            />
                          ) : null}
                        </div>
                      )}
                      <div>
                        <label htmlFor='received_date'>
                          Received Date
                          <span style={{ color: 'red' }}>*</span>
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
                      {form.type === 'sales' && (
                        <div>
                          <label htmlFor='customer_pkid'>Customer</label>
                          <Select
                            id='customer_pkid'
                            classNamePrefix='react-select'
                            placeholder='Choose Customer'
                            options={listCustomer?.map(
                              (item: OptionSelect) => ({
                                value: item.pkid,
                                label: item.name,
                              }),
                            )}
                            isDisabled
                            isSearchable={true}
                            isClearable={false}
                            className='basic-single'
                            menuPortalTarget={document.body}
                            onChange={(selectedOption: SelectedOption | null) =>
                              handleOnChange(
                                selectedOption?.value || null,
                                'customer_pkid',
                              )
                            }
                            value={
                              form.customer_pkid
                                ? {
                                    value: form.customer_pkid ?? '',
                                    label:
                                      listCustomer?.find(
                                        (item: OptionSelect) =>
                                          item.pkid === form.customer_pkid,
                                      )?.name ?? '',
                                  }
                                : null
                            }
                            styles={{
                              control: provided => ({
                                ...provided,
                                borderColor: emptyField.includes(
                                  'customer_pkid',
                                )
                                  ? 'red'
                                  : '',
                                zIndex: 9999,
                              }),
                              menuPortal: provided => ({
                                ...provided,
                                zIndex: 9999,
                              }),
                            }}
                          />
                        </div>
                      )}
                      {form.type === 'purchase' && (
                        <div>
                          <label htmlFor='supplier_pkid'>Supplier</label>
                          <Select
                            id='supplier_pkid'
                            classNamePrefix='react-select'
                            placeholder='Choose Supplier'
                            options={listSupplier?.map(
                              (item: OptionSelect) => ({
                                value: item.pkid,
                                label: item.name,
                              }),
                            )}
                            isDisabled={modalEdit}
                            isSearchable={true}
                            isClearable={false}
                            className='basic-single'
                            menuPortalTarget={document.body}
                            onChange={(selectedOption: SelectedOption | null) =>
                              handleOnChange(
                                selectedOption?.value || null,
                                'supplier_pkid',
                              )
                            }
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
                                borderColor: emptyField.includes(
                                  'supplier_pkid',
                                )
                                  ? 'red'
                                  : '',
                                zIndex: 9999,
                              }),
                              menuPortal: provided => ({
                                ...provided,
                                zIndex: 9999,
                              }),
                            }}
                          />
                        </div>
                      )}
                      {modalEdit && (
                        <div>
                          <label htmlFor='status'>
                            Receive Status{' '}
                            <span style={{ color: 'red' }}>*</span>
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
                            isDisabled={!modalEdit}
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
                            menuPortalTarget={document.body}
                            styles={{
                              control: provided => ({
                                ...provided,
                                borderColor: emptyField.includes('status')
                                  ? 'red'
                                  : '',
                                zIndex: 9999,
                              }),
                              menuPortal: provided => ({
                                ...provided,
                                zIndex: 9999,
                              }),
                            }}
                          />
                        </div>
                      )}
                    </div>
                    <div>
                      <label className='flex cursor-pointer items-center'>
                        <span className='text-white-dark mr-2'>
                          Does it has reject item ?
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
                      <label
                        className='text-center text-xl'
                        htmlFor='list_item'
                      >
                        List Item
                      </label>

                      <div className='mt-2 w-full'>
                        {/* Scrollable container dengan border */}
                        <div className='rounded-xl border bg-gray-50 p-3 dark:border-[#2c3b50] dark:bg-[#1b293b]'>
                          <div className='max-h-[500px] overflow-y-auto pr-2'>
                            <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                              {receiveDetail.map((item, index) => (
                                <div
                                  key={index}
                                  className='rounded-lg border bg-white p-4 shadow-sm dark:border-[#17263c] dark:bg-[#121c2c]'
                                >
                                  {/* Index Number */}
                                  <div className='mb-2 text-sm font-semibold text-gray-600 dark:text-gray-300'>
                                    #{index + 1}
                                  </div>

                                  {/* Item Name */}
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

                                  {/* Grid for inputs */}
                                  <div className='grid grid-cols-1 gap-3 sm:grid-cols-2'>
                                    {/* Total Quantity */}
                                    <div>
                                      <p className='mb-1 text-xs font-medium text-gray-500'>
                                        Total Quantity
                                      </p>
                                      <QuantityInput
                                        quantityUnit={item.unit ?? ''}
                                        isDisabled
                                        placeholder='Weight'
                                        value={
                                          item.item_quantity?.toString() ?? ''
                                        }
                                      />
                                    </div>

                                    {/* Accepted Quantity */}
                                    <div>
                                      <p className='mb-1 text-xs font-medium text-gray-500'>
                                        Accepted Quantity
                                      </p>
                                      <QuantityInput
                                        quantityUnit={item.unit ?? ''}
                                        placeholder='Quantity Accept'
                                        max={form?.total_quantity ?? 0}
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

                                    {/* Rejected Quantity */}
                                    <div>
                                      <p className='mb-1 text-xs font-medium text-gray-500'>
                                        Rejected Quantity
                                      </p>
                                      <QuantityInput
                                        quantityUnit={item.unit ?? ''}
                                        placeholder='Quantity Reject'
                                        isDisabled={form?.is_rejected ?? false}
                                        max={form?.total_quantity ?? 0}
                                        value={
                                          item.item_rejected_quantity?.toString() ??
                                          '0'
                                        }
                                        onChange={e =>
                                          handleOnChangeInventoryReceiveDetail(
                                            e.target.value.replace(/\D/g, ''),
                                            'item_rejected_quantity',
                                            index,
                                          )
                                        }
                                      />
                                    </div>

                                    {/* Expiry Date */}
                                    <div>
                                      <p className='mb-1 text-xs font-medium text-gray-500'>
                                        Expiry Date
                                      </p>
                                      <Flatpickr
                                        id={`expiry_date-${index}`}
                                        name={`expiry_date-${index}`}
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
                                        style={{
                                          borderColor: emptyField.includes(
                                            'expiry_date',
                                          )
                                            ? 'red'
                                            : '',
                                        }}
                                      />
                                    </div>

                                    {/* Notes */}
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
                                        style={{
                                          borderColor: emptyField.includes(
                                            'notes',
                                          )
                                            ? 'red'
                                            : '',
                                        }}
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
    </div>
  );
};

export default ModalNewReceiveItem;
