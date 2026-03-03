import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Tooltip } from 'react-tooltip';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreateSalesInvoice } from '@/hooks/account_receivable/sales_invoice/useCreateSalesInvoice';
import { useGetEligibleSalesOrders } from '@/hooks/account_receivable/sales_invoice/useGetEligibleSalesOrders';
import { useGetSalesInvoiceByPkid } from '@/hooks/account_receivable/sales_invoice/useGetSalesInvoiceByPkid';
import { useUpdateSalesInvoice } from '@/hooks/account_receivable/sales_invoice/useUpdateSalesInvoice';
import { useGetSalesOrderByPkid } from '@/hooks/sales/sales_order/useGetSalesOrderByPkid';

import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import { SalesOrderCombobox } from '@/components/apps/sales/sales_order/_components/SalesOrderCombobox';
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
  salesInvoiceInitialState,
  SalesOrder,
} from '@/helpers/utils/account_receivable/sales_invoice';

interface IModalRegisterSalesInvoiceProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalSalesInvoce = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterSalesInvoiceProps) => {
  const { t } = getTranslation();

  const { refetch: refetchEligibleSalesOrder } = useGetEligibleSalesOrders();

  const { mutateAsync: createSalesInvoice, isPending: isCreating } =
    useCreateSalesInvoice();
  const { mutateAsync: updateSalesInvoice, isPending: isUpdating } =
    useUpdateSalesInvoice();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const [form, setForm] = useState(salesInvoiceInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);

  const [isAutoGenerate, setIsAutoGenerate] = useState(false);

  const [selectedPkid, setSelectedPkid] = useState<number | null>(null);
  const [selectedSalesOrder, setSelectedSalesOrder] = useState<SalesOrder>();

  // Alert Dialog states
  const [showDiscardDialog, setShowDiscardDialog] = useState(false);
  const [showErrorDialog, setShowErrorDialog] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [errorMessage, setErrorMessage] = useState({
    title: '',
    description: '',
  });

  const { data: detailSalesOrder, refetch: refetchSalesOrder } =
    useGetSalesOrderByPkid(selectedPkid as number, !!selectedPkid);

  useEffect(() => {
    if (selectedPkid) {
      refetchSalesOrder();
    }
  }, [selectedPkid, refetchSalesOrder]);

  const {
    data: salesInvoiceDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetSalesInvoiceByPkid(pkid, enabled);

  useEffect(() => {
    if ((pkid || pkid === 0) && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (salesInvoiceDetail && modalEdit) {
      setForm({
        ...salesInvoiceDetail,
        sales_order_pkid: Number(salesInvoiceDetail.sales_order_pkid),
        sub_total: Number(salesInvoiceDetail.sub_total || 0),
        total: Number(salesInvoiceDetail.total || 0),
        discount_amount: Number(salesInvoiceDetail.discount_amount || 0),
        delivery_cost: Number(salesInvoiceDetail.delivery_cost || 0),
      });
      if (salesInvoiceDetail.salesOrder) {
        setSelectedSalesOrder(salesInvoiceDetail.salesOrder);
      }
      // Set selectedPkid to ensure dropdown shows selected value
      if (salesInvoiceDetail.sales_order_pkid) {
        setSelectedPkid(Number(salesInvoiceDetail.sales_order_pkid));
      }
    }
  }, [salesInvoiceDetail, modalEdit]);

  useEffect(() => {
    if (detailSalesOrder && !modalEdit) {
      setForm(prev => ({
        ...prev,
        currency_code: detailSalesOrder.currency_code ?? '',
        sub_total:
          detailSalesOrder.sub_total ?? detailSalesOrder.total_price ?? 0,
        delivery_cost: detailSalesOrder.delivery_cost ?? 0,
        total: detailSalesOrder.total_amount ?? 0,
        discount_amount: detailSalesOrder.discount_amount ?? 0,
      }));
      setSelectedSalesOrder(detailSalesOrder);
    }
  }, [detailSalesOrder, modalEdit]);

  useEffect(() => {
    if (modalEdit && form.salesOrder) {
      setSelectedSalesOrder(form.salesOrder);
    }
  }, [form.salesOrder, modalEdit]);

  // Reset form and states when modal closes
  useEffect(() => {
    if (!modal && !modalEdit) {
      setForm(salesInvoiceInitialState);
      setSelectedSalesOrder(undefined);
      setSelectedPkid(null);
      setEmptyField([]);
      setEnabled(false);
    }
  }, [modal, modalEdit]);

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
      'received_date',
      'description',
      'discounts',
      'tenant_id',
      'payment_status',
      'sub_total',
      'dispatched_date',
      'total',
      'discount_amount',
      'delivery_cost',
    ] as string[];

    if (isAutoGenerate) {
      excludeItemField.push('invoice_number');
    }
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
    value: string | number | Date | null | boolean,
    key: string,
  ) => {
    if (key === 'sales_order_pkid') {
      setSelectedPkid(Number(value));
    }
    setForm({ ...form, [key]: value });
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(salesInvoiceInitialState)) {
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
    setForm(salesInvoiceInitialState);
    setSelectedSalesOrder(undefined);
    setEmptyField([]);
  };

  const handleAutoGenerateInvoiceNumber = () => {
    setIsAutoGenerate(!isAutoGenerate);
    if (!isAutoGenerate) {
      setForm(prev => ({
        ...prev,
        invoice_number: null,
      }));
    }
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
        const payload = {
          ...form,
          sales_order_pkid: Number(form.sales_order_pkid),
          sub_total: Number(form.sub_total || 0),
          total: Number(form.total || 0),
          discount_amount: Number(form.discount_amount || 0),
          delivery_cost: Number(form.delivery_cost || 0),
        };

        if (modalEdit) {
          await updateSalesInvoice({
            pkid: pkid,
            data: payload,
          });
          setModalEdit(false);
        }
        if (modal) {
          await createSalesInvoice(payload);
          setModal(false);
        }
        setForm(salesInvoiceInitialState);
        setSelectedSalesOrder(undefined);
        setEmptyField([]);

        // Refetch immediately for real-time updates
        refetch();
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
                    {modal ? t('add') : t('edit')} {t('sales_invoice')}
                  </h5>
                  <p className='mt-1 text-xs text-stone-500'>
                    {modal
                      ? 'Create new sales invoice'
                      : 'Update sales invoice details'}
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
                      {/* Sales Order */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='sales_order_pkid'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('form_ar_sales_invoice_purchase_order_code')}{' '}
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
                              if (item) {
                                const currencyCode = item.currency_code;
                                if (currencyCode) {
                                  handleOnChange(currencyCode, 'currency_code');
                                }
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
                          {t('form_ar_sales_invoice_invoice_number')}{' '}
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
                          {t('form_ar_sales_invoice_currency_code')}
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
                    </div>

                    <div className='space-y-4 rounded-xl border border-stone-200 p-4 dark:border-stone-800'>
                      <div className='grid grid-cols-2 gap-4'>
                        {/* Invoice Date */}
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='invoice_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t('form_ar_sales_invoice_invoice_date')}{' '}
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

                        {/* Due Date */}
                        <div className='space-y-1.5'>
                          <Label
                            htmlFor='due_date'
                            className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                          >
                            {t('form_ar_sales_invoice_due_date')}{' '}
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

                      {/* Dispatched Date */}
                      <div className='space-y-1.5'>
                        <Label
                          htmlFor='dispatched_date'
                          className='text-xs font-semibold uppercase tracking-wider text-stone-500'
                        >
                          {t('form_ar_sales_invoice_dispatched_date')}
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

                  {/* Right Column: Financial & Desc */}
                  <div className='flex flex-col gap-5'>
                    <div className='space-y-1'>
                      <h3 className='text-lg font-bold text-stone-900 dark:text-stone-100'>
                        Summary & Notes
                      </h3>
                      <p className='text-sm text-stone-500'>
                        Financial calculations and additional notes.
                      </p>
                    </div>

                    {selectedSalesOrder && (
                      <div className='rounded-xl border border-stone-200 bg-stone-50/50 p-5 dark:border-stone-800 dark:bg-stone-900/50'>
                        <h4 className='mb-4 text-sm font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                          Financial Summary (Sales Order)
                        </h4>
                        <div className='space-y-3'>
                          <div className='flex justify-between text-sm'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_sub_total')} (Subtotal)
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: form.currency_code || 'IDR',
                              }).format(
                                Number(selectedSalesOrder.sub_total || 0),
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between text-sm'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_discount')}
                            </span>
                            <span className='font-bold text-red-500'>
                              -{' '}
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: form.currency_code || 'IDR',
                              }).format(
                                Number(selectedSalesOrder.discount_amount || 0),
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between text-sm'>
                            <span className='text-stone-500'>
                              {t('form_ar_sales_invoice_delivery_cost')}
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: form.currency_code || 'IDR',
                              }).format(
                                Number(selectedSalesOrder.delivery_cost || 0),
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between text-sm'>
                            <span className='text-stone-500'>
                              Warranty Claim
                            </span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: form.currency_code || 'IDR',
                              }).format(
                                Number(selectedSalesOrder.warranty_claim || 0),
                              )}
                            </span>
                          </div>
                          <div className='flex justify-between text-sm'>
                            <span className='text-stone-500'>{t('tax')}</span>
                            <span className='font-bold text-stone-900 dark:text-stone-100'>
                              {new Intl.NumberFormat('id-ID', {
                                style: 'currency',
                                currency: form.currency_code || 'IDR',
                              }).format(Number(selectedSalesOrder.tax || 0))}
                            </span>
                          </div>

                          {/* DP Deduction Section */}
                          {(() => {
                            const dpInvoices =
                              selectedSalesOrder.invoices?.filter(
                                (inv: { paid?: number | string }) =>
                                  Number(inv.paid || 0) > 0,
                              ) || [];
                            const totalPaidDP = dpInvoices.reduce(
                              (sum: number, inv: { paid?: number | string }) =>
                                sum + Number(inv.paid || 0),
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
                                          selectedSalesOrder.total_amount || 0,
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
                                Number(selectedSalesOrder.total_amount || 0),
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
                        Description
                      </Label>
                      <Textarea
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

export default ModalSalesInvoce;
