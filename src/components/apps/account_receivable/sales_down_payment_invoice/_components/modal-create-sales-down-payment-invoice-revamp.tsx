import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { Tooltip } from 'react-tooltip';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreateSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useCreateSalesDownPaymentInvoice';
import { useGetEligibleSalesOrders } from '@/hooks/account_receivable/sales_down_payment_invoice/useGetEligibleSalesOrders';
import { useGetSalesDownPaymentInvoiceByPkid } from '@/hooks/account_receivable/sales_down_payment_invoice/useGetSalesDownPaymentInvoiceByPkid';
import { useUpdateSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useUpdateSalesDownPaymentInvoice';
import { useGetSalesOrderByPkid } from '@/hooks/sales/sales_order/useGetSalesOrderByPkid';

import { PaymentMethodState } from '@/components/apps/account_payable/purchase_down_payment_invoice/_components/payment-method-selector';
import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import { SalesOrderCombobox } from '@/components/apps/sales/sales_order/_components/SalesOrderCombobox';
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
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import { downPaymentMethodOptions } from '@/helpers/utils/account_payable/purchase_down_payment_invoice';
import {
  SalesDownPaymentInvoiceDetail,
  salesDownPaymentInvoiceInitialState,
} from '@/helpers/utils/account_receivable/sales_down_payment_invoice';
import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';
import { generateIdempotencyKey } from '@/helpers/utils/common/uuid';
import { SalesOrderProperty } from '@/helpers/utils/sales/sales';

const { t } = getTranslation();

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}

interface IModalRegisterSalesDownInvoiceProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalCreateSalesDownPaymentInvoice = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterSalesDownInvoiceProps) => {
  const { refetch: refetchEligibleSalesOrder } = useGetEligibleSalesOrders();

  const { mutateAsync: createSalesDownPaymentInvoice, isPending: isCreating } =
    useCreateSalesDownPaymentInvoice();
  const { mutateAsync: updateSalesDownPaymentInvoice, isPending: isUpdating } =
    useUpdateSalesDownPaymentInvoice();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(salesDownPaymentInvoiceInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const [selectedPkid, setSelectedPkid] = useState<number | null>(null);
  const [selectedSalesOrder, setSelectedSalesOrder] =
    useState<SalesOrderProperty>();

  const { data: detailSalesOrder, refetch: refetchDetailSalesOrder } =
    useGetSalesOrderByPkid(selectedPkid as number, !!selectedPkid);

  const {
    data: salesDownPaymentInvoiceDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetSalesDownPaymentInvoiceByPkid(pkid, enabled);

  const [isAutoGenerate, setIsAutoGenerate] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodState>({
    type: 'bank',
    bank_account_pkid: undefined,
    cash_account_pkid: undefined,
    payment_ref: null,
    payment_date: null,
  });

  const [tempTotal, setTempTotal] = useState<number>(0);
  const [totalPaid, setTotalPaid] = useState<number>(0);
  const remainingAmount = Math.max(0, tempTotal - totalPaid);

  // Alert Dialog states
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    title: '',
    description: '',
  });

  // Refresh SO detail when modal opens or SO selected
  useEffect(() => {
    if (modal && selectedPkid) {
      refetchDetailSalesOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modal, selectedPkid]);

  // Generate idempotency key on create modal open
  useEffect(() => {
    if (modal && !modalEdit) {
      setIdempotencyKey(generateIdempotencyKey());
    }
  }, [modal, modalEdit]);

  useEffect(() => {
    if ((pkid || pkid === 0) && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (salesDownPaymentInvoiceDetail && modalEdit) {
      setForm({
        ...salesDownPaymentInvoiceDetail,
        sales_order_pkid: Number(
          salesDownPaymentInvoiceDetail.sales_order_pkid,
        ),
        dp_percent: Number(salesDownPaymentInvoiceDetail.dp_percent || 0),
        dp_paid_amount: Number(salesDownPaymentInvoiceDetail.paid || 0),
        sub_total: Number(salesDownPaymentInvoiceDetail.sub_total || 0),
        total: Number(salesDownPaymentInvoiceDetail.total || 0),
      });

      // Initialize tempTotal and totalPaid for edit mode
      const totalSO = Number(salesDownPaymentInvoiceDetail.total || 0);
      setTempTotal(totalSO);

      // Calculate total paid by OTHER invoices for balance display
      if (salesDownPaymentInvoiceDetail.salesOrder?.invoices) {
        const otherInvoicesPaid =
          salesDownPaymentInvoiceDetail.salesOrder.invoices
            .filter(
              (inv: SalesDownPaymentInvoiceDetail) =>
                inv.pkid !== salesDownPaymentInvoiceDetail.pkid,
            )
            .reduce(
              (sum: number, inv: SalesDownPaymentInvoiceDetail) =>
                sum + Number(inv.paid || 0),
              0,
            );
        setTotalPaid(otherInvoicesPaid);
      }

      if (salesDownPaymentInvoiceDetail.payment_method) {
        setPaymentMethod({
          type: salesDownPaymentInvoiceDetail.payment_method.type as
            | 'bank'
            | 'cash',
          bank_account_pkid:
            salesDownPaymentInvoiceDetail.payment_method.bank_account_pkid,
          cash_account_pkid:
            salesDownPaymentInvoiceDetail.payment_method.cash_account_pkid,
          payment_ref: salesDownPaymentInvoiceDetail.payment_method.payment_ref,
          payment_date:
            salesDownPaymentInvoiceDetail.payment_method.payment_date,
        });
      }
      // Set selectedPkid to ensure dropdown shows selected value
      if (salesDownPaymentInvoiceDetail.sales_order_pkid) {
        setSelectedPkid(Number(salesDownPaymentInvoiceDetail.sales_order_pkid));
      }
    }
  }, [salesDownPaymentInvoiceDetail, modalEdit]);

  useEffect(() => {
    if (detailSalesOrder && !modalEdit) {
      setForm(prev => ({
        ...prev,
        currency_code: detailSalesOrder.currency_code ?? '',
        sub_total_item:
          detailSalesOrder.sub_total ?? detailSalesOrder.total_price ?? 0,
        delivery_cost: detailSalesOrder.delivery_cost ?? 0,
        discount_amount: detailSalesOrder.discount_amount ?? 0,
      }));
      setSelectedSalesOrder(detailSalesOrder);

      const totalSO = Number(detailSalesOrder.total_amount || 0);

      setTempTotal(totalSO);

      // Find total paid from invoices
      const invoices = detailSalesOrder.invoices || [];
      const paidSum = invoices.reduce(
        (sum: number, inv: SalesDownPaymentInvoiceDetail) =>
          sum + Number(inv.paid || 0),
        0,
      );
      setTotalPaid(paidSum);
    }
  }, [detailSalesOrder, modalEdit]);

  useEffect(() => {
    if (modalEdit && form.salesOrder) {
      setSelectedSalesOrder(form.salesOrder as unknown as SalesOrderProperty);
    }
  }, [form.salesOrder, modalEdit]);

  // Reset form and states when modal closes
  useEffect(() => {
    if (!modal && !modalEdit) {
      setForm(salesDownPaymentInvoiceInitialState);
      setSelectedSalesOrder(undefined);
      setSelectedPkid(null);
      setEmptyField([]);
      setEnabled(false);
      setTempTotal(0);
      setTotalPaid(0);
      setPaymentMethod({
        type: 'bank',
        bank_account_pkid: undefined,
        cash_account_pkid: undefined,
        payment_ref: null,
        payment_date: null,
      });
    }
  }, [modal, modalEdit]);

  // DP Calculation Logic
  const handlePayFull = () => {
    const remaining = Math.max(0, tempTotal - totalPaid);
    setForm(prev => ({
      ...prev,
      dp_method: 'cash',
      dp_paid_amount: remaining,
      dp_percent: tempTotal > 0 ? (remaining / tempTotal) * 100 : 0,
    }));
  };

  useEffect(() => {
    if (form.dp_method === 'percent') {
      const calculatedAmount =
        (tempTotal ?? 0) * ((form.dp_percent ?? 0) / 100);
      setForm(prev => ({
        ...prev,
        dp_paid_amount: calculatedAmount,
      }));
    } else if (form.dp_method === 'cash') {
      const calculatedPercent =
        tempTotal > 0 ? ((form.dp_paid_amount ?? 0) / tempTotal) * 100 : 0;
      setForm(prev => ({
        ...prev,
        dp_percent: calculatedPercent,
      }));
    }
  }, [form.dp_method, form.dp_percent, form.dp_paid_amount, tempTotal]);

  const mandatoryValidation = () => {
    type RequiredKey =
      | 'sales_order_pkid'
      | 'currency_code'
      | 'invoice_date'
      | 'due_date'
      | 'dp_method'
      | 'invoice_number'
      | 'dp_percent'
      | 'dp_paid_amount';

    const missing: string[] = [];
    const requiredBase: RequiredKey[] = [
      'sales_order_pkid',
      'currency_code',
      'invoice_date',
      'due_date',
      'dp_method',
    ];

    if (!isAutoGenerate) requiredBase.push('invoice_number');

    if (form.dp_method === 'percent') requiredBase.push('dp_percent');
    if (form.dp_method === 'cash') requiredBase.push('dp_paid_amount');

    const isEmptyString = (v: unknown) =>
      typeof v === 'string' && v.trim() === '';

    const isMissing = (key: string, v: unknown) => {
      if (v === null || v === undefined) return true;
      if (isEmptyString(v)) return true;

      if (key === 'sales_order_pkid') {
        return typeof v !== 'number' || Number.isNaN(v) || (v as number) <= 0;
      }
      if (key === 'dp_percent') {
        if (typeof v !== 'number' || Number.isNaN(v)) return true;
        const num = v as number;
        return num <= 0 || num > 100;
      }
      if (key === 'dp_paid_amount') {
        if (typeof v !== 'number' || Number.isNaN(v)) return true;
        return (v as number) <= 0;
      }
      return false;
    };

    const valueFor = (key: RequiredKey): unknown => {
      // Safe typed access
      return form[key as keyof typeof form];
    };

    requiredBase.forEach(key => {
      const value = valueFor(key);
      if (isMissing(key, value)) missing.push(key);
    });

    setEmptyField(missing);
    return missing.length === 0;
  };

  const handleOnChange = (
    value: string | number | boolean | Date | null,
    name: string,
  ) => {
    if (name == 'sales_order_pkid') {
      const parsed = parseInt(value as string, 10);
      setSelectedPkid(parsed);
      value = Number.isNaN(parsed) ? null : parsed;
    } else if (name === 'discounts' || name === 'dp_percent') {
      let parsedValue = 0;
      if (typeof value === 'string') {
        parsedValue = parseFloat(value.replace(/[^0-9.]/g, ''));
      } else if (typeof value === 'number') {
        parsedValue = value;
      }
      if (isNaN(parsedValue)) parsedValue = 0;
      value = Math.max(0, Math.min(parsedValue, 100));
    } else if (
      (name === 'delivery_cost' ||
        name === 'discount_amount' ||
        name === 'dp_paid_amount') &&
      typeof value === 'string'
    ) {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      value = parsedValue;
    } else if (name.includes('date') && value instanceof Date) {
      const newDate = new Date(value);
      newDate.setHours(12, 0, 0, 0);
      value = newDate;
    }
    setForm({ ...form, [name]: value });

    setEmptyField(prev => {
      let next = prev.filter(f => f !== name);
      if (name === 'dp_method') {
        next = next.filter(f => f !== 'dp_percent' && f !== 'dp_paid_amount');
      }
      return next;
    });
  };

  // Clear payment method related errors
  useEffect(() => {
    if (modalEdit) return;
    setEmptyField(prev => {
      let next = [...prev];
      if (paymentMethod.type === 'bank' && paymentMethod.bank_account_pkid) {
        next = next.filter(f => f !== 'bank_account_pkid');
      }
      if (paymentMethod.type === 'cash' && paymentMethod.cash_account_pkid) {
        next = next.filter(f => f !== 'cash_account_pkid');
      }
      return next;
    });
  }, [paymentMethod, modalEdit]);

  const handleClose = () => {
    if (modalEdit) setModalEdit(false);
    if (modal) setModal(false);

    setForm(salesDownPaymentInvoiceInitialState);
    setSelectedSalesOrder(undefined);
    setEmptyField([]);
  };

  const handleCancel = () => {
    if (
      JSON.stringify(form) ===
      JSON.stringify(salesDownPaymentInvoiceInitialState)
    ) {
      handleClose();
    } else {
      setShowDiscardDialog(true);
    }
  };

  const confirmDiscard = () => {
    setShowDiscardDialog(false);
    handleClose();
  };

  const handleAutoGenerateInvoiceNumber = (checked: boolean) => {
    setIsAutoGenerate(checked);
    if (checked) {
      setForm(f => ({ ...f, invoice_number: null }));
      setEmptyField(errs => errs.filter(f => f !== 'invoice_number'));
    }
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = !mandatoryValidation();

    const pmErrors: string[] = [];

    if (isMandatoryEmpty || pmErrors.length) {
      setErrorMessage({
        title: 'Some Field is Empty',
        description: 'Please fill all mandatory field',
      });
      setShowErrorDialog(true);
    } else {
      try {
        const payload = {
          ...form,
          // Ensure amounts and percents are numeric and field 'paid' is included
          dp_percent: Number(form.dp_percent || 0),
          dp_paid_amount: Number(form.dp_paid_amount || 0),
          paid: Number(form.dp_paid_amount || 0), // Map to 'paid' as requested
          sub_total: Number(form.sub_total || 0),
          total: Number(form.total || 0),
          idempotency_key: idempotencyKey,
          payment_method: {
            ...paymentMethod,
            payment_date: paymentMethod.payment_date
              ? new Date(paymentMethod.payment_date).toISOString()
              : null,
          },
        };

        if (modalEdit) {
          await updateSalesDownPaymentInvoice({
            pkid: pkid,
            data: payload,
          });
          setModalEdit(false);
        }
        if (modal) {
          await createSalesDownPaymentInvoice(payload);
          setModal(false);
        }
        setForm(salesDownPaymentInvoiceInitialState);
        setSelectedSalesOrder(undefined);
        setEmptyField([]);

        // Refetch immediately for real-time updates
        if (refetch) refetch();
        refetchEligibleSalesOrder();

        setShowSuccessDialog(true);
      } catch {
        setErrorMessage({
          title: 'Error!',
          description: 'Something went wrong',
        });
        setShowErrorDialog(true);
      }
    }
  };

  const handleSuccessClose = () => {
    setShowSuccessDialog(false);
  };

  const isPending = isCreating || isUpdating;

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog
        as='div'
        open={modal || modalEdit}
        onClose={handleClose}
        className='relative z-50'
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
          <div className='fixed inset-0 bg-black/60' />
        </Transition.Child>

        <div className='fixed inset-0 overflow-y-auto px-4'>
          <div className='flex min-h-screen items-center justify-center'>
            <Dialog.Panel className='panel w-full max-w-5xl overflow-hidden rounded-lg border-0 bg-white p-0 text-black shadow-xl dark:bg-stone-950 dark:text-white-dark'>
              {/* Header */}
              <div className='flex items-center justify-between border-b border-stone-100 bg-stone-50/50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900'>
                <div>
                  <h5 className='text-xl font-bold text-stone-900 dark:text-stone-100'>
                    {modal ? t('add') : t('edit')}{' '}
                    {t('sales_down_payment_invoice')}
                  </h5>
                  <p className='mt-1 text-xs text-stone-500'>
                    {modal
                      ? 'Create new down payment invoice'
                      : 'Update down payment invoice details'}
                  </p>
                </div>
                <button
                  onClick={handleClose}
                  type='button'
                  className='rounded-md p-1 hover:bg-stone-200 dark:hover:bg-stone-800'
                >
                  <X className='h-5 w-5 text-stone-500' />
                </button>
              </div>

              <div className='flex max-h-[80vh] flex-col gap-6 overflow-y-auto bg-white p-6 dark:bg-stone-950'>
                <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                  {/* LEFT COLUMN */}
                  <div className='flex flex-col gap-5'>
                    {/* Transaction Details */}
                    <div className='space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800'>
                      <div className='space-y-1 mb-4'>
                        <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                          Transaction Details
                        </h3>
                      </div>

                      {/* Sales Order */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='sales_order_pkid'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ar_sales_invoice_down_payment_invoice_sales_order_code',
                          )}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        {modalEdit ? (
                          <Input
                            value={
                              selectedSalesOrder?.code ||
                              form.salesOrder?.code ||
                              '-'
                            }
                            readOnly
                            className='h-10 border-stone-200 bg-stone-50 font-bold text-stone-900 dark:bg-stone-900/50 dark:text-stone-100'
                          />
                        ) : (
                          <SalesOrderCombobox
                            value={form.sales_order_pkid}
                            onChange={(value, item) => {
                              handleOnChange(value, 'sales_order_pkid');
                              if (item?.currency_code) {
                                handleOnChange(
                                  item.currency_code,
                                  'currency_code',
                                );
                              }
                            }}
                            error={emptyField.includes('sales_order_pkid')}
                            className='h-10 border-stone-200'
                          />
                        )}
                      </div>

                      {/* Invoice Number */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='invoice_number'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ar_sales_invoice_down_payment_invoice_invoice_number',
                          )}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <div className='flex gap-2'>
                          <Tooltip
                            id='is_auto_generate'
                            content={t(
                              'form_ar_sales_invoice_auto_generate_tooltip',
                            )}
                          />
                          <div
                            className='flex h-10 items-center justify-center rounded-md border border-stone-200 bg-stone-50 px-3 hover:bg-stone-100 dark:border-stone-800 dark:bg-stone-900'
                            data-tooltip-id='is_auto_generate'
                          >
                            <Switch
                              checked={isAutoGenerate}
                              onCheckedChange={handleAutoGenerateInvoiceNumber}
                              disabled={modalEdit}
                              className='scale-75'
                            />
                          </div>
                          <Input
                            id='invoice_number'
                            value={form.invoice_number || ''}
                            onChange={e =>
                              handleOnChange(e.target.value, 'invoice_number')
                            }
                            placeholder='Example: INV-DP-12345'
                            className={cn(
                              'h-10 font-bold',
                              emptyField.includes('invoice_number') &&
                                'border-red-500',
                            )}
                            disabled={isAutoGenerate || modalEdit}
                          />
                        </div>
                      </div>

                      {/* Currency */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='currency_code'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ar_sales_invoice_down_payment_invoice_currency_code',
                          )}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <CurrencyCombobox
                          value={form.currency_code}
                          valueType='code'
                          onChange={value =>
                            handleOnChange(value, 'currency_code')
                          }
                          disabled={modalEdit}
                          modal={false}
                          className='!mt-0 h-10 border-stone-200'
                          error={emptyField.includes('currency_code')}
                        />
                      </div>
                    </div>

                    {/* Dates */}
                    <div className='space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800'>
                      <div className='grid grid-cols-2 gap-4'>
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='invoice_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t(
                              'form_ar_sales_invoice_down_payment_invoice_invoice_date',
                            )}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={
                              form.invoice_date
                                ? new Date(form.invoice_date)
                                : null
                            }
                            onChange={date =>
                              handleOnChange(date, 'invoice_date')
                            }
                            placeholder='Select Date'
                            modal={false}
                            className={cn(
                              'h-10 font-medium',
                              emptyField.includes('invoice_date') &&
                                'border-red-500',
                            )}
                          />
                        </div>
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='due_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t(
                              'form_ar_sales_invoice_down_payment_invoice_due_date',
                            )}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={
                              form.due_date ? new Date(form.due_date) : null
                            }
                            onChange={date => handleOnChange(date, 'due_date')}
                            placeholder='Select Date'
                            modal={false}
                            className={cn(
                              'h-10 font-medium',
                              emptyField.includes('due_date') &&
                                'border-red-500',
                            )}
                          />
                        </div>
                      </div>
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='dispatched_date'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ar_sales_invoice_down_payment_invoice_dispatched_date',
                          )}
                        </Label>
                        <DatePickerInput
                          value={
                            form.dispatched_date
                              ? new Date(form.dispatched_date)
                              : null
                          }
                          onChange={date =>
                            handleOnChange(date, 'dispatched_date')
                          }
                          placeholder='Select Date'
                          modal={false}
                          className='h-10 font-medium'
                        />
                      </div>
                    </div>
                  </div>

                  {/* RIGHT COLUMN */}
                  <div className='flex flex-col gap-5'>
                    {/* Down Payment Configuration */}
                    <div className='space-y-4 rounded-xl border border-stone-200 bg-stone-50/50 p-5 dark:border-stone-800 dark:bg-stone-900/50'>
                      <div className='space-y-1 mb-4'>
                        <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                          Payment & Notes
                        </h3>
                        <p className='text-sm text-stone-500'>
                          Payment method and additional notes.
                        </p>
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='dp_method'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t(
                              'form_ar_sales_invoice_down_payment_invoice_dp_method',
                            )}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <Select
                            id='dp_method'
                            name='dp_method'
                            placeholder='Select Method'
                            className='basic-single'
                            options={downPaymentMethodOptions}
                            menuPlacement='auto'
                            styles={{
                              menu: provided => ({ ...provided, zIndex: 9999 }),
                              control: provided => ({
                                ...provided,
                                borderColor: emptyField.includes('dp_method')
                                  ? 'red'
                                  : provided.borderColor,
                                height: '40px',
                              }),
                            }}
                            onChange={(option: SelectedOption | null) =>
                              handleOnChange(
                                option?.value as string,
                                'dp_method',
                              )
                            }
                            isDisabled={!selectedPkid || modalEdit}
                            value={
                              downPaymentMethodOptions.find(
                                o => o.value === form.dp_method,
                              ) || null
                            }
                          />
                        </div>
                        <div className='space-y-1.5'>
                          <div className='flex items-center justify-between'>
                            <Label
                              htmlFor='dp_value'
                              className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                            >
                              {form.dp_method === 'percent'
                                ? 'Percentage (%)'
                                : 'Amount'}{' '}
                              <span className='text-red-500'>*</span>
                            </Label>
                            <button
                              type='button'
                              onClick={handlePayFull}
                              className='rounded-md bg-stone-100 px-2 py-0.5 text-xs font-bold text-stone-600 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700'
                            >
                              Max
                            </button>
                          </div>
                          {form.dp_method === 'percent' ? (
                            <div className='relative'>
                              <Input
                                id='dp_percent'
                                value={form.dp_percent || ''}
                                onChange={e =>
                                  handleOnChange(e.target.value, 'dp_percent')
                                }
                                className={cn(
                                  'h-10 pr-8 text-right font-bold',
                                  emptyField.includes('dp_percent') &&
                                    'border-red-500',
                                )}
                                disabled={
                                  !form.dp_method || !selectedPkid || modalEdit
                                }
                              />
                              <span className='absolute right-3 top-2.5 text-stone-500 font-bold'>
                                %
                              </span>
                            </div>
                          ) : (
                            <PriceInput
                              currencyCode={form.currency_code ?? 'IDR'}
                              value={form.dp_paid_amount?.toString() ?? ''}
                              onChange={e =>
                                handleOnChange(e.target.value, 'dp_paid_amount')
                              }
                              isDisabled={
                                !form.dp_method ||
                                !selectedPkid ||
                                form.dp_method !== 'cash' ||
                                modalEdit
                              }
                              isError={emptyField.includes('dp_paid_amount')}
                              placeholder='0'
                              className='h-10'
                            />
                          )}
                        </div>
                      </div>

                      {/* Remaining Balance & Calculated DP Amount Display */}
                      <div className='space-y-3 rounded-lg bg-stone-100/50 p-4 dark:bg-stone-800/50'>
                        <div className='flex justify-between items-center text-sm'>
                          <span className='text-stone-500 font-medium'>
                            Remaining Balance
                          </span>
                          <span className='font-bold text-stone-900 dark:text-stone-100'>
                            {formatCurrencyDisplay(
                              remainingAmount,
                              form.currency_code ?? 'IDR',
                            )}
                          </span>
                        </div>

                        <div className='h-px bg-stone-200 dark:bg-stone-700' />

                        <div className='flex justify-between items-center'>
                          <span className='font-bold text-orange-900 dark:text-orange-200'>
                            Down Payment Total
                          </span>
                          <span className='text-xl font-bold text-orange-600 dark:text-orange-500'>
                            {formatCurrencyDisplay(
                              Number(form.dp_paid_amount || 0),
                              form.currency_code ?? 'IDR',
                            )}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Description */}
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor='description'
                        className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                      >
                        Description
                      </Label>
                      <Textarea
                        id='description'
                        placeholder='Add notes or description here...'
                        value={form.description || ''}
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                        className='flex min-h-[80px] w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm shadow-sm font-bold text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                      />
                    </div>

                    {/* Financial Summary */}
                    {selectedSalesOrder && (
                      <div className='rounded-xl border border-stone-200 p-5 dark:border-stone-800'>
                        <h4 className='mb-4 text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                          Sales Order Summary (Full Breakdown)
                        </h4>
                        <div className='space-y-3 text-sm'>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_sub_total')} (Subtotal)
                            </span>
                            <span className='font-bold'>
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.sub_total || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_discount')}
                            </span>
                            <span className='font-bold text-red-500'>
                              -{' '}
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.discount_amount || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_delivery_cost')}
                            </span>
                            <span className='font-bold'>
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.delivery_cost || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              Warranty Claim
                            </span>
                            <span className='font-bold'>
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.warranty_claim || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>{t('tax')}</span>
                            <span className='font-bold'>
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.tax || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='my-2 border-t border-stone-100 dark:border-stone-800' />
                          <div className='flex justify-between text-base'>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              Grand Total Sales Order
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {formatCurrencyDisplay(
                                Number(selectedSalesOrder.total_amount || 0),
                                form.currency_code || 'IDR',
                              )}
                            </span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className='flex items-center justify-end border-t border-stone-100 bg-stone-50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900'>
                <Button
                  variant='outline'
                  onClick={handleCancel}
                  className='mr-3 border-stone-200 font-bold text-stone-600 hover:bg-stone-100 disabled:opacity-50 dark:border-stone-800 dark:text-stone-400 dark:hover:bg-stone-800'
                  disabled={isPending}
                >
                  {t('cancel')}
                </Button>
                <Button
                  onClick={handleSubmit}
                  className='bg-orange-500 font-bold text-white hover:bg-orange-600 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700'
                  disabled={isPending}
                >
                  {isPending ? (
                    <span className='flex items-center gap-2'>
                      {t('saving')}...
                    </span>
                  ) : (
                    t('save')
                  )}
                </Button>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>

      {/* Discard Confirmation Dialog */}
      <AlertDialog open={showDiscardDialog} onOpenChange={setShowDiscardDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              Your data will not be saved!
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>No, cancel!</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDiscard}
              className='bg-red-500 hover:bg-red-600 text-white'
            >
              Yes, Discard it!
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Error Dialog */}
      <AlertDialog open={showErrorDialog} onOpenChange={setShowErrorDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{errorMessage.title}</AlertDialogTitle>
            <AlertDialogDescription>
              {errorMessage.description}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction>Close</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Success Dialog */}
      <AlertDialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Saved!</AlertDialogTitle>
            <AlertDialogDescription>
              Your Invoice has been saved.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction onClick={handleSuccessClose}>
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Transition>
  );
};

export default ModalCreateSalesDownPaymentInvoice;
