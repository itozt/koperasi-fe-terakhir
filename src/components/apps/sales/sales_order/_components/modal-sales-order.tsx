'use client';

import { isAxiosError } from 'axios';
import { Banknote, Calendar, FileText, Package, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreateSalesOrder } from '@/hooks/sales/sales_order/useCreateSalesOrder';
import { useGetSalesOrderByPkid } from '@/hooks/sales/sales_order/useGetSalesOrderByPkid';
import { useUpdateSalesOrder } from '@/hooks/sales/sales_order/useUpdateSalesOrder';

import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import { WarehouseCombobox } from '@/components/apps/inventory/master_data/warehouse/_components/WarehouseCombobox';
import { CustomerCombobox } from '@/components/apps/sales/sales_customer/_components/CustomerCombobox';
import SalesOrderDetailDataComponent from '@/components/apps/sales/sales_order/_components/item-sales-order';
import { TaxCombobox } from '@/components/apps/taxation/master_data/_components/TaxCombobox';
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

import { orderStatus } from '@/helpers/utils/sales/sales';
import {
  salesOrderDetailInitialState,
  SalesOrderDetailProperty,
  salesOrderInitialState,
  SalesOrderProperty,
} from '@/helpers/utils/sales/sales';

interface IModalSalesOrderProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalSalesOrder = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalSalesOrderProps) => {
  const { t } = getTranslation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  // Unified State
  const isOpen = modal || modalEdit;
  const isEditMode = modalEdit;

  const [form, setForm] = useState(salesOrderInitialState);
  const [salesOrderDetail, setSalesOrderDetail] = useState<
    SalesOrderDetailProperty[]
  >(salesOrderDetailInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [isTaxIncluded, setIsTaxIncluded] = useState(false);
  const [isDiscountInclude, setIsDiscountInclude] = useState(false);
  const [isDeliveryCostInclude, setIsDeliveryCostInclude] = useState(false);
  const [tempTotalAmount, setTempTotalAmount] = useState(0);
  const [enabled, setEnabled] = useState(false);
  const [discountMode, setDiscountMode] = useState<'percentage' | 'fixed'>(
    'percentage',
  );

  // Alert Dialog state
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  // Mutations & Queries
  const { mutateAsync: createSalesOrder, isPending: isCreating } =
    useCreateSalesOrder();
  const { mutateAsync: updateSalesOrder, isPending: isUpdating } =
    useUpdateSalesOrder();
  const isPending = isCreating || isUpdating;

  const {
    data: salesOrderDataDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetSalesOrderByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && isEditMode && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, isEditMode, isLoading, refetchDetail]);

  const hasInvoice = (salesOrderDataDetail?.invoices?.length ?? 0) > 0;

  useEffect(() => {
    if (salesOrderDataDetail && isEditMode) {
      // map through salesOrderDetail for populate to detail sales order from data pkid
      const mappedDetails = salesOrderDataDetail.salesOrderDetails?.map(
        (
          item: SalesOrderDetailProperty & { price_per_item?: string | number },
        ) => ({
          ...item,
          item_pkid: item.item_pkid ? Number(item.item_pkid) : null,
          selling_price: Number(item.price_per_item || item.selling_price) || 0,
          quantity: Number(item.quantity) || 0,
        }),
      );

      const parsedTaxPkid = salesOrderDataDetail.tax_pkid
        ? Number(salesOrderDataDetail.tax_pkid)
        : null;
      const parsedDiscountPercentage =
        Number(salesOrderDataDetail.discount_percentage) || 0;
      const parsedDiscountAmount =
        Number(salesOrderDataDetail.discount_amount) || 0;
      const parsedDeliveryCost =
        Number(salesOrderDataDetail.delivery_cost) || 0;

      setForm({
        ...salesOrderDataDetail,
        customer_pkid: salesOrderDataDetail.customer_pkid
          ? Number(salesOrderDataDetail.customer_pkid)
          : null,
        warehouse_pkid: salesOrderDataDetail.warehouse_pkid
          ? Number(salesOrderDataDetail.warehouse_pkid)
          : null,
        tax_pkid: parsedTaxPkid,
        total_amount: Number(salesOrderDataDetail.total_amount) || 0,
        discount_percentage: parsedDiscountPercentage,
        discount_amount: parsedDiscountAmount,
        tax: Number(salesOrderDataDetail.tax) || 0,
        delivery_cost: parsedDeliveryCost,
        warranty_claim: Number(salesOrderDataDetail.warranty_claim) || 0,
      });

      if (mappedDetails) {
        setSalesOrderDetail(mappedDetails);
        const initialSubtotal = mappedDetails.reduce(
          (acc: number, item: SalesOrderDetailProperty) =>
            acc +
            (Number(item.quantity) || 0) * (Number(item.selling_price) || 0),
          0,
        );
        setTempTotalAmount(Math.round(initialSubtotal * 100) / 100);
      }

      // Explicitly set toggles in the same effect to avoid initialization lag
      setIsTaxIncluded(parsedTaxPkid ? true : false);
      setIsDiscountInclude(
        parsedDiscountPercentage > 0 || parsedDiscountAmount > 0 ? true : false,
      );
      setIsDeliveryCostInclude(parsedDeliveryCost > 0 ? true : false);

      // Determine discount mode
      if (parsedDiscountPercentage > 0) {
        setDiscountMode('percentage');
      } else if (parsedDiscountAmount > 0) {
        setDiscountMode('fixed');
      }
    }
  }, [salesOrderDataDetail, isEditMode]);

  useEffect(() => {
    let subtotal = 0;
    salesOrderDetail.forEach(item => {
      subtotal += (item.quantity || 0) * (item.selling_price || 0);
    });
    // Always update tempTotalAmount (which acts as the subtotal base for discounts)
    // using precision-safe rounding
    setTempTotalAmount(Math.round(subtotal * 100) / 100);
  }, [salesOrderDetail]); // Removed !isEditMode condition to allow recalculation during edits

  useEffect(() => {
    if (isEditMode) {
      setIsTaxIncluded(form.tax_pkid ? true : false);
      setIsDiscountInclude(
        form.discount_percentage || form.discount_amount ? true : false,
      );
      setIsDeliveryCostInclude(form.delivery_cost ? true : false);
    }
  }, [
    isEditMode,
    form.tax_pkid,
    form.discount_percentage,
    form.discount_amount,
    form.delivery_cost,
  ]);

  useEffect(() => {
    if (isOpen && !isEditMode) {
      setForm(prevForm => ({
        ...prevForm,
        status: 'Pending',
        payment_status: 'Pending',
      }));
    }
  }, [isOpen, isEditMode]);

  useEffect(() => {
    if (
      discountMode === 'percentage' &&
      form.discount_percentage !== null &&
      form.discount_percentage !== undefined
    ) {
      const discountAmount =
        (Number(form.discount_percentage) / 100) * tempTotalAmount;
      setForm(prevForm => ({
        ...prevForm,
        discount_amount: discountAmount,
      }));
    }
  }, [form.discount_percentage, tempTotalAmount, discountMode]);

  const handleAddSalesOrderDetail = () => {
    const tempSalesOrderDetail = [...salesOrderDetail];
    const objectData = {
      item_pkid: null,
      quantity: null,
      description: null,
      unit: null,
      currency_code: form.currency_code,
      selling_price: 0,
    };

    tempSalesOrderDetail.push(objectData);
    setSalesOrderDetail(tempSalesOrderDetail);
  };

  const handleDeleteSalesOrderDetail = (index: number) => {
    const tempSalesOrderDetail = [...salesOrderDetail];
    tempSalesOrderDetail.splice(index, 1);
    setSalesOrderDetail(tempSalesOrderDetail);
  };
  const mandatoryValidationCreate = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const requiredData = [
      'customer_pkid',
      'warehouse_pkid',
      'order_date',
      'currency_code',
    ];

    if (isTaxIncluded) {
      requiredData.push('tax_pkid');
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
      'customer_pkid',
      'warehouse_pkid',
      'order_date',
      'currency_code',
      'status',
      'payment_status',
    ];

    if (isTaxIncluded) {
      requiredData.push('tax_pkid');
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
      setSalesOrderDetail(
        salesOrderDetail.map(item => ({
          ...item,
          currency_code: value as string,
        })),
      );
    }
    setForm({ ...form, [key]: value });
  };
  const handleOnChangeSalesOrderDetail = (
    value: string | number | boolean | Date | null | (string | number | null)[],
    key: string,
    index: number,
  ) => {
    setSalesOrderDetail(
      salesOrderDetail.map((item, i) => {
        if (i === index) {
          if (key === 'item_pkid' && Array.isArray(value) && value.length > 0) {
            const [item_pkid, unit, selling_price] = value;

            return {
              ...item,
              item_pkid: typeof item_pkid === 'number' ? item_pkid : null,
              unit: typeof unit === 'string' ? unit : null,
              selling_price: Number(selling_price) || 0,
            };
          }
          return {
            ...item,
            [key]: value,
          };
        }
        return item;
      }),
    );
  };
  const handleClose = () => {
    // Simple close without heavy logic, resets happen on reopen usually or explicit cancel
    if (isEditMode) setModalEdit(false);
    else setModal(false);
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
      if (isEditMode) {
        // Only send fields that backend expects for update
        const mappedForm = {
          order_date: form.order_date,
          delivery_date: form.delivery_date,
          status: form.status,
          delivery_status: form.delivery_status,
          payment_status: form.payment_status,
          description: form.description,
          discount_percentage: Number(form.discount_percentage),
          discount_amount: Number(form.discount_amount),
          delivery_cost: Number(form.delivery_cost),
          tax_pkid: form.tax_pkid ? Number(form.tax_pkid) : null,
          tax: Number(form.tax),
          warranty_claim: Number(form.warranty_claim),
          sub_total: Number(tempTotalAmount),
          salesOrderDetails: salesOrderDetail.map(item => ({
            pkid: item.pkid ? Number(item.pkid) : undefined,
            item_pkid: Number(item.item_pkid),
            quantity: Number(item.quantity),
            description: item.description,
            currency_code: item.currency_code,
            unit: item.unit,
            selling_price: Number(item.selling_price),
            price_per_item: Number(item.selling_price),
            total_price: Number(item.quantity) * Number(item.selling_price),
          })),
        };

        await updateSalesOrder({
          pkid: pkid,
          data: mappedForm,
        });
        setModalEdit(false);
      } else {
        // Calculate total amount with precision grounding
        const subtotal = Number(tempTotalAmount);
        const discount = Number(form.discount_amount ?? 0);
        const delivery = Number(form.delivery_cost ?? 0);
        const taxVal = Number(form.tax ?? 0);
        const warranty = Number(form.warranty_claim ?? 0);

        const calculatedTotal =
          Math.round(
            (subtotal - discount + delivery + taxVal + warranty) * 100,
          ) / 100;

        const mappedDetails = salesOrderDetail.map(item => ({
          item_pkid: Number(item.item_pkid),
          quantity: Number(item.quantity),
          description: item.description,
          price_per_item: Number(item.selling_price),
          total_price: Number(item.quantity) * Number(item.selling_price),
        }));

        const { code: _code, pkid: _pkid, ...restForm } = form;

        const inputForm = {
          ...restForm,
          customer_pkid: Number(form.customer_pkid),
          warehouse_pkid: Number(form.warehouse_pkid),
          discount_percentage: Number(form.discount_percentage),
          discount_amount: Number(form.discount_amount),
          delivery_cost: Number(form.delivery_cost),
          tax: Number(form.tax),
          tax_pkid: form.tax_pkid ? Number(form.tax_pkid) : null,
          sub_total: subtotal,
          total_amount: calculatedTotal,
          salesOrderDetails: mappedDetails,
        };

        // Cast to unknown first to bypass partial mismatch, then to expected type
        await createSalesOrder(inputForm as unknown as SalesOrderProperty);
        setModal(false);
      }
      setForm(salesOrderInitialState);
      setSalesOrderDetail(salesOrderDetailInitialState);
      setEmptyField([]);
      toast.success(
        isEditMode
          ? 'Sales order updated successfully.'
          : 'Sales order created successfully.',
      );
      refetch();
    } catch (error: unknown) {
      let errorMessage = 'Something went wrong.';
      if (isAxiosError(error)) {
        errorMessage = error.response?.data?.message || errorMessage;
      }
      toast.error(errorMessage);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-6xl'>
        <DialogHeader className='flex-none border-b border-stone-100 px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {isEditMode ? t('edit') : t('new')} {t('sales_order')}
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
              {/* Customer */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='customer_pkid'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_customer_name')}
                  <span className='text-red-500'>*</span>
                </Label>
                <CustomerCombobox
                  value={form.customer_pkid}
                  placeholder='Select Customer'
                  onChange={value => handleOnChange(value, 'customer_pkid')}
                  disabled={isEditMode || isCreating}
                  error={emptyField.includes('customer_pkid')}
                  className='border-stone-300 dark:border-stone-700'
                />
              </div>

              {/* Warehouse */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='warehouse_pkid'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_warehouse_name')}
                  <span className='text-red-500'>*</span>
                </Label>
                <WarehouseCombobox
                  value={form.warehouse_pkid}
                  placeholder='Select Warehouse'
                  onChange={value => handleOnChange(value, 'warehouse_pkid')}
                  error={emptyField.includes('warehouse_pkid')}
                  disabled={hasInvoice}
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
                  value={form.currency_code}
                  valueType='code'
                  placeholder='Select Currency'
                  onChange={value => handleOnChange(value, 'currency_code')}
                  modal={true}
                  disabled={isEditMode}
                />
              </div>

              {/* Warranty Claim */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='warranty_claim'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_warranty_claim')}
                </Label>
                <PriceInput
                  currencyCode={form.currency_code ?? 'IDR'}
                  placeholder='Warranty Claim'
                  value={form.warranty_claim?.toString() ?? ''}
                  isDisabled={hasInvoice}
                  isError={emptyField.includes('warranty_claim')}
                  className='h-11 rounded-lg border-stone-300 bg-white font-bold text-stone-900 focus-visible:ring-orange-500 !mt-3'
                  onChange={e =>
                    handleOnChange(
                      e.target.value.replace(/\D/g, ''),
                      'warranty_claim',
                    )
                  }
                />
              </div>
            </div>

            {/* Status Dropdown (only visible in edit mode) */}
            {isEditMode && (
              <div className='mt-4 flex flex-col gap-1.5'>
                <Label
                  htmlFor='status'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('status')}
                </Label>
                <Select
                  value={form.status || ''}
                  onValueChange={value => handleOnChange(value, 'status')}
                >
                  <SelectTrigger className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus:ring-orange-500'>
                    <SelectValue placeholder='Select Status' />
                  </SelectTrigger>
                  <SelectContent>
                    {orderStatus.map(status => (
                      <SelectItem key={status.value} value={status.value}>
                        {status.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>

          {/* 2. Order Dates */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Calendar className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('order_dates')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Order Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='order_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_order_date')}
                  <span className='text-red-500'>*</span>
                </Label>
                <DatePickerInput
                  value={form.order_date ? new Date(form.order_date) : null}
                  onChange={date => handleOnChange(date, 'order_date')}
                  placeholder='Select Order Date'
                  disabled={hasInvoice}
                  className='h-11 rounded-lg border-stone-300 font-bold text-stone-900 focus-visible:ring-orange-500'
                />
              </div>

              {/* Delivery Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='delivery_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-600'
                >
                  {t('form_sa_sales_order_delivery_date')}
                  <span className='text-red-500'>*</span>
                </Label>
                <DatePickerInput
                  value={
                    form.delivery_date ? new Date(form.delivery_date) : null
                  }
                  onChange={date => handleOnChange(date, 'delivery_date')}
                  placeholder='Select Delivery Date'
                  disabled={hasInvoice}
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
              {salesOrderDetail.map((item, index) => (
                <SalesOrderDetailDataComponent
                  key={index}
                  description={item.description}
                  quantity={item.quantity}
                  item_pkid={item.item_pkid}
                  handleOnChange={(value, key) =>
                    handleOnChangeSalesOrderDetail(value, key, index)
                  }
                  handleDelete={() => handleDeleteSalesOrderDetail(index)}
                  index={index}
                  length={salesOrderDetail.length}
                  unit={item.unit || ''}
                  isLocked={hasInvoice}
                />
              ))}

              {!hasInvoice && (
                <Button
                  type='button'
                  variant='outline'
                  onClick={handleAddSalesOrderDetail}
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
                    <TaxCombobox
                      value={form.tax_pkid}
                      onChange={value => handleOnChange(value, 'tax_pkid')}
                      error={emptyField.includes('tax_pkid')}
                      disabled={hasInvoice}
                      className='border-stone-300 font-bold text-stone-900'
                    />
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
                          value={form.discount_amount?.toString() ?? ''}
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
                      value={form.delivery_cost?.toString() ?? ''}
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
              className='flex min-h-[80px] w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm shadow-sm font-bold text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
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

      {/* Confirmation Dialog */}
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

export default ModalSalesOrder;
