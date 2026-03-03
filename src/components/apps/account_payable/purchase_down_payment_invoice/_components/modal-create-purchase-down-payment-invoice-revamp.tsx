'use client';

import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Select from 'react-select';
import { Tooltip } from 'react-tooltip';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreatePurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useCreatePurchaseDownPaymentInvoice';
import { useGetPurchaseDownPaymentInvoiceByPkid } from '@/hooks/account_payable/purchase_down_payment_invoice/useGetPurchaseDownPaymentInvoiceByPkid';
import { useUpdatePurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useUpdatePurchaseDownPaymentInvoice';
import { useGetEligiblePurchaseOrders } from '@/hooks/account_payable/purchase_invoice/useGetEligiblePurchaseOrders';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';

import { EligiblePurchaseOrderCombobox } from '@/components/apps/account_payable/purchase_invoice/_components/EligiblePurchaseOrderCombobox';
import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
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

import {
  downPaymentMethodOptions,
  purchaseDownPaymentInvoiceInitialState,
} from '@/helpers/utils/account_payable/purchase_down_payment_invoice';
import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';
import { generateIdempotencyKey } from '@/helpers/utils/common/uuid';
import {
  InvoiceSummary,
  PurchaseOrderProperty,
} from '@/helpers/utils/purchasing/purchase_order';

const { t } = getTranslation();

interface SelectedOption {
  value: string | number | null | undefined;
  label: string;
}

interface IModalRegisterPurchaseDownInvoiceProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalCreatePurchaseDownPaymentInvoice = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterPurchaseDownInvoiceProps) => {
  const { refetch: refetchEligiblePurchaseOrder } =
    useGetEligiblePurchaseOrders();

  const {
    mutateAsync: createPurchaseDownPaymentInvoice,
    isPending: isCreating,
  } = useCreatePurchaseDownPaymentInvoice();
  const {
    mutateAsync: updatePurchaseDownPaymentInvoice,
    isPending: isUpdating,
  } = useUpdatePurchaseDownPaymentInvoice();

  const appPkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(purchaseDownPaymentInvoiceInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const [selectedPkid, setSelectedPkid] = useState<number | null>(null);
  const [selectedPurchaseOrder, setSelectedPurchaseOrder] =
    useState<PurchaseOrderProperty>();

  const { data: detailPurchaseOrder, refetch: refetchDetailPurchaseOrder } =
    useGetPurchaseOrderByPkid(selectedPkid as number, !!selectedPkid);

  const {
    data: purchaseDownPaymentInvoiceDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetPurchaseDownPaymentInvoiceByPkid(appPkid, enabled);

  const [isAutoGenerate, setIsAutoGenerate] = useState(false);
  const [idempotencyKey, setIdempotencyKey] = useState<string>('');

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

  // Refresh PO detail when modal opens or PO selected
  useEffect(() => {
    if (modal && selectedPkid) {
      refetchDetailPurchaseOrder();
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
    if (appPkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [appPkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (purchaseDownPaymentInvoiceDetail && modalEdit) {
      setForm({
        ...purchaseDownPaymentInvoiceDetail,
        purchase_order_pkid: Number(
          purchaseDownPaymentInvoiceDetail.purchase_order_pkid,
        ),
        dp_percent: Number(purchaseDownPaymentInvoiceDetail.dp_percent || 0),
        dp_paid_amount: Number(purchaseDownPaymentInvoiceDetail.paid || 0),
        sub_total: Number(purchaseDownPaymentInvoiceDetail.sub_total || 0),
        total: Number(purchaseDownPaymentInvoiceDetail.total || 0),
      });

      // Initialize tempTotal and totalPaid for edit mode
      const totalPO = Number(purchaseDownPaymentInvoiceDetail.total || 0);
      setTempTotal(totalPO);

      // Calculate total paid by OTHER invoices
      const otherInvoicesSum =
        purchaseDownPaymentInvoiceDetail.purchaseOrder?.invoices
          ?.filter(
            (inv: InvoiceSummary) => Number(inv.pkid) !== Number(appPkid),
          )
          ?.reduce(
            (sum: number, inv: InvoiceSummary) => sum + Number(inv.paid || 0),
            0,
          ) || 0;
      setTotalPaid(otherInvoicesSum);

      // Set selectedPkid to ensure dropdown shows selected value
      if (purchaseDownPaymentInvoiceDetail.purchase_order_pkid) {
        setSelectedPkid(
          Number(purchaseDownPaymentInvoiceDetail.purchase_order_pkid),
        );
      }
    }
  }, [purchaseDownPaymentInvoiceDetail, modalEdit, appPkid]);

  useEffect(() => {
    if (detailPurchaseOrder && !modalEdit) {
      setForm(prev => ({
        ...prev,
        currency_code:
          detailPurchaseOrder.currency_code === '50' ||
          detailPurchaseOrder.currency_code === 50
            ? 'IDR'
            : (detailPurchaseOrder.currency_code ?? 'IDR'),
        sub_total: Number(detailPurchaseOrder.sub_total ?? 0),
        sub_total_item: Number(detailPurchaseOrder.sub_total ?? 0),
        sub_total_taxes: Number(detailPurchaseOrder.tax ?? 0),
        delivery_cost: Number(detailPurchaseOrder.delivery_cost ?? 0),
        discount_amount: Number(detailPurchaseOrder.discount_amount ?? 0),
        taxes_included: !!detailPurchaseOrder.taxes_included,
        discount_included: !!detailPurchaseOrder.discount_included,
        delivery_cost_included: !!detailPurchaseOrder.delivery_cost_included,
      }));
      setSelectedPurchaseOrder(detailPurchaseOrder as PurchaseOrderProperty);

      const totalPO = Number(detailPurchaseOrder.total_amount || 0);

      setTempTotal(totalPO);

      // Calculate total paid from existing invoices
      const paidSum =
        detailPurchaseOrder.invoices?.reduce(
          (sum: number, inv: InvoiceSummary) => sum + Number(inv.paid || 0),
          0,
        ) || 0;
      setTotalPaid(paidSum);
    }
  }, [detailPurchaseOrder, modalEdit]);

  useEffect(() => {
    if (modalEdit && form.purchaseOrder) {
      setSelectedPurchaseOrder(
        form.purchaseOrder as unknown as PurchaseOrderProperty,
      );
    }
  }, [form.purchaseOrder, modalEdit]);

  // Reset form and states when modal closes
  useEffect(() => {
    if (!modal && !modalEdit) {
      setForm(purchaseDownPaymentInvoiceInitialState);
      setSelectedPurchaseOrder(undefined);
      setSelectedPkid(null);
      setEmptyField([]);
      setEnabled(false);
      setTempTotal(0);
      setTotalPaid(0);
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
      | 'purchase_order_pkid'
      | 'currency_code'
      | 'invoice_date'
      | 'dp_method'
      | 'invoice_number'
      | 'dp_percent'
      | 'dp_paid_amount';

    const missing: string[] = [];
    const requiredBase: RequiredKey[] = [
      'purchase_order_pkid',
      'currency_code',
      'invoice_date',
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

      if (key === 'purchase_order_pkid') {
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
    if (name === 'currency_code' && value === '50') {
      value = 'IDR';
    }

    if (name === 'purchase_order_pkid') {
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
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setForm(prev => ({ ...prev, [name]: value as any }));

    setEmptyField(prev => {
      let next = prev.filter(f => f !== name);
      if (name === 'dp_method') {
        next = next.filter(f => f !== 'dp_percent' && f !== 'dp_paid_amount');
      }
      return next;
    });
  };

  const handleClose = () => {
    if (modalEdit) setModalEdit(false);
    if (modal) setModal(false);

    setForm(purchaseDownPaymentInvoiceInitialState);
    setSelectedPurchaseOrder(undefined);
    setSelectedPkid(null);
    setEmptyField([]);
  };

  const handleCancel = () => {
    if (
      JSON.stringify(form) ===
      JSON.stringify(purchaseDownPaymentInvoiceInitialState)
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

    if (isMandatoryEmpty) {
      setErrorMessage({
        title: 'Some Field is Empty',
        description: 'Please fill all mandatory field',
      });
      setShowErrorDialog(true);
    } else {
      try {
        const payload = {
          ...form,
          dp_percent: Number(form.dp_percent || 0),
          dp_paid_amount: Number(form.dp_paid_amount || 0),
          paid: Number(form.dp_paid_amount || 0), // Keeping generic 'paid' field
          sub_total: Number(form.sub_total || 0),
          total: Number(form.total || 0),
          idempotency_key: idempotencyKey,
          // Explicit nulls for removed/optional fields
          payment_method: null,
          advance_coa_pkid: undefined,
          numbering_pkid: null,
          transaction_type_pkid: null,
          source_module: 'purchase' as const,
          source_doc_type: 'purchase_dp_invoice' as const,
        };

        if (modalEdit) {
          await updatePurchaseDownPaymentInvoice({
            pkid: appPkid as number,
            data: {
              description: form.description ?? undefined,
              invoice_date: form.invoice_date
                ? new Date(form.invoice_date)
                : null,
              due_date: form.due_date ? new Date(form.due_date) : null,
              received_date: form.received_date
                ? new Date(form.received_date)
                : null,
            },
          });
          setModalEdit(false);
        }
        if (modal) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          await createPurchaseDownPaymentInvoice(payload as any);
          setModal(false);
        }
        setForm(purchaseDownPaymentInvoiceInitialState);
        setSelectedPurchaseOrder(undefined);
        setEmptyField([]);

        if (refetch) refetch();
        refetchEligiblePurchaseOrder();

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
                    {t('purchase_down_payment_invoice')}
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
                        <p className='text-sm text-stone-500'>
                          General information about the invoice.
                        </p>
                      </div>

                      {/* Purchase Order */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='purchase_order_pkid'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ap_purchase_invoice_down_payment_invoice_order_code',
                          )}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        {modalEdit ? (
                          <Input
                            value={
                              selectedPurchaseOrder?.code ||
                              form.purchaseOrder?.code ||
                              '-'
                            }
                            readOnly
                            className='h-10 border-stone-200 bg-stone-50 font-bold text-stone-900 dark:bg-stone-900/50 dark:text-stone-100'
                          />
                        ) : (
                          <EligiblePurchaseOrderCombobox
                            value={selectedPkid}
                            onChange={(value, item) => {
                              handleOnChange(value, 'purchase_order_pkid');
                              // Assuming EligiblePurchaseOrderCombobox items have currency_code
                              if (item?.currency_code) {
                                handleOnChange(
                                  item.currency_code,
                                  'currency_code',
                                );
                              }
                            }}
                            error={emptyField.includes('purchase_order_pkid')}
                            placeholder='Select Purchase Order'
                            modal={false}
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
                            'form_ap_purchase_invoice_down_payment_invoice_invoice_number',
                          )}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <div className='flex gap-2'>
                          <Tooltip
                            id='is_auto_generate'
                            content={t(
                              'form_ap_purchase_invoice_auto_generate_tooltip',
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
                            'form_ap_purchase_invoice_down_payment_invoice_currency_code',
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
                              'form_ap_purchase_invoice_down_payment_invoice_invoice_date',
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
                              'form_ap_purchase_invoice_down_payment_invoice_due_date',
                            )}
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
                          htmlFor='received_date'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t(
                            'form_ap_purchase_invoice_down_payment_invoice_received_date',
                          )}
                        </Label>
                        <DatePickerInput
                          value={
                            form.received_date
                              ? new Date(form.received_date)
                              : null
                          }
                          onChange={date =>
                            handleOnChange(date, 'received_date')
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
                              'form_ap_purchase_invoice_down_payment_invoice_dp_method',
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
                                value={form.dp_percent || ''}
                                onChange={e =>
                                  handleOnChange(e.target.value, 'dp_percent')
                                }
                                placeholder='0'
                                className={cn(
                                  'h-10 pr-8 text-right font-bold',
                                  emptyField.includes('dp_percent') &&
                                    'border-red-500',
                                )}
                                disabled={!selectedPkid || modalEdit}
                              />
                              <span className='absolute right-3 top-2.5 text-stone-500 font-bold'>
                                %
                              </span>
                            </div>
                          ) : (
                            <PriceInput
                              value={
                                form.dp_paid_amount
                                  ? form.dp_paid_amount.toString()
                                  : ''
                              }
                              onChange={e =>
                                handleOnChange(e.target.value, 'dp_paid_amount')
                              }
                              currencyCode={form.currency_code ?? 'IDR'}
                              placeholder='0'
                              className={cn(
                                'h-10 font-bold',
                                emptyField.includes('dp_paid_amount') &&
                                  'border-red-500',
                              )}
                              isDisabled={
                                !selectedPkid ||
                                modalEdit ||
                                form.dp_method !== 'cash'
                              }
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
                        {t(
                          'form_ap_purchase_invoice_down_payment_invoice_description',
                        )}
                      </Label>
                      <Textarea
                        id='description'
                        className='flex min-h-[80px] w-full rounded-lg border border-stone-300 bg-transparent px-3 py-2 text-sm shadow-sm font-bold text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                        placeholder='Enter remarks or description...'
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                        value={form.description || ''}
                      />
                    </div>

                    {/* Financial Summary */}
                    {selectedPurchaseOrder && (
                      <div className='rounded-xl border border-stone-200 p-5 dark:border-stone-800 bg-stone-50/50 dark:bg-stone-900/50'>
                        <h4 className='mb-4 text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                          Purchase Order Summary (Full Breakdown)
                        </h4>
                        <div className='space-y-3 text-sm'>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              {t('sub_total')} (Subtotal)
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {formatCurrencyDisplay(
                                (() => {
                                  const subtotal = Number(
                                    selectedPurchaseOrder.sub_total || 0,
                                  );
                                  if (subtotal > 0) return subtotal;
                                  return (
                                    selectedPurchaseOrder.purchaseOrderDetails?.reduce(
                                      (acc, detail) =>
                                        acc + Number(detail.total_price || 0),
                                      0,
                                    ) || 0
                                  );
                                })(),
                                form.currency_code ?? 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>Discount</span>
                            <span className='font-bold text-red-500'>
                              -{' '}
                              {formatCurrencyDisplay(
                                Number(
                                  selectedPurchaseOrder.discount_amount || 0,
                                ),
                                form.currency_code ?? 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>
                              Delivery Cost
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {formatCurrencyDisplay(
                                Number(
                                  selectedPurchaseOrder.delivery_cost || 0,
                                ),
                                form.currency_code ?? 'IDR',
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between'>
                            <span className='text-stone-500'>{t('tax')}</span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {formatCurrencyDisplay(
                                Number(selectedPurchaseOrder?.tax || 0),
                                form.currency_code ?? 'IDR',
                              )}
                            </span>
                          </div>

                          <div className='my-2 border-t border-stone-100 dark:border-stone-800' />
                          <div className='flex justify-between text-base'>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              Grand Total Purchase Order
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {formatCurrencyDisplay(
                                Number(tempTotal || 0),
                                form.currency_code ?? 'IDR',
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
              <div className='flex items-center justify-end gap-3 border-t border-stone-100 bg-stone-50/50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900'>
                <Button
                  variant='outline'
                  onClick={handleCancel}
                  className='mr-3 border-stone-200 font-bold text-stone-600 hover:bg-stone-100 disabled:opacity-50 dark:border-stone-800 dark:text-stone-400 dark:hover:bg-stone-800'
                  disabled={isPending}
                >
                  Discard
                </Button>
                <Button
                  onClick={handleSubmit}
                  className='bg-orange-500 font-bold text-white hover:bg-orange-600 disabled:opacity-50 dark:bg-orange-600 dark:hover:bg-orange-700'
                  disabled={isPending}
                >
                  {isPending ? (
                    <span className='flex items-center gap-2'>
                      Processing...
                    </span>
                  ) : modalEdit ? (
                    'Update'
                  ) : (
                    'Save'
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
            <AlertDialogTitle>Discard Changes?</AlertDialogTitle>
            <AlertDialogDescription>
              You have unsaved changes. Are you sure you want to discard them?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDiscard}>
              Discard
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
            <AlertDialogAction onClick={() => setShowErrorDialog(false)}>
              Okay
            </AlertDialogAction>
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

export default ModalCreatePurchaseDownPaymentInvoice;
