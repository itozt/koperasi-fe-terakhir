import { format } from 'date-fns/format';
import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateAssetDisposal } from '@/hooks/fixed_asset/asset_disposal/useCreateAssetDisposal';
import { useGetAssetDisposalByPkid } from '@/hooks/fixed_asset/asset_disposal/useGetAssetDisposalByPkid';
import { useUpdateAssetDisposal } from '@/hooks/fixed_asset/asset_disposal/useUpdateAssetDisposal';

import { AssetCombobox } from '@/components/apps/asset/asset_registration/AssetCombobox';
import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { Button } from '@/components/ui/button';
import { CurrencyInput } from '@/components/ui/currency-input';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: string | number | null;
  onSuccess?: () => void;
}

interface FormData {
  title: string;
  asset_id: string;
  disposal_date: string;
  disposal_reason: string;
  disposal_method: string;
  selling_price: number | string;
  account_receive_id?: string;
  description?: string;
  status?: string;
}

const INITIAL_STATE: FormData = {
  title: '',
  asset_id: '',
  disposal_date: '',
  disposal_reason: '',
  disposal_method: '',
  selling_price: '',
  account_receive_id: '',
  description: '',
  status: '',
};

export const FormModal = React.memo(
  ({ open, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();

    const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: disposalData, isLoading: isDataLoading } =
      useGetAssetDisposalByPkid(editId || '', open && !!editId);

    // Get the selected asset data when in edit mode
    const selectedAsset = useMemo(() => {
      return disposalData?.asset || null;
    }, [disposalData]);

    // Check if the disposal is already approved
    const isApproved = useMemo(() => {
      return formData.status === 'approved';
    }, [formData.status]);

    const { mutate: createDisposal, isPending: isCreatePending } =
      useCreateAssetDisposal();
    const { mutate: updateDisposal, isPending: isUpdatePending } =
      useUpdateAssetDisposal();

    const isPending = isCreatePending || isUpdatePending || isDataLoading;

    useEffect(() => {
      if (open) {
        if (editId && disposalData) {
          setFormData({
            title: disposalData.title || '',
            asset_id: String(disposalData.asset_id || ''),
            disposal_date: disposalData.disposal_date
              ? new Date(disposalData.disposal_date).toISOString().split('T')[0]
              : '',
            disposal_reason: disposalData.disposal_reason || '',
            disposal_method: disposalData.disposal_method || '',
            selling_price: disposalData.selling_price || 0,
            account_receive_id: String(disposalData.account_receive_id || ''),
            description: disposalData.description || '',
            status: disposalData.status || 'draft',
          });
        } else if (!editId) {
          setFormData(INITIAL_STATE);
        }
      }
    }, [open, editId, disposalData]);

    const handleInputChange = useCallback(
      (field: keyof FormData, value: unknown) => {
        setFormData(prev => ({
          ...prev,
          [field]: value,
        }));
        if (errors[field]) {
          setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[field];
            return newErrors;
          });
        }
      },
      [errors],
    );

    const validateForm = useCallback((): boolean => {
      const newErrors: Record<string, string> = {};

      if (!formData.title?.trim()) newErrors.title = t('validation.required');
      if (!formData.asset_id) newErrors.asset_id = t('validation.required');
      if (!formData.disposal_date)
        newErrors.disposal_date = t('validation.required');
      if (!formData.disposal_reason)
        newErrors.disposal_reason = t('validation.required');
      if (!formData.disposal_method)
        newErrors.disposal_method = t('validation.required');

      // If disposal is approved, cannot change critical fields
      if (isApproved && editId && disposalData) {
        if (formData.title !== (disposalData.title || ''))
          newErrors.title =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (String(formData.asset_id) !== String(disposalData.asset_id || ''))
          newErrors.asset_id =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (
          formData.disposal_date !==
          (disposalData.disposal_date
            ? new Date(disposalData.disposal_date).toISOString().split('T')[0]
            : '')
        )
          newErrors.disposal_date =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (formData.disposal_reason !== (disposalData.disposal_reason || ''))
          newErrors.disposal_reason =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (formData.disposal_method !== (disposalData.disposal_method || ''))
          newErrors.disposal_method =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (
          Number(formData.selling_price || 0) !==
          (disposalData.selling_price || 0)
        )
          newErrors.selling_price =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
        if (
          String(formData.account_receive_id || '') !==
          String(disposalData.account_receive_id || '')
        )
          newErrors.account_receive_id =
            t('validation.cannot_change_approved') ||
            'Cannot change approved disposal';
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, disposalData, editId, isApproved, t]);

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) return;

      const payload = {
        title: formData.title,
        asset_id: Number(formData.asset_id),
        disposal_date: formData.disposal_date,
        disposal_reason: formData.disposal_reason,
        disposal_method: formData.disposal_method,
        selling_price: Number(formData.selling_price || 0),
        account_receive_id: formData.account_receive_id
          ? Number(formData.account_receive_id)
          : null,
        description: formData.description || '',
      };

      if (editId) {
        updateDisposal(
          { pkid: String(editId), data: payload },
          {
            onSuccess: () => {
              toast.success(
                t('asset_disposal_item.updated_successfully') ||
                  t('success.updated'),
              );
              onOpenChange(false);
              onSuccess?.();
            },
            onError: () => {
              toast.error(
                t('asset_disposal_item.update_failed') ||
                  t('error.update_failed'),
              );
            },
          },
        );
      } else {
        createDisposal(payload, {
          onSuccess: () => {
            toast.success(
              t('asset_disposal_item.created_successfully') ||
                t('success.created'),
            );
            onOpenChange(false);
            onSuccess?.();
          },
          onError: () => {
            toast.error(
              t('asset_disposal_item.create_failed') ||
                t('error.create_failed'),
            );
          },
        });
      }
    }, [
      formData,
      editId,
      validateForm,
      createDisposal,
      updateDisposal,
      onOpenChange,
      onSuccess,
      t,
    ]);

    return (
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {editId
                ? t('asset_disposal_item.edit_disposal')
                : t('asset_disposal_item.new_disposal')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {editId
                ? t('asset_disposal_item.edit_description') ||
                  'Update asset disposal details'
                : t('asset_disposal_item.new_description') ||
                  'Register a new asset disposal'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 h-full'>
              <Tabs defaultValue='overview' className='w-full'>
                <TabsList className='grid w-full grid-cols-2 mb-6'>
                  <TabsTrigger value='overview'>
                    {t('asset_disposal_item.overview')}
                  </TabsTrigger>
                  <TabsTrigger value='financial'>
                    {t('asset_disposal_item.financial')}
                  </TabsTrigger>
                </TabsList>

                <TabsContent
                  value='overview'
                  className='space-y-4 mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300'
                >
                  {/* Title */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='title'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('common.title')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='title'
                      value={formData.title}
                      onChange={e => handleInputChange('title', e.target.value)}
                      disabled={isPending || isApproved}
                      placeholder={
                        t('common.title_placeholder') ||
                        'e.g. Disposal of Old Machinery'
                      }
                      className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 transition-colors ${
                        errors.title
                          ? 'border-red-500 focus:border-red-500'
                          : ''
                      } ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                      title={
                        isApproved ? 'Cannot modify approved disposal' : ''
                      }
                    />
                    {errors.title && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                        {errors.title}
                      </p>
                    )}
                  </div>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    {/* Asset ID / Asset Display */}
                    {editId && selectedAsset ? (
                      <div className='space-y-2'>
                        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                          {t('asset.asset_code')}
                        </Label>
                        <div className='h-11 px-3 py-2 bg-stone-100 dark:bg-stone-800 border border-stone-300 dark:border-stone-700 rounded-md flex flex-col justify-center'>
                          <p className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
                            {selectedAsset.code_of_asset}
                          </p>
                          <p className='text-xs text-stone-600 dark:text-stone-400'>
                            {selectedAsset.name}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className='space-y-2'>
                        <Label
                          htmlFor='asset_id'
                          className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                        >
                          {t('asset.asset_code')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <AssetCombobox
                          value={
                            formData.asset_id ? String(formData.asset_id) : null
                          }
                          onChange={value =>
                            handleInputChange('asset_id', value)
                          }
                          disabled={isPending || !!editId}
                          mode='eligibleAsset'
                          error={!!errors.asset_id}
                          className='!mt-0'
                        />
                        {errors.asset_id && (
                          <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                            {errors.asset_id}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Disposal Date */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='disposal_date'
                        className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                      >
                        {t('asset_disposal_item.disposal_date')}{' '}
                        <span className='text-red-500'>*</span>
                      </Label>
                      <DatePickerInput
                        value={
                          formData.disposal_date
                            ? new Date(formData.disposal_date)
                            : null
                        }
                        onChange={(date: Date | null) =>
                          handleInputChange(
                            'disposal_date',
                            date ? format(date, 'yyyy-MM-dd') : '',
                          )
                        }
                        placeholder={t('select_date')}
                        disabled={isPending || isApproved}
                        className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 ${
                          errors.disposal_date
                            ? 'border-red-500 focus:border-red-500 ring-red-500/10'
                            : ''
                        } ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                      />
                      {errors.disposal_date && (
                        <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                          {errors.disposal_date}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    {/* Disposal Reason */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='disposal_reason'
                        className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                      >
                        {t('asset_disposal_item.disposal_reason')}{' '}
                        <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='disposal_reason'
                        value={formData.disposal_reason}
                        onChange={e =>
                          handleInputChange('disposal_reason', e.target.value)
                        }
                        placeholder={t(
                          'asset_disposal_item.disposal_reason_placeholder',
                        )}
                        disabled={isPending || isApproved}
                        className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 ${
                          errors.disposal_reason
                            ? 'border-red-500 focus:border-red-500 ring-red-500/10'
                            : ''
                        } ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                        title={
                          isApproved ? 'Cannot modify approved disposal' : ''
                        }
                      />
                      {errors.disposal_reason && (
                        <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                          {errors.disposal_reason}
                        </p>
                      )}
                    </div>

                    {/* Disposal Method */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='disposal_method'
                        className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                      >
                        {t('asset_disposal_item.disposal_method')}{' '}
                        <span className='text-red-500'>*</span>
                      </Label>
                      <Input
                        id='disposal_method'
                        value={formData.disposal_method}
                        onChange={e =>
                          handleInputChange('disposal_method', e.target.value)
                        }
                        placeholder={t(
                          'asset_disposal_item.disposal_method_placeholder',
                        )}
                        disabled={isPending || isApproved}
                        className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 transition-colors ${
                          errors.disposal_method
                            ? 'border-red-500 focus:border-red-500'
                            : 'focus:border-orange-400'
                        } ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                        title={
                          isApproved ? 'Cannot modify approved disposal' : ''
                        }
                      />
                      {errors.disposal_method && (
                        <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                          {errors.disposal_method}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Description */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='description'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('common.description')}
                      {isApproved && (
                        <span className='text-xs text-orange-600 dark:text-orange-400 ml-2'>
                          ({t('common.editable')})
                        </span>
                      )}
                    </Label>
                    <Textarea
                      id='description'
                      value={formData.description}
                      onChange={e =>
                        handleInputChange('description', e.target.value)
                      }
                      placeholder={
                        t('common.description_placeholder') ||
                        'Enter additional details...'
                      }
                      disabled={isPending}
                      className='flex min-h-[100px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                    />
                  </div>
                </TabsContent>

                <TabsContent
                  value='financial'
                  className='space-y-6 mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300'
                >
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                    {/* Selling Price */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='selling_price'
                        className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                      >
                        {t('asset_disposal_item.selling_price')}
                      </Label>
                      <CurrencyInput
                        value={Number(formData.selling_price)}
                        onChange={value =>
                          handleInputChange('selling_price', value)
                        }
                        disabled={isPending || isApproved}
                        className={`h-10 border-stone-300 dark:border-stone-700 ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                      />
                      {errors.selling_price && (
                        <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                          {errors.selling_price}
                        </p>
                      )}
                    </div>

                    {/* Account Receive ID (COA) */}
                    <div className='space-y-2'>
                      <Label
                        htmlFor='account_receive_id'
                        className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                      >
                        {t('asset_disposal_item.receiving_account')}
                      </Label>
                      <CoaDropdown
                        value={
                          formData.account_receive_id
                            ? Number(formData.account_receive_id)
                            : null
                        }
                        onChange={value =>
                          handleInputChange('account_receive_id', value)
                        }
                        disabled={isPending || isApproved}
                        className={`h-10 border-stone-300 dark:border-stone-700 !mt-0 ${isApproved ? 'opacity-60 cursor-not-allowed' : ''}`}
                        accountTypeId={[
                          'CASH_BANK',
                          'ACCOUNT_RECEIVABLE',
                          'OTHER_CURRENT_ASSET',
                        ]}
                      />
                      {errors.account_receive_id && (
                        <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                          {errors.account_receive_id}
                        </p>
                      )}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <Button
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className='kop-btn kop-btn-ghost'
            >
              {t('cancel')}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className='kop-btn kop-btn-primary'
            >
              {isPending ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : editId ? (
                t('update')
              ) : (
                t('create')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);
FormModal.displayName = 'FormModal';
