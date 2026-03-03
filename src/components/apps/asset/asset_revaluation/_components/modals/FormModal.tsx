import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Loader2, Save } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { useGetAssetByPkid } from '@/hooks/fixed_asset/asset_registration/useGetAssetByPkid';
import { useCreateAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useCreateAssetRevaluation';
import { useGetAssetRevaluationByPkid } from '@/hooks/fixed_asset/asset_revaluation/useGetAssetRevaluationByPkid';
import { useUpdateAssetRevaluation } from '@/hooks/fixed_asset/asset_revaluation/useUpdateAssetRevaluation';

import { AssetCombobox } from '@/components/apps/asset/asset_registration/AssetCombobox';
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

// ============================================================================
// TYPES
// ============================================================================

interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: number | string;
  onSuccess?: () => void;
}

interface FormData {
  asset_id: string;
  revaluation_date: string;
  new_book_value: number | string;
  previous_book_value: number | string;
  revaluation_difference: number;
  reason: string;
  title: string;
}

const INITIAL_STATE: FormData = {
  asset_id: '',
  revaluation_date: '',
  new_book_value: 0,
  previous_book_value: 0,
  revaluation_difference: 0,
  reason: '',
  title: '',
};

// ============================================================================
// COMPONENT
// ============================================================================

export const FormModal = React.memo(
  ({ isOpen, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    // Form State
    const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isInitialized, setIsInitialized] = useState(false);

    // Mutations
    const { mutate: createRevaluation, isPending: isCreating } =
      useCreateAssetRevaluation();
    const { mutate: updateRevaluation, isPending: isUpdating } =
      useUpdateAssetRevaluation();

    // Data Fetching
    const { data: existingData, isLoading: isLoadingData } =
      useGetAssetRevaluationByPkid(editId || '', isOpen && !!editId);

    const { data: assetData } = useGetAssetByPkid(
      formData.asset_id,
      !!formData.asset_id && !editId,
    );

    const isPending = isCreating || isUpdating;

    const calculateBookValue = useCallback(
      (asset: any, revalDateStr: string) => {
        if (!asset) return 0;

        const price = Number(asset.total_price || asset.price || 0);
        const residual = Number(asset.residual_value || 0);
        const monthlyDep = Number(asset.monthly_depreciation_tax || 0);
        const revalDate = revalDateStr ? new Date(revalDateStr) : new Date();

        if (monthlyDep <= 0) return Number(asset.book_value || price);

        const startDepDate = asset.start_depreciation_date
          ? new Date(asset.start_depreciation_date)
          : null;
        if (!startDepDate) return Number(asset.book_value || price);

        const startYear = startDepDate.getFullYear();
        const startMonth = startDepDate.getMonth();
        const revalYear = revalDate.getFullYear();
        const revalMonth = revalDate.getMonth();

        // Calculate total months elapsed
        const monthsDiff =
          (revalYear - startYear) * 12 + (revalMonth - startMonth);

        if (monthsDiff <= 0) return price; // Before depreciation starts

        const maxDepreciable = price - residual;
        const accDep = Math.min(monthsDiff * monthlyDep, maxDepreciable);

        return Math.max(price - accDep, residual);
      },
      [],
    );

    // Reset form when modal opens/closes
    useEffect(() => {
      if (isOpen) {
        if (!editId) {
          setFormData(INITIAL_STATE);
          setIsInitialized(true);
        }
      } else {
        setErrors({});
        setIsInitialized(false);
      }
    }, [isOpen, editId]);

    // Populate form for edit
    useEffect(() => {
      if (isOpen && editId && existingData && !isInitialized) {
        setFormData({
          title: existingData.title || '',
          asset_id: String(existingData.asset_id),
          revaluation_date: existingData.revaluation_date
            ? new Date(existingData.revaluation_date).toISOString()
            : '',
          new_book_value: Number(existingData.revaluation_amount),
          previous_book_value: 0, // Backend doesn't store this, maybe we can fetch from asset?
          revaluation_difference: 0,
          reason: existingData.description || '',
        });
        setIsInitialized(true);
      }
    }, [isOpen, editId, existingData, isInitialized]);

    // Update previous book value when asset is selected (only in create mode) or date changes
    useEffect(() => {
      if (assetData && !editId) {
        const calculatedBV = calculateBookValue(
          assetData,
          formData.revaluation_date,
        );

        setFormData(prev => {
          // Prevent redundant updates
          if (prev.previous_book_value === calculatedBV) return prev;
          return {
            ...prev,
            previous_book_value: calculatedBV,
          };
        });
      }
    }, [assetData, editId, formData.revaluation_date, calculateBookValue]);

    // Auto-calculate difference
    useEffect(() => {
      const prevValue = Number(formData.previous_book_value || 0);
      const newVal = Number(formData.new_book_value || 0);
      const diff = newVal - prevValue;

      setFormData(prev => {
        if (prev.revaluation_difference === diff) return prev;
        return {
          ...prev,
          revaluation_difference: diff,
        };
      });
    }, [formData.previous_book_value, formData.new_book_value]);

    const handleInputChange = useCallback(
      (field: keyof FormData, value: string | number | boolean | null) => {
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

      if (!formData.title) newErrors.title = t('required');
      if (!formData.asset_id) newErrors.asset_id = t('required');
      if (!formData.revaluation_date)
        newErrors.revaluation_date = t('required');
      if (!formData.new_book_value) newErrors.new_book_value = t('required');
      if (!formData.reason) newErrors.reason = t('required');

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleClose = useCallback(() => {
      onOpenChange(false);
      setErrors({});
    }, [onOpenChange]);

    const handleSubmit = () => {
      if (!validateForm()) {
        toast.error(t('please_fix_errors'));
        return;
      }

      // Ensure reason is mapped to reason_for_revaluation
      const basePayload = {
        title: formData.title,
        revaluation_amount: Number(formData.new_book_value),
        revaluation_date: formData.revaluation_date
          ? format(new Date(formData.revaluation_date), 'yyyy-MM-dd')
          : '',
        revaluation_year: formData.revaluation_date
          ? new Date(formData.revaluation_date).getFullYear()
          : new Date().getFullYear(),
        description: formData.reason,
        asset_id: Number(formData.asset_id),
      };

      const options = {
        onSuccess: () => {
          toast.success(
            editId
              ? t('asset_revaluation_updated_successfully')
              : t('asset_revaluation_created_successfully'),
          );
          queryClient.invalidateQueries({ queryKey: ['listAssetRevaluation'] });
          handleClose();
          onSuccess?.();
        },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        onError: (err: any) => {
          toast.error(
            err?.response?.data?.message || t('something_went_wrong'),
          );
        },
      };

      if (editId) {
        // Update Hook expects id and data
        updateRevaluation(
          {
            pkid: editId,
            data: basePayload,
          },
          options,
        );
      } else {
        // Create Hook expects AssetRevaluationProperty
        createRevaluation(basePayload, options);
      }
    };

    const isSurplus = (formData.revaluation_difference || 0) > 0;
    const isDeficit = (formData.revaluation_difference || 0) < 0;

    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {editId
                ? t('asset_revaluation_edit')
                : t('asset_revaluation_new_revaluation')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {t('asset_revaluation_description')}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 h-full'>
              {isLoadingData ? (
                <div className='h-[300px] flex items-center justify-center'>
                  <Loader2 className='h-8 w-8 animate-spin text-orange-500' />
                </div>
              ) : (
                <div className='space-y-6'>
                  <Tabs defaultValue='general' className='w-full'>
                    <TabsList className='grid w-full grid-cols-2 mb-6'>
                      <TabsTrigger
                        value='general'
                        className='text-sm font-semibold'
                      >
                        {t('asset_revaluation_tabs_general') || 'General'}
                      </TabsTrigger>
                      <TabsTrigger
                        value='financial'
                        className='text-sm font-semibold'
                      >
                        {t('asset_revaluation_tabs_financial') || 'Financial'}
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value='general' className='m-0 space-y-6'>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        <div className='space-y-2 md:col-span-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_revaluation_title') || 'Title'}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <Input
                            placeholder={
                              t('asset_revaluation_title_placeholder') ||
                              'Enter revaluation title'
                            }
                            value={formData.title || ''}
                            onChange={e =>
                              handleInputChange('title', e.target.value)
                            }
                            className='h-11'
                          />
                          {errors.title && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.title}
                            </p>
                          )}
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_revaluation_asset')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <AssetCombobox
                            value={
                              formData.asset_id
                                ? Number(formData.asset_id)
                                : null
                            }
                            onChange={val =>
                              handleInputChange('asset_id', String(val))
                            }
                            mode='eligibleRevaluation'
                            className='h-11 !mt-0'
                            disabled={!!editId}
                          />
                          {errors.asset_id && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.asset_id}
                            </p>
                          )}
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_revaluation_date')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            value={
                              formData.revaluation_date
                                ? new Date(formData.revaluation_date)
                                : undefined
                            }
                            onChange={date =>
                              handleInputChange(
                                'revaluation_date',
                                date ? date.toISOString() : '',
                              )
                            }
                            className={cn(
                              'h-11',
                              errors.revaluation_date && 'border-red-500',
                            )}
                          />
                          {errors.revaluation_date && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.revaluation_date}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className='bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg border border-orange-100 dark:border-orange-900/30 space-y-4'>
                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-orange-900 dark:text-orange-300'>
                            {t('asset_revaluation_new_book_value')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <CurrencyInput
                            value={Number(formData.new_book_value || 0)}
                            onChange={(val: number) =>
                              handleInputChange('new_book_value', val)
                            }
                            className={cn(
                              'h-11 bg-white dark:bg-stone-900 border-orange-200 dark:border-orange-900',
                              errors.new_book_value && 'border-red-500',
                            )}
                          />
                          {errors.new_book_value && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.new_book_value}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className='space-y-2'>
                        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                          {t('asset_revaluation_reason')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <Textarea
                          value={formData.reason}
                          onChange={e =>
                            handleInputChange('reason', e.target.value)
                          }
                          placeholder={t(
                            'asset_revaluation_reason_placeholder',
                          )}
                          className={cn(
                            'flex min-h-[100px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600',
                            errors.reason && 'border-red-500',
                          )}
                        />
                        {errors.reason && (
                          <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                            {errors.reason}
                          </p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value='financial' className='m-0 space-y-6'>
                      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        <div className='space-y-2'>
                          <Label className='text-sm font-medium text-stone-500 dark:text-stone-400'>
                            {t('asset_revaluation_previous_book_value')}
                          </Label>
                          <CurrencyInput
                            value={Number(formData.previous_book_value || 0)}
                            disabled
                            onChange={() => {}}
                            className='h-11 bg-stone-100 dark:bg-stone-800/50 border-stone-200 dark:border-stone-800'
                          />
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-medium text-stone-500 dark:text-stone-400'>
                            {t('asset_revaluation_difference')}
                          </Label>
                          <CurrencyInput
                            value={Number(formData.revaluation_difference || 0)}
                            disabled
                            onChange={() => {}}
                            className={cn(
                              'h-11 font-bold',
                              isSurplus &&
                                'text-green-600 bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800',
                              isDeficit &&
                                'text-red-600 bg-red-50 dark:bg-red-950/20 border-red-200 dark:border-red-800',
                            )}
                          />
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <Button
              variant='outline'
              onClick={handleClose}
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
                <Save className='mr-2 h-4 w-4' />
              )}
              {editId ? null : t('save')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
