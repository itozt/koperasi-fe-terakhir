'use client';

import { Banknote, Calendar, FileText, Package, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreatePurchaseOrder } from '@/hooks/purchasing/purchase_order/useCreatePurchaseOrder';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';
import { useUpdatePurchaseOrder } from '@/hooks/purchasing/purchase_order/useUpdatePurchaseOrder';
import { useGetPurchaseRequestByPkid } from '@/hooks/purchasing/purchase_request/useGetPurchaseRequestByPkid';

import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import PurchaseOrderDetailDataComponent from '@/components/apps/purchasing/purchasing_order/_components/item-purchase-order';
import { EligiblePurchaseRequestCombobox } from '@/components/apps/purchasing/purchasing_request/_components/EligiblePurchaseRequestCombobox';
import { SupplierCombobox } from '@/components/apps/purchasing/purchasing_supplier/_components/SupplierCombobox';
import PriceInput from '@/components/commons/price-input';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import {
  deliveryStatus,
  orderStatus,
  paymentStatus,
  PurchaseOrderDetailProperty,
  purchaseOrderInitialState,
  PurchaseOrderProperty,
} from '@/helpers/utils/purchasing/purchase_order';
import { PurchaseRequestDetailProperty } from '@/helpers/utils/purchasing/purchase_request';

interface IModalPurchaseOrderProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalPurchaseOrder = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalPurchaseOrderProps) => {
  const { t } = getTranslation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  // Unified State
  const isOpen = modal || modalEdit;
  const isEditMode = modalEdit;

  const [form, setForm] = useState(purchaseOrderInitialState);
  const [purchaseOrderDetails, setPurchaseOrderDetails] = useState<
    PurchaseOrderDetailProperty[]
  >([]);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // States for fetching data
  const [enabledPO, setEnabledPO] = useState(false);
  const [enabledPR, setEnabledPR] = useState(false);
  const [selectedPRPkid, setSelectedPRPkid] = useState<number | null>(null);

  // UI Toggles
  const [isTaxIncluded, setIsTaxIncluded] = useState(false);
  const [isDiscountInclude, setIsDiscountInclude] = useState(false);
  const [isDeliveryCostInclude, setIsDeliveryCostInclude] = useState(false);
  const [discountMode, setDiscountMode] = useState<'percentage' | 'fixed'>(
    'percentage',
  );

  const [tempTotalAmount, setTempTotalAmount] = useState(0);

  // Mutations & Queries
  const { mutateAsync: createPurchaseOrder, isPending: isCreating } =
    useCreatePurchaseOrder();
  const { mutateAsync: updatePurchaseOrder, isPending: isUpdating } =
    useUpdatePurchaseOrder();
  const isPending = isCreating || isUpdating;

  // Fetch PO for Edit
  const {
    data: purchaseOrderData,
    isLoading,
    refetch: refetchPO,
  } = useGetPurchaseOrderByPkid(pkid, enabledPO);

  // Fetch PR details when selected
  const { data: purchaseRequestData, refetch: refetchPR } =
    useGetPurchaseRequestByPkid(selectedPRPkid ?? 0, enabledPR);

  const hasInvoice = (purchaseOrderData?.invoices?.length ?? 0) > 0;

  // Effect: Handle Edit Mode Initialization
  useEffect(() => {
    if (pkid && isEditMode && !isLoading) {
      setEnabledPO(true);
      refetchPO();
    }
  }, [pkid, isEditMode, isLoading, refetchPO]);

  // Effect: Populate Form from Fetched PO
  useEffect(() => {
    if (purchaseOrderData && isEditMode) {
      const mappedPkid =
        purchaseOrderData.currency_code === 'IDR'
          ? 50
          : purchaseOrderData.currency_pkid;

      setForm({
        ...purchaseOrderData,
        currency_pkid: mappedPkid,
        delivery_date: purchaseOrderData.delivery_date
          ? new Date(purchaseOrderData.delivery_date)
          : null,
        order_date: purchaseOrderData.order_date
          ? new Date(purchaseOrderData.order_date)
          : null,
      });
      setSelectedPRPkid(Number(purchaseOrderData.purchase_request_pkid));

      const details =
        purchaseOrderData.purchaseOrderDetails?.map(
          (item: PurchaseOrderDetailProperty) => ({
            ...item,
            item_pkid: item.item_pkid,
            unit: item.item?.unit?.symbol || item.unit || 'pcs',
            quantity: Number(item.quantity) || 0,
            price: Number(item.price_per_item || item.price) || 0,
            total_price: Number(item.total_price) || 0,
            currency_code:
              item.currency_code || purchaseOrderData.currency_code,
          }),
        ) || [];
      setPurchaseOrderDetails(details);
      setTempTotalAmount(Number(purchaseOrderData.sub_total) || 0);

      // Initialize Toggles
      const hasTax = Number(purchaseOrderData.tax_rate) > 0;
      const hasDiscount =
        Number(purchaseOrderData.discount_amount) > 0 ||
        Number(purchaseOrderData.discount_percentage) > 0;
      const hasDelivery =
        Number(
          purchaseOrderData.delivery_fee || purchaseOrderData.delivery_cost,
        ) > 0;

      setIsTaxIncluded(hasTax);
      setIsDiscountInclude(hasDiscount);
      setIsDeliveryCostInclude(hasDelivery);

      if (Number(purchaseOrderData.discount_percentage) > 0) {
        setDiscountMode('percentage');
      } else if (Number(purchaseOrderData.discount_amount) > 0) {
        setDiscountMode('fixed');
      }

      // Ensure delivery fee/cost is reflected in form
      if (!purchaseOrderData.delivery_cost && purchaseOrderData.delivery_fee) {
        setForm(prev => ({
          ...prev,
          delivery_cost: purchaseOrderData.delivery_fee,
        }));
      }
    }
  }, [purchaseOrderData, isEditMode]);

  // Effect: Recalculate Subtotal
  useEffect(() => {
    let subtotal = 0;
    purchaseOrderDetails.forEach(item => {
      subtotal += (Number(item.quantity) || 0) * (Number(item.price) || 0);
    });
    setTempTotalAmount(Math.round(subtotal * 100) / 100);
  }, [purchaseOrderDetails]);

  const subtotal = tempTotalAmount;
  const discountAmount = isDiscountInclude
    ? discountMode === 'percentage'
      ? (subtotal * Number(form.discount_percentage || 0)) / 100
      : Number(form.discount_amount || 0)
    : 0;
  const deliveryFee = isDeliveryCostInclude
    ? Number(form.delivery_fee || form.delivery_cost || 0)
    : 0;
  const taxAmount = isTaxIncluded
    ? ((subtotal - discountAmount) * Number(form.tax_rate || 0)) / 100
    : 0;
  const totalAmount =
    Math.round((subtotal - discountAmount + deliveryFee + taxAmount) * 100) /
    100;

  // Effect: Populate Items from PR when PR changes
  useEffect(() => {
    if (purchaseRequestData && enabledPR) {
      if (!isEditMode) {
        const newItems: PurchaseOrderDetailProperty[] =
          purchaseRequestData.purchaseRequestDetails?.map(
            (item: PurchaseRequestDetailProperty) => {
              const qty = Number(item.quantity) || 0;
              const price = Number(item.price_per_item) || 0;
              return {
                item_pkid: Number(item.item_pkid),
                quantity: qty,
                unit: item.item?.unit?.symbol || 'pcs',
                price: price,
                total_price: qty * price,
                description: item.description,
                currency_code: purchaseRequestData.currency_code || 'IDR',
              };
            },
          ) || [];
        setPurchaseOrderDetails(newItems);
        // Set metadata from PR
        setForm(prev => ({
          ...prev,
          currency_code:
            purchaseRequestData.currency_code || prev.currency_code,
          currency_pkid:
            purchaseRequestData.currency_code === 'IDR'
              ? 50
              : prev.currency_pkid,
          requested_date: purchaseRequestData.requested_date
            ? new Date(purchaseRequestData.requested_date)
            : prev.requested_date,
          description: purchaseRequestData.description || prev.description,
          order_date: new Date(),
        }));
      }
    }
  }, [purchaseRequestData, enabledPR, isEditMode]);

  const handlePurchaseRequestChange = (value: string | number) => {
    handleOnChange(value, 'purchase_request_pkid');
    setSelectedPRPkid(Number(value));
    setEnabledPR(true);
    refetchPR();
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    key: string,
  ) => {
    if (key.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      value = `${year}-${month}-${day}`;
    }

    if (key === 'currency_code') {
      setPurchaseOrderDetails(
        purchaseOrderDetails.map(item => ({
          ...item,
          currency_code: value as string,
        })),
      );
    }
    setForm({ ...form, [key]: value });
  };

  const handleOnChangeDetail = (
    value: string | number | boolean | Date | null | (string | number | null)[],
    key: string,
    index: number,
  ) => {
    setPurchaseOrderDetails(
      purchaseOrderDetails.map((item, i) => {
        if (i === index) {
          let updatedItem = { ...item, [key]: value };

          if (key === 'item_pkid' && Array.isArray(value) && value.length > 0) {
            const [item_pkid, unit, price] = value;
            updatedItem = {
              ...updatedItem,
              item_pkid: typeof item_pkid === 'number' ? item_pkid : null,
              unit: typeof unit === 'string' ? unit : null,
              price: Number(price) || 0,
            };
          }

          // Recalculate total_price whenever quantity or price (from item selection) changes
          updatedItem.total_price =
            (Number(updatedItem.quantity) || 0) *
            (Number(updatedItem.price) || 0);

          return updatedItem;
        }
        return item;
      }),
    );
  };

  const addItem = () => {
    const tempPurchaseOrderDetails = [...purchaseOrderDetails];
    const objectData = {
      item_pkid: null,
      quantity: 0,
      unit: 'pcs',
      price: 0,
      total_price: 0,
      description: '',
      currency_code: String(form.currency_code),
    };

    tempPurchaseOrderDetails.push(objectData);
    setPurchaseOrderDetails(tempPurchaseOrderDetails);
  };

  const deleteItem = (index: number) => {
    const tempPurchaseOrderDetails = [...purchaseOrderDetails];
    tempPurchaseOrderDetails.splice(index, 1);
    setPurchaseOrderDetails(tempPurchaseOrderDetails);
  };

  const mandatoryValidationCreate = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const requiredData = [
      'purchase_request_pkid',
      'supplier_pkid',
      'order_date',
      'currency_code',
    ];

    if (isTaxIncluded) {
      requiredData.push('tax_rate');
    }
    if (isDiscountInclude) {
      if (discountMode === 'percentage') {
        requiredData.push('discount_percentage');
      } else {
        requiredData.push('discount_amount');
      }
    }
    if (isDeliveryCostInclude) {
      requiredData.push('delivery_cost');
    }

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

  const mandatoryValidationUpdate = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const requiredData = [
      'supplier_pkid',
      'purchase_request_pkid',
      'order_date',
      'currency_code',
      'status',
    ];

    if (isTaxIncluded) {
      requiredData.push('tax_rate');
    }
    if (isDiscountInclude) {
      if (discountMode === 'percentage') {
        requiredData.push('discount_percentage');
      } else {
        requiredData.push('discount_amount');
      }
    }
    if (isDeliveryCostInclude) {
      requiredData.push('delivery_cost');
    }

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

  const handleClose = () => {
    if (isEditMode) setModalEdit(false);
    else setModal(false);
    setEmptyField([]);
    setEnabledPO(false);
    setEnabledPR(false);
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = isEditMode
      ? mandatoryValidationUpdate()
      : mandatoryValidationCreate();

    if (!isMandatoryEmpty) {
      toast.error('Please fill all mandatory fields.');
      return;
    }

    setShowConfirmDialog(true);
  };

  const confirmSubmit = async () => {
    setShowConfirmDialog(false);
    try {
      const subTotal = Number(tempTotalAmount);
      const discount = isDiscountInclude
        ? discountMode === 'percentage'
          ? (subTotal * Number(form.discount_percentage || 0)) / 100
          : Number(form.discount_amount || 0)
        : 0;
      const delivery = isDeliveryCostInclude
        ? Number(form.delivery_fee || form.delivery_cost || 0)
        : 0;
      const taxRate = isTaxIncluded ? Number(form.tax_rate ?? 0) : 0;
      const taxAmount = ((subTotal - discount) * taxRate) / 100;

      const calculatedTotal =
        Math.round((subTotal - discount + delivery + taxAmount) * 100) / 100;

      const mappedDetails = purchaseOrderDetails.map(item => ({
        pkid: item.pkid ? Number(item.pkid) : undefined,
        item_pkid: Number(item.item_pkid),
        quantity: Number(item.quantity),
        description: item.description,
        price_per_item: Number(item.price),
        total_price: Number(item.total_price),
        currency_code: item.currency_code || form.currency_code,
      }));

      const payload = {
        ...form,
        sub_total: subTotal,
        total_amount: calculatedTotal,
        tax_amount: taxAmount,
        tax_rate: taxRate,
        discount_amount: discount,
        delivery_cost: delivery,
        purchaseOrderDetails: mappedDetails,
      };

      // Remove backend-only fields or fields not suitable for DTO
      const {
        code: _code,
        pkid: _pkid,
        created_by: _cb,
        created_date: _cd,
        created_host: _ch,
        updated_by: _ub,
        updated_date: _ud,
        updated_host: _uh,
        is_deleted: _id,
        deleted_by: _db,
        deleted_date: _dd,
        deleted_host: _dh,
        invoices: _invoices,
        purchaseRequest: _pr,
        supplier: _sup,
        ...restPayload
      } = payload as unknown as Record<string, unknown>;

      if (isEditMode) {
        await updatePurchaseOrder({
          pkid: pkid,
          data: restPayload as unknown as PurchaseOrderProperty,
        });
      } else {
        await createPurchaseOrder(
          restPayload as unknown as PurchaseOrderProperty,
        );
      }

      handleClose();
      setForm(purchaseOrderInitialState);
      setPurchaseOrderDetails([]);
      setEmptyField([]);
      toast.success(
        isEditMode
          ? 'Purchase order updated successfully.'
          : 'Purchase order created successfully.',
      );
      refetch();
    } catch (error: unknown) {
      const axiosError = error as {
        response?: { data?: { message?: string } };
      };
      toast.error(
        axiosError.response?.data?.message || 'Something went wrong.',
      );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl'>
        <DialogHeader className='flex-none border-b border-stone-100 px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {isEditMode ? t('edit') : t('new')} {t('purchase_order')}
          </DialogTitle>
        </DialogHeader>

        <div className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'>
          {/* 1. Basic Information */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <User className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('basic_information')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-4'>
              {isEditMode && (
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='code'
                    className='text-xs font-bold uppercase tracking-wider text-stone-600'
                  >
                    {t('code')}
                  </Label>
                  <Input
                    value={form.code || ''}
                    readOnly
                    className='h-11 border-stone-300 bg-stone-50 font-bold text-stone-900 dark:border-stone-700 dark:text-stone-100'
                  />
                </div>
              )}

              {/* Purchase Request */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='purchase_request_pkid'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('purchase_request')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <EligiblePurchaseRequestCombobox
                  value={form.purchase_request_pkid}
                  onChange={handlePurchaseRequestChange}
                  error={emptyField.includes('purchase_request_pkid')}
                  disabled={isEditMode}
                  selectedCode={
                    purchaseOrderData?.purchaseRequest?.code ||
                    purchaseRequestData?.code
                  }
                  className='border-stone-300 dark:border-stone-700'
                />
              </div>

              {/* Supplier */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='supplier_pkid'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('supplier')} <span className='text-red-500'>*</span>
                </Label>
                <SupplierCombobox
                  value={Number(form.supplier_pkid) || 0}
                  onChange={val => handleOnChange(val, 'supplier_pkid')}
                  error={emptyField.includes('supplier_pkid')}
                  className='border-stone-300 dark:border-stone-700'
                />
              </div>

              {/* Currency */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='currency_code'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_currency_code')}
                  <span className='text-red-500'>*</span>
                </Label>
                <CurrencyCombobox
                  value={form.currency_code ?? null}
                  valueType='code'
                  placeholder='Select Currency'
                  onChange={value => handleOnChange(value, 'currency_code')}
                  modal={true}
                  disabled={isEditMode}
                />
              </div>
            </div>
          </div>

          {/* 2. Order Dates */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Calendar className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('dates_and_details')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3'>
              {/* Order Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='order_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('order_date')} <span className='text-red-500'>*</span>
                </Label>
                <DatePickerInput
                  value={form.order_date ? new Date(form.order_date) : null}
                  onChange={date => handleOnChange(date, 'order_date')}
                  placeholder='Select Order Date'
                  disabled={hasInvoice}
                  className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus-visible:ring-orange-500'
                />
              </div>

              {/* Requested Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='requested_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('requested_date')} (PR)
                </Label>
                <Input
                  value={
                    form.requested_date
                      ? new Date(form.requested_date).toLocaleDateString()
                      : '-'
                  }
                  readOnly
                  className='h-11 border-stone-300 bg-stone-50 font-bold text-stone-900 dark:border-stone-700 dark:text-stone-100'
                />
              </div>

              {/* Order Status */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='status'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('status')}
                </Label>
                <Select
                  value={form.status || 'Pending'}
                  onValueChange={val => handleOnChange(val, 'status')}
                >
                  <SelectTrigger className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus:ring-orange-500'>
                    <SelectValue placeholder='Select Status' />
                  </SelectTrigger>
                  <SelectContent>
                    {orderStatus.map((status, index) => (
                      <SelectItem key={index} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Delivery Status */}
              <div className='space-y-1.5 lg:col-span-1'>
                <Label
                  htmlFor='delivery_status'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('delivery_status')}
                </Label>
                <Select
                  value={form.delivery_status || 'Not Shipped'}
                  onValueChange={val => handleOnChange(val, 'delivery_status')}
                >
                  <SelectTrigger className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus:ring-orange-500'>
                    <SelectValue placeholder='Select Delivery Status' />
                  </SelectTrigger>
                  <SelectContent>
                    {deliveryStatus.map((status, index) => (
                      <SelectItem key={index} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Payment Status (Only in Edit Mode) */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='payment_status'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('payment_status')}
                </Label>
                <Select
                  value={form.payment_status || 'Unpaid'}
                  onValueChange={val => handleOnChange(val, 'payment_status')}
                >
                  <SelectTrigger className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus:ring-orange-500'>
                    <SelectValue placeholder='Select Payment Status' />
                  </SelectTrigger>
                  <SelectContent>
                    {paymentStatus.map((status, index) => (
                      <SelectItem key={index} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Delivery Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='delivery_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('delivery_date')}
                </Label>
                <DatePickerInput
                  value={
                    form.delivery_date ? new Date(form.delivery_date) : null
                  }
                  onChange={date => handleOnChange(date, 'delivery_date')}
                  placeholder='Select Delivery Date'
                  className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus-visible:ring-orange-500'
                />
              </div>
            </div>
          </div>

          {/* 3. Items */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Package className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('items')}
              </h3>
            </div>

            <div className='space-y-4'>
              {purchaseOrderDetails.map((item, index) => (
                <PurchaseOrderDetailDataComponent
                  key={index}
                  index={index}
                  length={purchaseOrderDetails.length}
                  item_pkid={item.item_pkid}
                  quantity={item.quantity}
                  price={item.price}
                  total_price={item.total_price || 0}
                  unit={item.unit || ''}
                  description={item.description}
                  handleDelete={() => deleteItem(index)}
                  handleOnChange={handleOnChangeDetail}
                  isDelete={!form.purchase_request_pkid}
                />
              ))}

              {!form.purchase_request_pkid && (
                <Button
                  type='button'
                  variant='outline'
                  onClick={addItem}
                  className='w-full border-dashed border-stone-300 py-6 text-stone-500 hover:border-orange-500 hover:text-orange-500'
                >
                  + Add Item
                </Button>
              )}

              <div className='flex justify-end pr-2 pt-2'>
                <div className='flex items-center gap-4'>
                  <span className='text-sm font-bold uppercase tracking-wider text-stone-500'>
                    {t('subtotal')}
                  </span>
                  <span className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: form.currency_code || 'IDR',
                    }).format(tempTotalAmount)}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 4. Tax, Discount & Delivery */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Banknote className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('financials')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-6 sm:grid-cols-3'>
              {/* Tax Section */}
              <div
                className={cn(
                  'flex flex-col gap-3 rounded-xl border border-stone-200 p-4 transition-all',
                  isTaxIncluded
                    ? 'border-orange-200 bg-orange-100/20'
                    : 'bg-stone-100/30',
                )}
              >
                <div className='flex items-center justify-between'>
                  <div className='flex flex-col gap-0.5'>
                    <Label className='text-[10px] font-bold uppercase tracking-wider text-stone-600'>
                      {t('tax')}
                    </Label>
                    <span className='text-xs font-semibold text-stone-500'>
                      Include tax in total
                    </span>
                  </div>
                  <Switch
                    checked={isTaxIncluded}
                    onCheckedChange={setIsTaxIncluded}
                    disabled={hasInvoice}
                  />
                </div>
                {isTaxIncluded && (
                  <div className='mt-2 animate-in fade-in slide-in-from-top-2 duration-200'>
                    <div className='space-y-1.5'>
                      <Label className='text-[10px] font-bold uppercase text-stone-600'>
                        {t('tax_rate')} (%)
                      </Label>
                      <div className='relative'>
                        <Input
                          type='number'
                          value={form.tax_rate || ''}
                          onChange={e => {
                            const val = Math.min(
                              100,
                              Math.max(0, Number(e.target.value)),
                            );
                            handleOnChange(val || 0, 'tax_rate');
                          }}
                          placeholder='0'
                          disabled={hasInvoice}
                          className='h-11 rounded-lg border-stone-300 bg-white pr-10 font-bold text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700'
                        />
                        <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-400'>
                          %
                        </span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Discount Section */}
              <div
                className={cn(
                  'flex flex-col gap-3 rounded-xl border border-stone-200 p-4 transition-all',
                  isDiscountInclude
                    ? 'border-orange-200 bg-orange-100/20'
                    : 'bg-stone-100/30',
                )}
              >
                <div className='flex items-center justify-between'>
                  <div className='flex flex-col gap-0.5'>
                    <Label className='text-[10px] font-bold uppercase tracking-wider text-stone-600'>
                      {t('discount')}
                    </Label>
                    <span className='text-xs font-semibold text-stone-500'>
                      Apply reduction
                    </span>
                  </div>
                  <div className='flex items-center gap-4'>
                    <div className='flex items-center rounded-lg border border-stone-200 bg-white p-1 dark:border-stone-800 dark:bg-stone-900'>
                      <button
                        type='button'
                        onClick={() => setDiscountMode('percentage')}
                        className={cn(
                          'rounded-md px-2 py-1 text-[10px] font-bold uppercase transition-all',
                          discountMode === 'percentage'
                            ? 'bg-orange-500 text-white shadow-sm'
                            : 'text-stone-400 hover:text-stone-600',
                        )}
                      >
                        %
                      </button>
                      <button
                        type='button'
                        onClick={() => setDiscountMode('fixed')}
                        className={cn(
                          'rounded-md px-2 py-1 text-[10px] font-bold uppercase transition-all',
                          discountMode === 'fixed'
                            ? 'bg-orange-500 text-white shadow-sm'
                            : 'text-stone-400 hover:text-stone-600',
                        )}
                      >
                        {form.currency_code ?? 'IDR'}
                      </button>
                    </div>
                    <Switch
                      checked={isDiscountInclude}
                      onCheckedChange={setIsDiscountInclude}
                      disabled={hasInvoice}
                    />
                  </div>
                </div>
                {isDiscountInclude && (
                  <div className='mt-2 space-y-3 animate-in fade-in slide-in-from-top-2 duration-200'>
                    {discountMode === 'percentage' ? (
                      <div className='space-y-1.5'>
                        <Label className='text-[10px] font-bold uppercase text-stone-600'>
                          {t('percentage')} (%)
                        </Label>
                        <div className='relative'>
                          <Input
                            type='number'
                            value={form.discount_percentage ?? ''}
                            onChange={e => {
                              const val = Number(e.target.value);
                              if (val <= 100)
                                handleOnChange(
                                  e.target.value,
                                  'discount_percentage',
                                );
                            }}
                            placeholder='0'
                            disabled={hasInvoice}
                            className='h-11 rounded-lg border-stone-300 bg-white pr-10 font-bold text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700'
                          />
                          <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-400'>
                            %
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className='space-y-1.5'>
                        <Label className='text-[10px] font-bold uppercase text-stone-600'>
                          {t('amount')} ({form.currency_code ?? 'IDR'})
                        </Label>
                        <PriceInput
                          currencyCode={form.currency_code ?? 'IDR'}
                          value={form.discount_amount?.toString() ?? ''}
                          isDisabled={hasInvoice}
                          onChange={e =>
                            handleOnChange(
                              e.target.value.replace(/\D/g, ''),
                              'discount_amount',
                            )
                          }
                          className='h-11 rounded-lg border-stone-300 bg-white font-bold text-stone-900 focus-visible:ring-orange-500 dark:border-stone-700'
                        />
                      </div>
                    )}
                    {discountMode === 'percentage' && (
                      <div className='space-y-1.5'>
                        <Label className='text-[10px] font-bold uppercase text-stone-600'>
                          {t('amount')} ({form.currency_code ?? 'IDR'})
                        </Label>
                        <PriceInput
                          currencyCode={form.currency_code ?? 'IDR'}
                          value={discountAmount.toString()}
                          isDisabled={true}
                          onChange={() => {}}
                          className='h-11 rounded-lg border-stone-200 bg-stone-100 font-bold text-stone-900 opacity-80'
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Delivery Section */}
              <div
                className={cn(
                  'flex flex-col gap-3 rounded-xl border border-stone-200 p-4 transition-all',
                  isDeliveryCostInclude
                    ? 'border-orange-200 bg-orange-100/20'
                    : 'bg-stone-100/30',
                )}
              >
                <div className='flex items-center justify-between'>
                  <div className='flex flex-col gap-0.5'>
                    <Label className='text-[10px] font-bold uppercase tracking-wider text-stone-600'>
                      {t('delivery_cost')}
                    </Label>
                    <span className='text-xs font-semibold text-stone-500'>
                      Shipping charges
                    </span>
                  </div>
                  <Switch
                    checked={isDeliveryCostInclude}
                    onCheckedChange={setIsDeliveryCostInclude}
                    disabled={hasInvoice}
                  />
                </div>
                {isDeliveryCostInclude && (
                  <div className='mt-2 space-y-1 animate-in fade-in slide-in-from-top-2 duration-200'>
                    <Label className='text-[10px] font-bold uppercase text-stone-500'>
                      {t('amount')} ({form.currency_code ?? 'IDR'})
                    </Label>
                    <PriceInput
                      currencyCode={form.currency_code ?? 'IDR'}
                      value={
                        (form.delivery_fee || form.delivery_cost)?.toString() ??
                        ''
                      }
                      isDisabled={hasInvoice}
                      onChange={e =>
                        handleOnChange(
                          e.target.value.replace(/\D/g, ''),
                          'delivery_cost',
                        )
                      }
                      className='h-11 rounded-lg border-stone-300 bg-white font-bold text-stone-900 focus-visible:ring-orange-500'
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Summary */}
            <div className='mt-4 flex flex-col gap-3 rounded-xl bg-stone-50 p-4 dark:bg-stone-900'>
              <div className='flex justify-between text-sm'>
                <span className='font-medium text-stone-600 dark:text-stone-400'>
                  {t('subtotal')}
                </span>
                <span className='font-bold text-stone-900 dark:text-stone-100'>
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: form.currency_code || 'IDR',
                  }).format(subtotal)}
                </span>
              </div>

              {isDiscountInclude && (
                <div className='flex justify-between text-sm text-red-500'>
                  <span className='font-medium'>{t('discount')}</span>
                  <span className='font-bold'>
                    -{' '}
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: form.currency_code || 'IDR',
                    }).format(discountAmount)}
                  </span>
                </div>
              )}

              {isTaxIncluded && (
                <div className='flex justify-between text-sm text-stone-600'>
                  <span className='font-medium'>
                    {t('tax')} ({form.tax_rate || 0}%)
                  </span>
                  <span className='font-bold'>
                    +{' '}
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: form.currency_code || 'IDR',
                    }).format(taxAmount)}
                  </span>
                </div>
              )}

              {isDeliveryCostInclude && (
                <div className='flex justify-between text-sm text-stone-600'>
                  <span className='font-medium'>{t('delivery_cost')}</span>
                  <span className='font-bold'>
                    +{' '}
                    {new Intl.NumberFormat('id-ID', {
                      style: 'currency',
                      currency: form.currency_code || 'IDR',
                    }).format(deliveryFee)}
                  </span>
                </div>
              )}

              <div className='my-1 border-t border-stone-200 dark:border-stone-700' />

              <div className='flex justify-between text-lg font-bold'>
                <span className='text-stone-900 dark:text-stone-100'>
                  {t('total')}
                </span>
                <span className='text-orange-600 dark:text-orange-500 font-extrabold'>
                  {new Intl.NumberFormat('id-ID', {
                    style: 'currency',
                    currency: form.currency_code || 'IDR',
                  }).format(totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* 5. Description */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <FileText className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('description')}
              </h3>
            </div>
            <Textarea
              id='description'
              name='description'
              value={form.description || ''}
              onChange={e => handleOnChange(e.target.value, 'description')}
              placeholder={t('enter_description')}
              className='flex min-h-[80px] w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm font-bold text-stone-900 shadow-sm placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
            />
          </div>
        </div>

        <DialogFooter className='flex-none border-t border-stone-100 bg-stone-50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900'>
          <Button
            variant='outline'
            onClick={handleClose}
            className='mr-2 border-stone-200 hover:bg-stone-100 dark:border-stone-800 dark:hover:bg-stone-800'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className='bg-orange-500 text-white hover:bg-orange-600 dark:bg-orange-600 dark:hover:bg-orange-700'
          >
            {isPending ? t('saving') : t('save')}
          </Button>
        </DialogFooter>
      </DialogContent>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              You will not be able to revert this!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, cancel!</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmSubmit}
              className='bg-orange-500 hover:bg-orange-600 text-white'
            >
              Yes, Save it!
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default ModalPurchaseOrder;
