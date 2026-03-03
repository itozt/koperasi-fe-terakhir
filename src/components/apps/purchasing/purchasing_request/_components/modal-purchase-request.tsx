'use client';

import { Calendar, Package, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreatePurchaseRequest } from '@/hooks/purchasing/purchase_request/useCreatePurchaseRequest';
import { useGetPurchaseRequestByPkid } from '@/hooks/purchasing/purchase_request/useGetPurchaseRequestByPkid';
import { useUpdatePurchaseRequest } from '@/hooks/purchasing/purchase_request/useUpdatePurchaseRequest';

import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import PurchaseRequestDetailDataComponent from '@/components/apps/purchasing/purchasing_request/_components/item-purchase-request';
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
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import {
  approvalStatus,
  priority,
  purchaseRequestDetailInitialState,
  PurchaseRequestDetailProperty,
  purchaseRequestInitialState,
} from '@/helpers/utils/purchasing/purchase_request';

interface IModalPurchaseRequestProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalPurchaseRequest = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalPurchaseRequestProps) => {
  const { t } = getTranslation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const isOpen = modal || modalEdit;
  const isEditMode = modalEdit;

  const [form, setForm] = useState(purchaseRequestInitialState);
  const [purchaseRequestDetail, setPurchaseRequestDetail] = useState<
    PurchaseRequestDetailProperty[]
  >(purchaseRequestDetailInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const { mutateAsync: createPurchaseRequest } = useCreatePurchaseRequest();
  const { mutateAsync: updatePurchaseRequest } = useUpdatePurchaseRequest();
  const {
    data: purchaseRequestDataDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetPurchaseRequestByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && isEditMode && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, isEditMode, isLoading, refetchDetail]);

  useEffect(() => {
    if (purchaseRequestDataDetail && isEditMode) {
      // Map currency_code to pkid if missing (assuming backend doesn't send it)
      const mappedPkid =
        purchaseRequestDataDetail.currency_code === 'IDR'
          ? 50
          : purchaseRequestDataDetail.currency_pkid;

      setForm({
        ...purchaseRequestDataDetail,
        currency_pkid: mappedPkid,
      });

      const purchaseRequestDetails =
        purchaseRequestDataDetail.purchaseRequestDetails.map(
          (item: PurchaseRequestDetailProperty) => ({
            ...item,
            item_pkid: item.item_pkid ?? null,
            quantity: item.quantity ?? null,
            description: item.description ?? null,
            currency_code: item.currency_code ?? null,
            currency_pkid: item.currency_code === 'IDR' ? 50 : undefined,
            unit: item.item?.unit?.symbol ?? null,
          }),
        );
      setPurchaseRequestDetail(purchaseRequestDetails);
    }
  }, [purchaseRequestDataDetail, isEditMode]);

  useEffect(() => {
    if (isOpen && !isEditMode) {
      setForm({
        ...purchaseRequestInitialState,
        requested_date: new Date(),
      });
      setPurchaseRequestDetail(purchaseRequestDetailInitialState);
    }
  }, [isOpen, isEditMode]);

  const handleAddPurchaseRequestDetail = () => {
    const tempPurchaseRequestDetail = [...purchaseRequestDetail];
    const objectData = {
      item_pkid: null,
      quantity: null,
      description: null,
      unit: null,
      currency_code: form.currency_code,
    };

    tempPurchaseRequestDetail.push(objectData);
    setPurchaseRequestDetail(tempPurchaseRequestDetail);
  };

  const handleDeletePurchaseRequestDetail = (index: number) => {
    const tempPurchaseRequestDetail = [...purchaseRequestDetail];
    tempPurchaseRequestDetail.splice(index, 1);
    setPurchaseRequestDetail(tempPurchaseRequestDetail);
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
      'pkid',
      'code',
      'approval_status',
      'approval_date',
      'required_date',
      'attachment',
      'tenant_id',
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
    key: string,
  ) => {
    if (key.includes('date') && value instanceof Date) {
      const date = new Date(value.toString());
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');

      value = `${year}-${month}-${day}`;
    }

    if (key === 'currency_pkid') {
      const code = value === 50 ? 'IDR' : form.currency_code;
      setForm(prev => ({
        ...prev,
        currency_pkid: value as number,
        currency_code: code,
      }));

      setPurchaseRequestDetail(
        purchaseRequestDetail.map(item => ({
          ...item,
          currency_code: code,
          currency_pkid: value as number,
        })),
      );
      return;
    }

    if (key === 'currency_code') {
      setPurchaseRequestDetail(
        purchaseRequestDetail.map(item => ({
          ...item,
          currency_code: value as string,
        })),
      );
    }
    setForm({ ...form, [key]: value });
  };

  const handleOnChangePurchaseRequestDetail = (
    value: string | number | boolean | Date | null | (string | number | null)[],
    key: string,
    index: number,
  ) => {
    setPurchaseRequestDetail(
      purchaseRequestDetail.map((item, i) => {
        if (i === index) {
          if (key === 'item_pkid' && Array.isArray(value) && value.length > 0) {
            const [item_pkid, unit] = value;

            return {
              ...item,
              item_pkid: typeof item_pkid === 'number' ? item_pkid : null,
              unit: typeof unit === 'string' ? unit : null,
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
    if (isEditMode) setModalEdit(false);
    else setModal(false);
    setForm(purchaseRequestInitialState);
    setPurchaseRequestDetail(purchaseRequestDetailInitialState);
    setEmptyField([]);
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      toast.error('Please fill all mandatory fields.');
      return;
    }
    setShowConfirmDialog(true);
  };

  const handleCreate = async () => {
    const {
      total_amount: _total_amount,
      approval_date: _approval_date,
      approval_status: _approval_status,
      required_date: _required_date,
      code: _code,
      attachment: _attachment,
      pkid: _pkid,
      ...restForm
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } = form as any;

    const inputForm = {
      ...restForm,
      purchaseRequestDetails: purchaseRequestDetail.map(item => ({
        ...item,
        currency_code: form.currency_code,
        item_pkid: Number(item.item_pkid),
        quantity: Number(item.quantity),
      })),
    };

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await createPurchaseRequest(inputForm as any);
    toast.success('Purchase request created successfully.');
  };

  const handleUpdate = async () => {
    const tempForm = {
      ...form,
      purchaseRequestDetails: purchaseRequestDetail.map(item => ({
        ...item,
        currency_code: form.currency_code,
      })),
    };

    await updatePurchaseRequest({
      pkid: pkid,
      data: tempForm,
    });
    toast.success('Purchase request updated successfully.');
  };

  const confirmSubmit = async () => {
    setShowConfirmDialog(false);
    try {
      if (isEditMode) {
        await handleUpdate();
      } else {
        await handleCreate();
      }
      handleClose();
      refetch();
    } catch {
      toast.error('Something went wrong.');
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden border-none p-0 outline-none sm:max-w-6xl'>
        <DialogHeader className='flex-none px-6 py-4 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {isEditMode ? t('edit') : t('new')} {t('purchase_request')}
          </DialogTitle>
        </DialogHeader>

        <div className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'>
          {/* 1. Basic Information */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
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
                  <Label className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'>
                    {t('form_pr_purchase_request_code')}
                  </Label>
                  <Input
                    value={form.code || ''}
                    readOnly
                    className='bg-stone-50 font-bold text-stone-900 dark:text-stone-100'
                  />
                </div>
              )}

              {/* Department */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='department'
                  className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                >
                  {t('form_pr_purchase_request_department')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='department'
                  value={form.department || ''}
                  placeholder='Department Name'
                  onChange={e =>
                    handleOnChange(String(e.target.value), 'department')
                  }
                  className={cn(
                    'font-bold text-stone-900 dark:text-stone-100',
                    emptyField.includes('department') &&
                      'border-red-500 focus-visible:ring-red-500',
                  )}
                />
              </div>

              {/* Currency */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='currency_code'
                  className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                >
                  {t('form_pr_purchase_request_currency')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <CurrencyCombobox
                  value={form.currency_pkid ?? null}
                  valueType='id'
                  placeholder='Select Currency'
                  onChange={value => handleOnChange(value, 'currency_pkid')}
                  modal={true}
                  disabled={isEditMode}
                  className='!mt-0'
                />
              </div>

              {/* Priority */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='priority'
                  className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                >
                  {t('form_pr_purchase_request_priority_level')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Select
                  value={form.priority || undefined}
                  onValueChange={value => handleOnChange(value, 'priority')}
                >
                  <SelectTrigger
                    className={cn(
                      'w-full font-bold text-stone-900 dark:text-stone-100',
                      emptyField.includes('priority') && 'border-red-500',
                    )}
                  >
                    <SelectValue placeholder='Select Priority' />
                  </SelectTrigger>
                  <SelectContent>
                    {priority.map((item: { label: string; value: string }) => (
                      <SelectItem key={item.value} value={item.value}>
                        {item.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Approval Status (Edit Only) */}
              {isEditMode && (
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='approval_status'
                    className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                  >
                    {t('form_pr_purchase_request_approval_status')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Select
                    value={form.approval_status || undefined}
                    onValueChange={value =>
                      handleOnChange(value, 'approval_status')
                    }
                  >
                    <SelectTrigger className='w-full font-bold text-stone-900 dark:text-stone-100'>
                      <SelectValue placeholder='Select Status' />
                    </SelectTrigger>
                    <SelectContent>
                      {approvalStatus.map(
                        (item: { label: string; value: string }) => (
                          <SelectItem key={item.value} value={item.value}>
                            {item.label}
                          </SelectItem>
                        ),
                      )}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          </div>

          {/* 2. Dates & Description */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Calendar className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('details')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Requested Date */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='requested_date'
                  className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                >
                  {t('form_pr_purchase_request_requested_date')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <DatePickerInput
                  value={
                    form.requested_date ? new Date(form.requested_date) : null
                  }
                  onChange={date => handleOnChange(date, 'requested_date')}
                  placeholder='Select Date'
                  className={cn(
                    'h-11 rounded-lg border-stone-300 font-bold text-stone-900 dark:text-stone-100 focus-visible:ring-orange-500',
                    emptyField.includes('requested_date') && 'border-red-500',
                  )}
                />
              </div>

              {/* Description */}
              <div className='space-y-1.5 md:col-span-2'>
                <Label
                  htmlFor='description'
                  className='text-xs font-bold uppercase tracking-wider text-stone-900 dark:text-stone-100'
                >
                  {t('form_pr_purchase_request_description')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Textarea
                  id='description'
                  rows={3}
                  placeholder='Enter Description'
                  onChange={e =>
                    handleOnChange(String(e.target.value), 'description')
                  }
                  value={form.description || ''}
                  className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-stone-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                />
              </div>
            </div>
          </div>

          {/* 3. Items */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Package className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('items')}
              </h3>
            </div>

            <div className='space-y-4'>
              {purchaseRequestDetail.map((item, index) => (
                <PurchaseRequestDetailDataComponent
                  key={index}
                  description={item.description}
                  quantity={item.quantity}
                  item_pkid={item.item_pkid}
                  handleDelete={() => handleDeletePurchaseRequestDetail(index)}
                  handleOnChange={(value, key) =>
                    handleOnChangePurchaseRequestDetail(value, key, index)
                  }
                  index={index}
                  length={purchaseRequestDetail.length}
                  unit={item.unit ?? ''}
                />
              ))}

              <Button
                type='button'
                variant='outline'
                onClick={handleAddPurchaseRequestDetail}
                className='w-full border-dashed border-stone-300 py-6 text-stone-500 hover:border-orange-500 hover:text-orange-500'
              >
                + Add Item
              </Button>
            </div>
          </div>
        </div>

        <DialogFooter className='bg-stone-50 px-6 py-4 dark:bg-stone-900'>
          <Button variant='outline' onClick={handleClose}>
            {t('cancel')}
          </Button>
          <Button onClick={handleSubmit}>{t('save')}</Button>
        </DialogFooter>
      </DialogContent>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will{' '}
              {isEditMode ? 'update' : 'create'} the purchase request.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmSubmit}>
              Confirm
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Dialog>
  );
};

export default ModalPurchaseRequest;
