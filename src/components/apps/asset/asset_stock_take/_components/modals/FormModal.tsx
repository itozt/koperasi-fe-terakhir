import { format } from 'date-fns';
import { Loader2, Save } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';
import { useCreateAssetStockTake } from '@/hooks/fixed_asset/asset_stock_take/useCreateAssetStockTake';
import { useGetAssetStockTakeByPkid } from '@/hooks/fixed_asset/asset_stock_take/useGetAssetStockTakeByPkid';
import { useUpdateAssetStockTake } from '@/hooks/fixed_asset/asset_stock_take/useUpdateAssetStockTake';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import { AssetCombobox } from '@/components/apps/asset/asset_registration/AssetCombobox';
import { Button } from '@/components/ui/button';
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
import { Textarea } from '@/components/ui/textarea';

import { AssetStockTakeProperty } from '@/helpers/utils/fixed_asset/asset_stock_take';

import { ApiError } from '@/types/api/core';

interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: string;
  onSuccess?: () => void;
}

interface FormData {
  title: string;
  stock_take_by: string;
  condition_of_assets: string;
  asset_id: string;
  asset_name?: string;
  stock_take_date: string;
  expected_quantity: number | string;
  actual_quantity: number | string;
  variance?: number | string;
  notes?: string;
  status: 'pending' | 'finalized';
}

const INITIAL_STATE: FormData = {
  title: '',
  stock_take_by: '',
  condition_of_assets: '',
  asset_id: '',
  asset_name: '',
  stock_take_date: '',
  expected_quantity: '',
  actual_quantity: '',
  variance: '',
  notes: '',
  status: 'pending',
};

export const FormModal = React.memo(
  ({ isOpen, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();
    const sessionKey = useMemo(
      () => `asset-stock-take-form-${editId || 'new'}`,
      [editId],
    );
    const [formData, setFormData] = useSessionStorage<FormData>(
      sessionKey,
      INITIAL_STATE,
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: stockTakeData } = useGetAssetStockTakeByPkid(
      editId || '',
      isOpen && !!editId,
    );

    const { data: assetData } = useGetAssetByPkid(
      formData.asset_id,
      !!formData.asset_id && !editId,
    );

    const { mutate: createStockTake, isPending: isCreatePending } =
      useCreateAssetStockTake();
    const { mutate: updateStockTake, isPending: isUpdatePending } =
      useUpdateAssetStockTake();

    const isPending = isCreatePending || isUpdatePending;

    useEffect(() => {
      if (editId && stockTakeData) {
        setFormData({
          title: stockTakeData.title || '',
          stock_take_by: stockTakeData.stock_take_by || '',
          condition_of_assets: stockTakeData.condition_of_assets || '',
          asset_id: stockTakeData.asset_id
            ? String(stockTakeData.asset_id)
            : '',
          asset_name: stockTakeData.asset?.name || '',
          stock_take_date: stockTakeData.stock_take_date
            ? new Date(stockTakeData.stock_take_date)
                .toISOString()
                .split('T')[0]
            : '',
          expected_quantity: stockTakeData.expected_quantity || 0,
          actual_quantity: stockTakeData.actual_quantity || 0,
          variance: stockTakeData.variance || 0,
          status: stockTakeData.status || 'pending',
          notes: stockTakeData.description || '',
        });
      }
    }, [editId, stockTakeData, setFormData]);

    // Auto-fill expected quantity from selected asset
    useEffect(() => {
      if (assetData && !editId) {
        setFormData(prev => ({
          ...prev,
          expected_quantity: assetData.quantity || 0,
        }));
      }
    }, [assetData, editId, setFormData]);

    // Auto-calculate variance
    useEffect(() => {
      if (
        formData.expected_quantity !== '' &&
        formData.actual_quantity !== ''
      ) {
        const expected = Number(formData.expected_quantity);
        const actual = Number(formData.actual_quantity);
        if (!isNaN(expected) && !isNaN(actual)) {
          const newVariance = actual - expected;
          if (formData.variance !== newVariance) {
            setFormData(prev => ({
              ...prev,
              variance: newVariance,
            }));
          }
        }
      }
    }, [
      formData.expected_quantity,
      formData.actual_quantity,
      formData.variance,
      setFormData,
    ]);

    const handleInputChange = useCallback(
      (field: keyof FormData, value: string | number) => {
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
      [errors, setFormData],
    );

    const validateForm = useCallback((): boolean => {
      const newErrors: Record<string, string> = {};

      if (!formData.title) newErrors.title = t('validation.required');
      if (!formData.stock_take_by)
        newErrors.stock_take_by = t('validation.required');
      if (!formData.condition_of_assets)
        newErrors.condition_of_assets = t('validation.required');
      if (!formData.asset_id) newErrors.asset_id = t('validation.required');
      if (!formData.stock_take_date)
        newErrors.stock_take_date = t('validation.required');
      if (formData.expected_quantity === '')
        newErrors.expected_quantity = t('validation.required');
      if (formData.actual_quantity === '')
        newErrors.actual_quantity = t('validation.required');

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) {
        toast.error(t('common.please_fix_errors'));
        return;
      }

      const payload: AssetStockTakeProperty = {
        title: formData.title,
        stock_take_by: formData.stock_take_by,
        condition_of_assets: formData.condition_of_assets,
        asset_id: Number(formData.asset_id),
        stock_take_date: formData.stock_take_date
          ? format(new Date(formData.stock_take_date), 'yyyy-MM-dd')
          : '',
        expected_quantity: Number(formData.expected_quantity),
        actual_quantity: Number(formData.actual_quantity),
        description: formData.notes || '',
        status: formData.status,
      };

      const options = {
        onSuccess: () => {
          toast.success(
            editId
              ? t('asset_stock_take.updated_successfully')
              : t('asset_stock_take.created_successfully'),
          );
          sessionStorage.removeItem(sessionKey);
          setFormData(INITIAL_STATE);
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (error: ApiError | Error | unknown) => {
          toast.error(
            (error as ApiError)?.message ||
              (editId ? t('error.update_failed') : t('error.create_failed')),
          );
        },
      };

      if (editId) {
        updateStockTake({ pkid: Number(editId), data: payload }, options);
      } else {
        createStockTake(payload, options);
      }
    }, [
      formData,
      editId,
      validateForm,
      createStockTake,
      updateStockTake,
      onOpenChange,
      onSuccess,
      sessionKey,
      setFormData,
      t,
    ]);

    const handleOpenChange = useCallback(
      (open: boolean) => {
        if (!open) {
          setErrors({});
        }
        onOpenChange(open);
      },
      [onOpenChange],
    );

    const isSurplus = (Number(formData.variance) || 0) > 0;
    const isDeficit = (Number(formData.variance) || 0) < 0;

    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {editId
                ? t('asset_stock_take.edit_stock_take')
                : t('asset_stock_take.new_stock_take')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {t('asset_stock_take.stock_take_information')}
            </DialogDescription>
          </DialogHeader>

          <div className='flex-1 w-full overflow-y-auto'>
            <div className='p-6 space-y-6'>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                {/* Title */}
                <div className='space-y-2 md:col-span-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.title')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    value={formData.title ?? ''}
                    onChange={e => handleInputChange('title', e.target.value)}
                    disabled={isPending}
                    placeholder={t('asset_stock_take.enter_title')}
                    className={cn('h-11', errors.title && 'border-red-500')}
                  />
                  {errors.title && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.title}
                    </p>
                  )}
                </div>

                {/* Stock Take By */}
                <div className='space-y-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.stock_take_by')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    value={formData.stock_take_by ?? ''}
                    onChange={e =>
                      handleInputChange('stock_take_by', e.target.value)
                    }
                    disabled={isPending}
                    placeholder={t('asset_stock_take.enter_name')}
                    className={cn(
                      'h-11',
                      errors.stock_take_by && 'border-red-500',
                    )}
                  />
                  {errors.stock_take_by && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.stock_take_by}
                    </p>
                  )}
                </div>

                {/* Condition of Assets */}
                <div className='space-y-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.condition_on_stock_take')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    value={formData.condition_of_assets ?? ''}
                    onChange={e =>
                      handleInputChange('condition_of_assets', e.target.value)
                    }
                    disabled={isPending}
                    placeholder={t('asset_stock_take.enter_condition')}
                    className={cn(
                      'h-11',
                      errors.condition_of_assets && 'border-red-500',
                    )}
                  />
                  {errors.condition_of_assets && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.condition_of_assets}
                    </p>
                  )}
                </div>

                {/* Asset Selection */}
                <div className='space-y-2 md:col-span-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset.asset_code')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <AssetCombobox
                    value={formData.asset_id ?? ''}
                    onChange={value => {
                      handleInputChange('asset_id', Number(value));
                    }}
                    onSelectFull={asset => {
                      handleInputChange('asset_name', asset.name);
                    }}
                    mode='eligibleStockTake'
                    error={!!errors.asset_id}
                    disabled={isPending || !!editId}
                    className='h-11 !mt-0'
                  />
                  {errors.asset_id && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.asset_id}
                    </p>
                  )}
                </div>

                {/* Asset Name (Read-only) */}
                {(formData.asset_name || formData.asset_id) && (
                  <div className='space-y-2 md:col-span-2'>
                    <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                      {t('asset.asset_name')}
                    </Label>
                    <Input
                      value={formData.asset_name ?? ''}
                      disabled
                      className='h-11 bg-stone-100 dark:bg-stone-800/50 border-stone-200 dark:border-stone-800'
                    />
                  </div>
                )}

                {/* Stock Take Date */}
                <div className='space-y-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.stock_take_date')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <DatePickerInput
                    value={
                      formData.stock_take_date
                        ? new Date(formData.stock_take_date)
                        : undefined
                    }
                    onChange={date =>
                      handleInputChange(
                        'stock_take_date',
                        date ? date.toISOString() : '',
                      )
                    }
                    className={cn(
                      'h-11',
                      errors.stock_take_date && 'border-red-500',
                    )}
                  />
                  {errors.stock_take_date && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.stock_take_date}
                    </p>
                  )}
                </div>

                {/* Spacer for grid alignment if needed, or just let it flow */}
                <div className='hidden md:block' />

                {/* Expected Quantity */}
                <div className='space-y-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.expected_quantity')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    type='number'
                    value={formData.expected_quantity ?? ''}
                    onChange={e =>
                      handleInputChange('expected_quantity', e.target.value)
                    }
                    disabled={true}
                    placeholder='0'
                    className={cn(
                      'h-11 bg-stone-50 dark:bg-stone-800/50',
                      errors.expected_quantity && 'border-red-500',
                    )}
                  />
                  {errors.expected_quantity && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.expected_quantity}
                    </p>
                  )}
                </div>

                {/* Actual Quantity */}
                <div className='space-y-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('asset_stock_take.actual_quantity')}{' '}
                    <span className='text-red-500'>*</span>
                  </Label>
                  <Input
                    type='number'
                    value={formData.actual_quantity ?? ''}
                    onChange={e =>
                      handleInputChange('actual_quantity', e.target.value)
                    }
                    disabled={isPending}
                    placeholder='0'
                    className={cn(
                      'h-11',
                      errors.actual_quantity && 'border-red-500',
                    )}
                  />
                  {errors.actual_quantity && (
                    <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                      {errors.actual_quantity}
                    </p>
                  )}
                </div>

                {/* Variance Display */}
                <div className='md:col-span-2'>
                  <div className='bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg border border-orange-100 dark:border-orange-900/30 grid grid-cols-1 md:grid-cols-2 gap-6'>
                    <div className='space-y-2'>
                      <Label className='text-sm font-semibold text-orange-900 dark:text-orange-300'>
                        {t('asset_stock_take.variance')}
                      </Label>
                      <Input
                        value={formData.variance ?? ''}
                        disabled
                        className={cn(
                          'h-11 font-bold bg-white dark:bg-stone-900 border-orange-200 dark:border-orange-900',
                          isSurplus && 'text-green-600',
                          isDeficit && 'text-red-600',
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Notes */}
                <div className='space-y-2 md:col-span-2'>
                  <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                    {t('common.notes')}
                  </Label>
                  <Textarea
                    value={formData.notes ?? ''}
                    onChange={e => handleInputChange('notes', e.target.value)}
                    disabled={isPending}
                    placeholder={t('common.notes_placeholder')}
                    className='flex min-h-[100px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                  />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <Button
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
              className='kop-btn kop-btn-ghost'
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className='kop-btn kop-btn-primary'
            >
              {isPending ? (
                <Loader2 className='h-4 w-4 animate-spin' />
              ) : editId ? (
                t('common.update')
              ) : (
                <Save className='mr-2 h-4 w-4' />
              )}
              {editId ? null : t('common.save_changes')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
