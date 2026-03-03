import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Tooltip } from 'react-tooltip';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import {
  CreatePurchaseInvoicePayload,
  useCreatePurchaseInvoice,
} from '@/hooks/account_payable/purchase_invoice/useCreatePurchaseInvoice';
import { useGetEligiblePurchaseOrders } from '@/hooks/account_payable/purchase_invoice/useGetEligiblePurchaseOrders';
import { useGetPurchaseInvoiceByPkid } from '@/hooks/account_payable/purchase_invoice/useGetPurchaseInvoiceByPkid';
import { useUpdatePurchaseInvoice } from '@/hooks/account_payable/purchase_invoice/useUpdatePurchaseInvoice';
import { useGetPurchaseOrderByPkid } from '@/hooks/purchasing/purchase_order/useGetPurchaseOrderByPkid';

import { EligiblePurchaseOrderCombobox } from '@/components/apps/account_payable/purchase_invoice/_components/EligiblePurchaseOrderCombobox';
import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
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

import { purchaseInvoiceInitialState } from '@/helpers/utils/account_payable/purchase_invoice';
import { generateIdempotencyKey } from '@/helpers/utils/common/uuid';
import { PurchaseOrderProperty } from '@/helpers/utils/purchasing/purchase_order';

interface IModalRegisterPurchaseInvoiceProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalPurchaseInvoice = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterPurchaseInvoiceProps) => {
  const { t } = getTranslation();

  const { refetch: refetchEligiblePurchaseOrder } =
    useGetEligiblePurchaseOrders();

  const { mutateAsync: createPurchaseInvoice, isPending: isCreating } =
    useCreatePurchaseInvoice();
  const { mutateAsync: updatePurchaseInvoice, isPending: isUpdating } =
    useUpdatePurchaseInvoice();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(purchaseInvoiceInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [isAutoGenerate, setIsAutoGenerate] = useState(false);

  const [selectedPkid, setSelectedPkid] = useState<number | null>(null);
  const [selectedPurchaseOrder, setSelectedPurchaseOrder] = useState<
    PurchaseOrderProperty | undefined
  >();

  // Alert Dialog states
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    title: '',
    description: '',
  });

  const [idempotencyKey, setIdempotencyKey] = useState<string>('');

  const { data: detailPurchaseOrder } = useGetPurchaseOrderByPkid(
    (selectedPkid as number) || 0,
    !!selectedPkid,
  );

  const {
    data: purchaseInvoiceDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetPurchaseInvoiceByPkid(pkid, enabled);

  useEffect(() => {
    if (modal && !modalEdit) {
      setIdempotencyKey(generateIdempotencyKey('purchase:invoice'));
      setForm(prev => ({
        ...prev,
        currency_code: prev.currency_code || 'IDR',
      }));
    }
  }, [modal, modalEdit]);

  useEffect(() => {
    if ((pkid || pkid === 0) && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (purchaseInvoiceDetail && modalEdit) {
      setForm(purchaseInvoiceDetail);
      if (purchaseInvoiceDetail.purchaseOrder) {
        setSelectedPurchaseOrder(
          purchaseInvoiceDetail.purchaseOrder as unknown as PurchaseOrderProperty,
        );
      }
      // Set selectedPkid to ensure dropdown shows selected value
      if (purchaseInvoiceDetail.purchase_order_pkid) {
        setSelectedPkid(Number(purchaseInvoiceDetail.purchase_order_pkid));
      }
    }
  }, [purchaseInvoiceDetail, modalEdit]);

  useEffect(() => {
    if (detailPurchaseOrder && !modalEdit) {
      setForm(prev => ({
        ...prev,
        currency_code: detailPurchaseOrder.currency_code ?? 'IDR',
        sub_total: Number(detailPurchaseOrder.sub_total ?? 0),
        delivery_cost: Number(detailPurchaseOrder.delivery_cost ?? 0),
        total: Number(detailPurchaseOrder.total_amount ?? 0),
        discount_amount: Number(detailPurchaseOrder.discount_amount ?? 0),
        taxes: Number(detailPurchaseOrder.tax ?? 0),
      }));
      setSelectedPurchaseOrder(
        detailPurchaseOrder as unknown as PurchaseOrderProperty,
      );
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
      setForm(purchaseInvoiceInitialState);
      setSelectedPurchaseOrder(undefined);
      setSelectedPkid(null);
      setEmptyField([]);
      setEnabled(false);
      setIsAutoGenerate(false);
    }
  }, [modal, modalEdit]);

  const mandatoryValidation = () => {
    const temp = { ...form } as Record<string, unknown>;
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
      'received_date',
      'description',
      'discounts',
      'tenant_id',
      'payment_status',
      'sub_total',
      'sub_total_item',
      'sub_total_taxes',
      'tax',
      'taxes',
      'discount_amount',
      'delivery_cost',
      'total', // Exclude total from UI validation as custom logic handles it
    ] as string[];

    if (isAutoGenerate) {
      excludeItemField.push('invoice_number');
    }
    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field] === null ||
        temp[field] === '' ||
        temp[field] === undefined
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
    value: string | number | Date | null | boolean,
    key: string,
  ) => {
    if (key === 'purchase_order_pkid' && value) {
      setSelectedPkid(Number(value));
    }
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleCancel = () => {
    if (
      JSON.stringify(form) === JSON.stringify(purchaseInvoiceInitialState) &&
      !selectedPurchaseOrder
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

  const handleClose = () => {
    if (modalEdit) {
      setModalEdit(false);
    }
    if (modal) {
      setModal(false);
    }
    setForm(purchaseInvoiceInitialState);
    setSelectedPurchaseOrder(undefined);
    setEmptyField([]);
  };

  const handleAutoGenerateInvoiceNumber = () => {
    setIsAutoGenerate(prev => {
      const next = !prev;
      if (next === false) {
        setForm(prevForm => ({
          ...prevForm,
          invoice_number: null,
        }));
      }
      return next;
    });
  };

  const buildCreatePayload = (): CreatePurchaseInvoicePayload => {
    return {
      purchase_order_pkid: form.purchase_order_pkid as number,
      invoice_number: isAutoGenerate
        ? null
        : (form.invoice_number as string | null),
      invoice_date: new Date(form.invoice_date as Date)
        .toISOString()
        .slice(0, 10),
      due_date: new Date(form.due_date as Date).toISOString().slice(0, 10),
      received_date: form.received_date
        ? new Date(form.received_date as Date).toISOString().slice(0, 10)
        : null,
      taxes_included: form.taxes_included,
      discount_included: form.discount_included,
      description: form.description ?? null,
      idempotency_key: idempotencyKey,
      payment_method: null,
    } as unknown as CreatePurchaseInvoicePayload;
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      setErrorMessage({
        title: 'Some Field is Empty',
        description: 'Please fill all mandatory field',
      });
      setShowErrorDialog(true);
    } else {
      try {
        if (modalEdit) {
          await updatePurchaseInvoice({
            pkid: pkid,
            data: form,
          });
          setModalEdit(false);
        }
        if (modal) {
          const payload = buildCreatePayload();
          await createPurchaseInvoice(payload);
          setModal(false);
        }
        setForm(purchaseInvoiceInitialState);
        setSelectedPurchaseOrder(undefined);
        setEmptyField([]);

        // Refetch immediately
        refetch();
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
                    {modal ? t('add') : t('edit')} {t('purchase_invoice')}
                  </h5>
                  <p className='mt-1 text-xs text-stone-500'>
                    {modal
                      ? 'Create new purchase invoice'
                      : 'Update purchase invoice details'}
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
                {/* Main Form Grid */}
                <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                  {/* Left Column: Transaction Details */}
                  <div className='flex flex-col gap-5'>
                    <div className='space-y-1'>
                      <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                        Transaction Details
                      </h3>
                      <p className='text-sm text-stone-500'>
                        General information about the invoice.
                      </p>
                    </div>

                    <div className='space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800'>
                      {/* Purchase Order Selection */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='purchase_order_pkid'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('form_ap_purchase_invoice_purchase_order_code')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <EligiblePurchaseOrderCombobox
                          value={form.purchase_order_pkid}
                          onChange={value =>
                            handleOnChange(value, 'purchase_order_pkid')
                          }
                          disabled={modalEdit}
                          error={emptyField.includes('purchase_order_pkid')}
                          selectedCode={form.purchaseOrder?.code}
                          modal={false}
                          className='h-10 border-stone-200'
                        />
                      </div>

                      {/* Invoice Number */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='invoice_number'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('form_ap_purchase_invoice_invoice_number')}{' '}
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
                            placeholder='Example: INV-12345'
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
                          {t('form_ap_purchase_invoice_currency_code')}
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
                        />
                      </div>

                      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2'>
                        {/* Invoice Date */}
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='invoice_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t('form_ap_purchase_invoice_invoice_date')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={form.invoice_date}
                            onChange={date =>
                              handleOnChange(date, 'invoice_date')
                            }
                            error={
                              emptyField.includes('invoice_date')
                                ? 'Invoice date is required'
                                : undefined
                            }
                            className='h-10'
                          />
                        </div>

                        {/* Due Date */}
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='due_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t('form_ap_purchase_invoice_due_date')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={form.due_date}
                            onChange={date => handleOnChange(date, 'due_date')}
                            error={
                              emptyField.includes('due_date')
                                ? 'Due date is required'
                                : undefined
                            }
                            className='h-10'
                          />
                        </div>
                      </div>

                      {/* Received Date */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='received_date'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('form_ap_purchase_invoice_received_date')}
                        </Label>
                        <DatePickerInput
                          value={form.received_date}
                          onChange={date =>
                            handleOnChange(date, 'received_date')
                          }
                          className='h-10'
                        />
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Summary & Notes */}
                  <div className='flex flex-col gap-5'>
                    <div className='space-y-1'>
                      <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                        Summary & Notes
                      </h3>
                      <p className='text-sm text-stone-500'>
                        Financial calculations and additional notes.
                      </p>
                    </div>

                    <div className='space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800'>
                      {selectedPurchaseOrder && (
                        <div className='rounded-xl border border-stone-200 bg-stone-50/50 p-5 dark:border-stone-800 dark:bg-stone-900/50'>
                          <h4 className='mb-4 text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                            Financial Summary (Purchase Order)
                          </h4>
                          <div className='space-y-3'>
                            <div className='flex justify-between text-sm'>
                              <span className='text-stone-500'>
                                {t('sub_total')} (Subtotal)
                              </span>
                              <span className='font-bold text-stone-900 dark:text-stone-100'>
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: form.currency_code || 'IDR',
                                }).format(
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
                                )}
                              </span>
                            </div>
                            <div className='flex justify-between text-sm'>
                              <span className='text-stone-500'>
                                {t('discount')}
                              </span>
                              <span className='font-bold text-red-500'>
                                -{' '}
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: form.currency_code || 'IDR',
                                }).format(
                                  Number(
                                    selectedPurchaseOrder.discount_amount || 0,
                                  ),
                                )}
                              </span>
                            </div>
                            <div className='flex justify-between text-sm'>
                              <span className='text-stone-500'>
                                {t('delivery_cost')}
                              </span>
                              <span className='font-bold text-stone-900 dark:text-stone-100'>
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: form.currency_code || 'IDR',
                                }).format(
                                  Number(
                                    selectedPurchaseOrder.delivery_cost || 0,
                                  ),
                                )}
                              </span>
                            </div>
                            <div className='flex justify-between text-sm'>
                              <span className='text-stone-500'>{t('tax')}</span>
                              <span className='font-bold text-stone-900 dark:text-stone-100'>
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: form.currency_code || 'IDR',
                                }).format(
                                  Number(selectedPurchaseOrder.tax || 0),
                                )}
                              </span>
                            </div>

                            {/* DP Deduction Section */}
                            {(() => {
                              const dpInvoices =
                                selectedPurchaseOrder.invoices?.filter(
                                  (inv: { paid?: number | string }) =>
                                    Number(inv.paid || 0) > 0,
                                ) || [];
                              const totalPaidDP = dpInvoices.reduce(
                                (
                                  sum: number,
                                  inv: { paid?: number | string },
                                ) => sum + Number(inv.paid || 0),
                                0,
                              );

                              if (totalPaidDP > 0) {
                                return (
                                  <>
                                    <div className='flex justify-between text-sm'>
                                      <span className='text-stone-500'>
                                        Less: Down Payment
                                      </span>
                                      <span className='font-bold text-red-500'>
                                        -{' '}
                                        {new Intl.NumberFormat('id-ID', {
                                          style: 'currency',
                                          currency: form.currency_code || 'IDR',
                                        }).format(totalPaidDP)}
                                      </span>
                                    </div>
                                    <div className='my-2 border-t border-stone-200 dark:border-stone-700' />
                                    <div className='flex justify-between text-base'>
                                      <span className='font-bold text-stone-900 dark:text-stone-100'>
                                        Balance Due (Sisa Tagihan)
                                      </span>
                                      <span className='font-bold text-orange-600 dark:text-orange-500'>
                                        {new Intl.NumberFormat('id-ID', {
                                          style: 'currency',
                                          currency: form.currency_code || 'IDR',
                                        }).format(
                                          Number(
                                            selectedPurchaseOrder.total_amount ||
                                              0,
                                          ) - totalPaidDP,
                                        )}
                                      </span>
                                    </div>
                                  </>
                                );
                              }
                              return null;
                            })()}

                            <div className='my-2 border-t border-stone-200 dark:border-stone-700' />
                            <div className='flex justify-between text-base'>
                              <span className='font-bold text-stone-900 dark:text-stone-100'>
                                Total (Grand Total)
                              </span>
                              <span className='font-bold text-stone-900 dark:text-stone-100'>
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: form.currency_code || 'IDR',
                                }).format(
                                  Number(
                                    selectedPurchaseOrder.total_amount || 0,
                                  ),
                                )}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Description */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='description'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('description')}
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
                    </div>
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
            <AlertDialogAction onClick={() => setShowErrorDialog(false)}>
              Close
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

export default ModalPurchaseInvoice;
