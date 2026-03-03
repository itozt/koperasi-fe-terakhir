import { Dialog, Transition } from '@headlessui/react';
import {
  Check,
  ChevronsUpDown,
  CreditCard,
  FileText,
  Plus,
  Trash,
  X as IconX,
} from 'lucide-react';
import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useGetAllCashAccount } from '@/hooks/cash_bank/cash_account/useGetAllCashAccount';
import { useCreateCashDisbursement } from '@/hooks/cash_bank/cash_disbursement/useCreateCashDisbursement';
import { useGetAllPaymentMethod } from '@/hooks/cash_bank/cash_disbursement/useGetAllPaymentMethod';
import { useGetCashDisbursementByPkid } from '@/hooks/cash_bank/cash_disbursement/useGetCashDisbursementByPkid';
import { useGetEligiblePurchaseDownPaymentInvoice } from '@/hooks/cash_bank/cash_disbursement/useGetEligiblePurchaseDownPaymentInvoice';
import { useGetEligiblePurchaseInvoice } from '@/hooks/cash_bank/cash_disbursement/useGetEligiblePurchaseInvoice';
import { useUpdateCashDisbursement } from '@/hooks/cash_bank/cash_disbursement/useUpdateCashDisbursement';
import { GLAccountDropdown } from '@/hooks/general_ledger/new/gl_account/types';

import { CashAccountCombobox } from '@/components/apps/cash_bank/cash_management/cash_account/CashAccountCombobox';
import { CoaCombobox } from '@/components/apps/general_ledger/coa/CoaCombobox';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { CurrencyInput } from '@/components/ui/currency-input';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { IRootState } from '@/store';

import { PurchaseDownPaymentInvoiceDetail } from '@/helpers/utils/account_payable/purchase_down_payment_invoice';
import { PurchaseInvoiceDetail } from '@/helpers/utils/account_payable/purchase_invoice';
import { paymentTypes } from '@/helpers/utils/cash_bank/bank_disbursement';
import { CashAccount } from '@/helpers/utils/cash_bank/cash_account';
import {
  cashDisbursementDetailInitialState,
  CashDisbursementDetailProperty,
  cashDisbursementInitialState,
} from '@/helpers/utils/cash_bank/cash_disbursement';
import { SelectOptionProperty } from '@/helpers/utils/component/select';

interface IModalRegisterCashDisbursementProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalCreateCashDisbursement = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterCashDisbursementProps) => {
  const { t } = getTranslation();
  const { data: listCashAccount } = useGetAllCashAccount();
  const { data: listPaymentMethods, refetch: refetchPaymentMethods } =
    useGetAllPaymentMethod();
  const {
    data: eligiblePurchaseInvoices,
    refetch: refetchEligiblePurchaseInvoices,
  } = useGetEligiblePurchaseInvoice();
  const {
    data: eligiblePurchaseDownPaymentInvoices,
    refetch: refetchEligiblePurchaseDownPaymentInvoices,
  } = useGetEligiblePurchaseDownPaymentInvoice();

  const { mutateAsync: createCashDisbursement } = useCreateCashDisbursement();
  const { mutateAsync: updateCashDisbursement } = useUpdateCashDisbursement();
  const [selectedCashAccount, setSelectedCashAccount] =
    useState<CashAccount | null>(null);
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [form, setForm] = useState(cashDisbursementInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [openRefCode, setOpenRefCode] = useState(false);
  const [referenceCodeDropdown, setReferenceCodeDropdown] = useState<
    SelectOptionProperty[]
  >([]);

  const handleClose = useCallback(() => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(cashDisbursementInitialState);
      setSelectedCashAccount(null);
    }
    if (modal) {
      setModal(false);
    }
    setEmptyField([]);
  }, [modal, modalEdit, setModal, setModalEdit]);

  const handleCancel = useCallback(() => {
    if (JSON.stringify(form) === JSON.stringify(cashDisbursementInitialState)) {
      handleClose();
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
          handleClose();
        }
      });
    }
  }, [form, handleClose]);

  const {
    data: cashDisbursementDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetCashDisbursementByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (cashDisbursementDetail && modalEdit) {
      setForm({
        ...cashDisbursementDetail,
        sub_total: Number(cashDisbursementDetail.sub_total || 0),
        total: Number(cashDisbursementDetail.total || 0),
        admin_fee: Number(cashDisbursementDetail.admin_fee || 0),
        delivery_cost: Number(cashDisbursementDetail.delivery_cost || 0),
        disbursement_amount: Number(
          cashDisbursementDetail.disbursement_amount || 0,
        ),
        details: (cashDisbursementDetail.cashDisbursementDetails || []).map(
          (detail: CashDisbursementDetailProperty) => ({
            ...detail,
            total_amount: Number(detail.total_amount || 0),
          }),
        ),
      });
    }
  }, [cashDisbursementDetail, modalEdit]);

  useEffect(() => {
    if (form.cash_account_pkid) {
      const dataArray = Array.isArray(listCashAccount?.data)
        ? listCashAccount.data
        : [];
      setSelectedCashAccount(
        dataArray.find(
          (cashAccount: CashAccount) =>
            cashAccount.pkid === form.cash_account_pkid,
        ) ?? null,
      );
    }
  }, [form.cash_account_pkid, listCashAccount]);

  useEffect(() => {
    if (form.payment_type === 'invoice') {
      setReferenceCodeDropdown(
        eligiblePurchaseInvoices
          ? eligiblePurchaseInvoices.map((item: PurchaseInvoiceDetail) => ({
              value: item.code,
              label: item.code,
            }))
          : [],
      );
    } else if (form.payment_type === 'invoice-dp') {
      setReferenceCodeDropdown(
        eligiblePurchaseDownPaymentInvoices
          ? eligiblePurchaseDownPaymentInvoices.map(
              (item: PurchaseDownPaymentInvoiceDetail) => ({
                value: item.code,
                label: item.code,
              }),
            )
          : [],
      );
    }
  }, [
    form.payment_type,
    eligiblePurchaseInvoices,
    eligiblePurchaseDownPaymentInvoices,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleCancel();
      }
    };

    if (modal || modalEdit) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleCancel, modal, modalEdit]);

  // Refetch reference codes when dropdown opens or payment type changes
  useEffect(() => {
    if (openRefCode) {
      if (form.payment_type === 'invoice') {
        refetchEligiblePurchaseInvoices();
      } else if (form.payment_type === 'invoice-dp') {
        refetchEligiblePurchaseDownPaymentInvoices();
      }
    }
  }, [
    openRefCode,
    form.payment_type,
    refetchEligiblePurchaseInvoices,
    refetchEligiblePurchaseDownPaymentInvoices,
  ]);

  const updateDisbursementAmount = useCallback(() => {
    if (modalEdit) return;
    if (form.payment_type === 'invoice') {
      const selectedInvoice = eligiblePurchaseInvoices?.find(
        (invoice: PurchaseInvoiceDetail) =>
          invoice.code === form.reference_code,
      );
      if (selectedInvoice) {
        const amount = parseFloat(selectedInvoice.total.toString());
        setForm(prev => ({
          ...prev,
          sub_total: amount,
          disbursement_amount: amount,
          total:
            amount +
            Number(prev.admin_fee || 0) +
            Number(prev.delivery_cost || 0),
        }));
      }
    } else if (form.payment_type === 'invoice-dp') {
      const selectedInvoiceDP = eligiblePurchaseDownPaymentInvoices?.find(
        (invoice: PurchaseDownPaymentInvoiceDetail) =>
          invoice.code === form.reference_code,
      );
      if (selectedInvoiceDP) {
        const amount = parseFloat(selectedInvoiceDP.paid.toString());
        setForm(prev => ({
          ...prev,
          sub_total: amount,
          disbursement_amount: amount,
          total:
            amount +
            Number(prev.admin_fee || 0) +
            Number(prev.delivery_cost || 0),
        }));
      }
    } else if (form.payment_type === 'other') {
      const detailsSum = (form.details || []).reduce(
        (sum, detail) => sum + Number(detail.total_amount || 0),
        0,
      );
      setForm(prev => ({
        ...prev,
        sub_total: detailsSum,
        disbursement_amount: detailsSum,
        total:
          detailsSum +
          Number(prev.admin_fee || 0) +
          Number(prev.delivery_cost || 0),
      }));
    }
  }, [
    modalEdit,
    form.payment_type,
    form.reference_code,
    form.details,
    eligiblePurchaseInvoices,
    eligiblePurchaseDownPaymentInvoices,
  ]);

  useEffect(() => {
    updateDisbursementAmount();
  }, [updateDisbursementAmount, form.admin_fee, form.delivery_cost]);

  const handleAddDetail = () => {
    setForm(prev => ({
      ...prev,
      details: [...prev.details, { ...cashDisbursementDetailInitialState }],
    }));
  };

  const handleRemoveDetail = (index: number) => {
    setForm(prev => {
      const newDetails = [...prev.details];
      newDetails.splice(index, 1);
      return { ...prev, details: newDetails };
    });
  };

  const handleDetailChange = (
    index: number,
    field: string,
    value: string | number,
    item?: GLAccountDropdown,
  ) => {
    setForm(prev => {
      const newDetails = [...prev.details];
      const detail = { ...newDetails[index] };

      if (field === 'account') {
        detail.account = item ? item.account_no : '';
        detail.account_name = item ? item.name : '';
        detail.account_value = value as number;
      } else if (field === 'total_amount') {
        detail.total_amount = Number(value);
      } else if (field === 'description') {
        detail.description = value as string;
      }

      newDetails[index] = detail;
      return { ...prev, details: newDetails };
    });
  };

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
      'tenant_id',
      'code',
      'payment_reference',
      'total',
      'sub_total',
      'disbursement_amount',
      'additional_notes',
      'admin_fee',
      'delivery_cost',
      'details',
      'reference_code',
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

    if (form.payment_type !== 'other' && !form.reference_code) {
      requiredField.push('reference_code');
    }

    if (form.payment_type === 'other') {
      const hasInvalidDetail = form.details.some(
        detail => !detail.account || detail.total_amount <= 0,
      );
      if (hasInvalidDetail || form.details.length === 0) {
        requiredField.push('details');
      }
    }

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
    if (name === 'payment_type') {
      setForm(prev => ({
        ...cashDisbursementInitialState,
        cash_account_pkid: prev.cash_account_pkid,
        disbursement_date: prev.disbursement_date,
        payment_method: prev.payment_method,
        payment_type: value as string,
        admin_fee: 0,
        delivery_cost: 0,
        details: value === 'other' ? [cashDisbursementDetailInitialState] : [],
      }));
      setEmptyField([]);
      return;
    }

    if (name === 'disbursement_amount' && typeof value === 'string') {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      setForm(prev => ({
        ...prev,
        [name]: parsedValue,
      }));
    } else if (name === 'admin_fee' && typeof value === 'string') {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      setForm(prev => ({
        ...prev,
        [name]: parsedValue,
      }));
    } else if (name === 'delivery_cost' && typeof value === 'string') {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      setForm(prev => ({
        ...prev,
        [name]: parsedValue,
      }));
    } else if (name.includes('date') && value instanceof Date) {
      const newDate = new Date(value);
      newDate.setHours(12, 0, 0, 0);
      setForm({ ...form, [name]: newDate });
    } else if (name === 'payment_method') {
      const adminFee = listPaymentMethods?.find(
        (item: { method: string }) => item.method === value,
      )?.adminFee;
      const parsedValue = value as string;
      setForm({ ...form, [name]: parsedValue, admin_fee: adminFee });
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      Swal.fire({
        title: 'Validation Error',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'Do you want to save this transaction?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          const submissionPayload = {
            ...form,
            cashDisbursementDetails: form.details,
            disbursement_date: form.disbursement_date
              ? new Date(form.disbursement_date).toISOString()
              : new Date().toISOString(),
            reference_code:
              form.payment_type === 'other' ? null : form.reference_code,
          };

          if (modalEdit) {
            await updateCashDisbursement({
              pkid,
              data: submissionPayload,
            });
            setModalEdit(false);
          } else {
            await createCashDisbursement(submissionPayload);
            setModal(false);
          }
          setForm(cashDisbursementInitialState);
          setEmptyField([]);
          Swal.fire('Saved!', 'Transaction has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => {}}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div
            className='fixed inset-0 z-[998] bg-black/50 backdrop-blur-sm'
            onClick={handleCancel}
          />
        </Transition.Child>

        <div className='fixed inset-0 z-[999] overflow-y-auto'>
          <div className='flex min-h-full items-center justify-center p-4 text-center'>
            <Transition.Child
              as={Fragment}
              enter='ease-out duration-300'
              enterFrom='opacity-0 scale-95'
              enterTo='opacity-100 scale-100'
              leave='ease-in duration-200'
              leaveFrom='opacity-100 scale-100'
              leaveTo='opacity-0 scale-95'
            >
              <Dialog.Panel
                className='w-full max-w-5xl transform overflow-hidden rounded-2xl bg-white p-6 text-left align-middle shadow-xl transition-all dark:bg-[#121c2c] dark:text-white'
                onClick={e => e.stopPropagation()}
              >
                {/* Header */}
                <div className='flex items-center justify-between border-b pb-4 dark:border-gray-700'>
                  <h3 className='text-xl font-bold leading-6 text-gray-900 dark:text-gray-100'>
                    {modal
                      ? t('create_cash_disbursement')
                      : t('edit_cash_disbursement')}
                  </h3>
                  <button
                    onClick={handleCancel}
                    className='rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800'
                  >
                    <IconX className='h-5 w-5' />
                  </button>
                </div>

                <div className='mt-4 flex flex-col gap-6'>
                  {/* Account Information Section */}
                  <div className='grid grid-cols-1 gap-6 lg:grid-cols-2'>
                    <div className='space-y-4'>
                      <div>
                        <Label
                          htmlFor='cash_account_code'
                          className='text-gray-900 dark:text-gray-100'
                        >
                          {t('cash_account')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <CashAccountCombobox
                          value={form.cash_account_pkid || null}
                          onChange={val =>
                            handleOnChange(val as number, 'cash_account_pkid')
                          }
                          disabled={modalEdit}
                          error={emptyField.includes('cash_account_pkid')}
                          modal={false}
                        />
                      </div>

                      {selectedCashAccount && (
                        <Card className='bg-gray-50 dark:bg-gray-800'>
                          <CardContent className='grid grid-cols-2 gap-4 p-4 text-sm'>
                            <div>
                              <span className='mb-1 block text-xs text-gray-500'>
                                {t('account_name')}
                              </span>
                              <div className='flex items-center gap-2 font-medium'>
                                <CreditCard className='h-4 w-4 text-primary' />
                                {selectedCashAccount.account_name}
                              </div>
                            </div>
                            <div>
                              <span className='mb-1 block text-xs text-gray-500'>
                                {t('cash_name')}
                              </span>
                              <div className='font-medium'>
                                {selectedCashAccount.cash_name}
                              </div>
                            </div>
                            <div>
                              <span className='mb-1 block text-xs text-gray-500'>
                                {t('account_type')}
                              </span>
                              <div className='inline-flex rounded bg-blue-100 px-2 py-0.5 text-xs font-semibold text-blue-800 dark:bg-blue-900 dark:text-blue-100'>
                                {selectedCashAccount.account_type}
                              </div>
                            </div>
                            <div>
                              <span className='mb-1 block text-xs text-gray-500'>
                                {t('current_balance')}
                              </span>
                              <div className='font-bold text-green-600 dark:text-green-400'>
                                {new Intl.NumberFormat('id-ID', {
                                  style: 'currency',
                                  currency: 'IDR', // Cash usually IDR, or check if currency code exists
                                }).format(selectedCashAccount.balance || 0)}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      )}

                      <div>
                        <Label
                          htmlFor='payment_type'
                          className='text-gray-900 dark:text-gray-100'
                        >
                          {t('payment_type')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <Select
                          onValueChange={val =>
                            handleOnChange(val, 'payment_type')
                          }
                          value={form.payment_type || undefined}
                          disabled={modalEdit}
                          modal={false}
                        >
                          <SelectTrigger
                            className={cn(
                              'text-gray-900 dark:text-gray-100',
                              emptyField.includes('payment_type') &&
                                'border-red-500 ring-red-500',
                            )}
                          >
                            <SelectValue
                              className='text-gray-900 dark:text-gray-100'
                              placeholder='Select Payment Type'
                            />
                          </SelectTrigger>
                          <SelectContent>
                            {paymentTypes.map(item => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    <div className='space-y-4 rounded-xl border border-dashed border-gray-200 p-4 dark:border-gray-700'>
                      <div className='grid grid-cols-2 gap-4'>
                        <div>
                          <Label
                            htmlFor='disbursement_date'
                            className='text-gray-900 dark:text-gray-100'
                          >
                            {t('date')} <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={
                              form.disbursement_date
                                ? new Date(form.disbursement_date)
                                : undefined
                            }
                            onChange={date =>
                              handleOnChange(date, 'disbursement_date')
                            }
                            disabled={modalEdit}
                            placeholder='Select Date'
                            error={
                              emptyField.includes('disbursement_date')
                                ? 'Required'
                                : undefined
                            }
                          />
                        </div>
                        <div>
                          <Label
                            htmlFor='payment_method'
                            className='text-gray-900 dark:text-gray-100'
                          >
                            {t('payment_method')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <Select
                            onValueChange={val =>
                              handleOnChange(val, 'payment_method')
                            }
                            onOpenChange={open => {
                              if (open) refetchPaymentMethods();
                            }}
                            value={form.payment_method || undefined}
                            disabled={modalEdit}
                            modal={false}
                          >
                            <SelectTrigger
                              className={cn(
                                'text-gray-900 dark:text-gray-100',
                                emptyField.includes('payment_method') &&
                                  'border-red-500 ring-red-500',
                              )}
                            >
                              <SelectValue
                                className='text-gray-900 dark:text-gray-100'
                                placeholder='Select Method'
                              />
                            </SelectTrigger>
                            <SelectContent>
                              {listPaymentMethods?.map(
                                (item: { method: string; label: string }) => (
                                  <SelectItem
                                    key={item.method}
                                    value={item.method}
                                  >
                                    {item.label}
                                  </SelectItem>
                                ),
                              )}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      {form.payment_type !== 'other' && (
                        <div>
                          <Label
                            htmlFor='reference_code'
                            className='text-gray-900 dark:text-gray-100'
                          >
                            {t('reference_code')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          {form.payment_type === 'invoice' ||
                          form.payment_type === 'invoice-dp' ? (
                            <Popover
                              open={openRefCode}
                              onOpenChange={setOpenRefCode}
                              modal={false}
                            >
                              <PopoverTrigger asChild>
                                <Button
                                  variant='outline'
                                  role='combobox'
                                  aria-expanded={openRefCode}
                                  className={cn(
                                    'w-full justify-between font-normal text-gray-900 dark:text-gray-100',
                                    !form.reference_code &&
                                      'text-muted-foreground',
                                    emptyField.includes('reference_code') &&
                                      'border-red-500',
                                  )}
                                  disabled={modalEdit}
                                >
                                  <span className='truncate text-gray-900 dark:text-gray-100'>
                                    {form.reference_code
                                      ? referenceCodeDropdown.find(
                                          item =>
                                            item.value === form.reference_code,
                                        )?.label
                                      : t('select_reference')}
                                  </span>
                                  <ChevronsUpDown className='ml-2 h-4 w-4 opacity-50' />
                                </Button>
                              </PopoverTrigger>
                              <PopoverContent
                                className='w-[400px] p-0'
                                align='start'
                              >
                                <Command>
                                  <CommandInput placeholder='Search reference...' />
                                  <CommandList>
                                    <CommandEmpty>
                                      No results found.
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {referenceCodeDropdown.map(item => (
                                        <CommandItem
                                          key={item.value}
                                          value={String(item.value)}
                                          onSelect={() => {
                                            handleOnChange(
                                              item.value,
                                              'reference_code',
                                            );
                                            setOpenRefCode(false);
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              'mr-2 h-4 w-4',
                                              form.reference_code === item.value
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                            )}
                                          />
                                          {item.label}
                                        </CommandItem>
                                      ))}
                                    </CommandGroup>
                                  </CommandList>
                                </Command>
                              </PopoverContent>
                            </Popover>
                          ) : (
                            <input
                              id='reference_code'
                              type='text'
                              className={cn(
                                'form-input text-gray-900 dark:text-gray-100',
                                emptyField.includes('reference_code') &&
                                  'border-red-500',
                              )}
                              onChange={e =>
                                handleOnChange(e.target.value, 'reference_code')
                              }
                              readOnly={modalEdit}
                              value={form.reference_code?.toString() || ''}
                              placeholder='Insert Reference Code'
                            />
                          )}
                        </div>
                      )}

                      <div className='grid grid-cols-2 gap-4 rounded-lg bg-gray-50 p-3 dark:bg-gray-800/50'>
                        {form.payment_type === 'other' && (
                          <div>
                            <Label className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                              {t('sub_total')}
                            </Label>
                            <CurrencyInput
                              value={form.sub_total || 0}
                              placeholder='0'
                              disabled={true}
                              onChange={val => handleOnChange(val, 'sub_total')}
                              className='h-8 bg-transparent text-lg font-bold shadow-none border-b border-0 rounded-none text-gray-900 dark:text-gray-100'
                            />
                          </div>
                        )}
                        <div>
                          <Label className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                            {t('admin_fee')}
                          </Label>
                          <CurrencyInput
                            value={form.admin_fee || 0}
                            placeholder='0'
                            disabled={
                              modalEdit ||
                              form.payment_type !== 'other' ||
                              form.payment_method === 'cash'
                            }
                            onChange={val => handleOnChange(val, 'admin_fee')}
                            className='h-8 bg-transparent text-lg font-bold shadow-none border-b border-0 rounded-none text-gray-900 dark:text-gray-100'
                          />
                        </div>
                        {form.payment_type === 'other' && (
                          <div>
                            <Label className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                              {t('delivery_cost')}
                            </Label>
                            <CurrencyInput
                              value={form.delivery_cost || 0}
                              placeholder='0'
                              disabled={
                                modalEdit || form.payment_type !== 'other'
                              }
                              onChange={val =>
                                handleOnChange(val, 'delivery_cost')
                              }
                              className='h-8 bg-transparent text-lg font-bold shadow-none border-b border-0 rounded-none text-gray-900 dark:text-gray-100'
                            />
                          </div>
                        )}
                        <div>
                          <Label className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                            {t('payment_reference')}
                          </Label>
                          <input
                            type='text'
                            className='form-input h-8 border-0 border-b border-gray-200 bg-transparent px-0 text-sm shadow-none focus:ring-0 dark:border-gray-700 text-gray-900 dark:text-gray-100'
                            placeholder='Ref #'
                            disabled={
                              modalEdit || form.payment_type !== 'other'
                            }
                            value={form.payment_reference || ''}
                            onChange={e =>
                              handleOnChange(
                                e.target.value,
                                'payment_reference',
                              )
                            }
                          />
                        </div>
                        <div>
                          <Label className='text-xs font-semibold text-gray-900 dark:text-gray-100'>
                            {t('total')}
                          </Label>
                          <CurrencyInput
                            value={form.total || 0}
                            placeholder='0'
                            disabled={true}
                            onChange={val => handleOnChange(val, 'total')}
                            className='h-8 bg-transparent text-lg font-bold shadow-none border-b border-0 rounded-none text-gray-900 dark:text-gray-100'
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Notes / Description */}
                  <div>
                    <Label
                      htmlFor='additional_notes'
                      className='text-gray-900 dark:text-gray-100'
                    >
                      {t('notes')}
                    </Label>
                    <textarea
                      id='additional_notes'
                      className='form-textarea mt-1 block w-full resize-none rounded-lg text-gray-900 dark:text-gray-100'
                      rows={2}
                      maxLength={255}
                      placeholder='Add any additional notes here...'
                      onChange={e =>
                        handleOnChange(e.target.value, 'additional_notes')
                      }
                      value={form.additional_notes || ''}
                    />
                  </div>

                  {/* Transaction Details (Only for 'Other') */}
                  {form.payment_type === 'other' && (
                    <div className='mt-2'>
                      <div className='mb-3 flex items-center justify-between'>
                        <div className='flex items-center gap-2'>
                          <div className='flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary'>
                            <FileText className='h-4 w-4' />
                          </div>
                          <h4 className='font-bold text-gray-900 dark:text-gray-100'>
                            {t('transaction_items')}
                          </h4>
                        </div>
                        {!modalEdit && (
                          <Button
                            type='button'
                            onClick={handleAddDetail}
                            size='sm'
                            className='gap-2'
                            variant='secondary'
                          >
                            <Plus className='h-4 w-4' /> {t('add_item')}
                          </Button>
                        )}
                      </div>

                      <div className='overflow-hidden rounded-xl border border-gray-200 dark:border-gray-700'>
                        <table className='w-full'>
                          <thead className='bg-gray-50 text-xs font-semibold uppercase text-gray-500 dark:bg-gray-800 dark:text-gray-400'>
                            <tr>
                              <th className='px-4 py-3 text-left w-1/3'>
                                {t('account')}
                              </th>
                              <th className='px-4 py-3 text-left'>
                                {t('description')}
                              </th>
                              <th className='px-4 py-3 text-right w-40'>
                                {t('amount')}
                              </th>
                              <th className='px-4 py-3 text-center w-16'></th>
                            </tr>
                          </thead>
                          <tbody className='divide-y divide-gray-200 dark:divide-gray-700'>
                            {form.details?.map((detail, index) => (
                              <tr
                                key={index}
                                className='group bg-white hover:bg-gray-50 dark:bg-gray-900 dark:hover:bg-gray-800/50'
                              >
                                <td className='p-2 align-top'>
                                  <CoaCombobox
                                    value={detail.account_value || null}
                                    onChange={(val, item) =>
                                      handleDetailChange(
                                        index,
                                        'account',
                                        val || 0,
                                        item,
                                      )
                                    }
                                    disabled={modalEdit}
                                    placeholder={t('select_account')}
                                    excludeHeaders={true}
                                    accountTypeId={[
                                      'EXPENSE',
                                      'OTHER_EXPENSE',
                                      'COGS',
                                      'FIXED_ASSET',
                                      'OTHER_ASSET',
                                      'OTHER_CURRENT_ASSET',
                                      'INVENTORY',
                                      'ACCOUNTS_PAYABLE',
                                      'OTHER_CURRENT_LIABILITY',
                                      'LONG_TERM_LIABILITY',
                                    ]}
                                    modal={false}
                                    className='border-0 shadow-none'
                                  />
                                </td>
                                <td className='p-2 align-top'>
                                  <input
                                    type='text'
                                    className='form-input h-10 border-0 bg-transparent shadow-none focus:ring-0 text-gray-900 dark:text-gray-100'
                                    placeholder={t('add_description')}
                                    value={detail.description || ''}
                                    onChange={e =>
                                      handleDetailChange(
                                        index,
                                        'description',
                                        e.target.value,
                                      )
                                    }
                                  />
                                </td>
                                <td className='p-2 align-top'>
                                  <CurrencyInput
                                    value={detail.total_amount || 0}
                                    placeholder='0'
                                    onChange={val =>
                                      handleDetailChange(
                                        index,
                                        'total_amount',
                                        val,
                                      )
                                    }
                                    disabled={modalEdit}
                                    className='h-10 border-0 bg-transparent text-right shadow-none focus:ring-0'
                                  />
                                </td>
                                <td className='p-2 align-top text-center'>
                                  {!modalEdit && (
                                    <button
                                      type='button'
                                      onClick={() => handleRemoveDetail(index)}
                                      className='inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-opacity hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
                                    >
                                      <Trash className='h-4 w-4' />
                                    </button>
                                  )}
                                </td>
                              </tr>
                            ))}
                            {form.details.length === 0 && (
                              <tr>
                                <td
                                  colSpan={4}
                                  className='py-8 text-center text-sm text-gray-500'
                                >
                                  {t('no_items_yet')}
                                </td>
                              </tr>
                            )}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </div>

                <div className='mt-8 flex items-center justify-end gap-3 border-t pt-4 dark:border-gray-700'>
                  <Button variant='outline' onClick={handleCancel}>
                    {t('cancel')}
                  </Button>
                  <Button onClick={handleSubmit}>
                    {t('save_transaction')}
                  </Button>
                </div>
              </Dialog.Panel>
            </Transition.Child>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalCreateCashDisbursement;
