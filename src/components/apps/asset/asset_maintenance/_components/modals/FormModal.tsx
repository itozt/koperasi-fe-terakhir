import { useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Loader2, Save } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { cn } from '@/lib/utils';
import { useCreateAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useCreateAssetMaintenance';
import { useGetAssetMaintenanceByPkid } from '@/hooks/fixed_asset/asset_maintenance/useGetAssetMaintenanceByPkid';
import { useUpdateAssetMaintenance } from '@/hooks/fixed_asset/asset_maintenance/useUpdateAssetMaintenance';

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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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
  title: string;
  asset_id: number;
  start_date: string;
  finish_date: string;
  maintenance_type: string;
  description: string;
  maintenance_cost: number;
  cash_bank_coa_id: number | null;
}

const INITIAL_STATE: FormData = {
  title: '',
  asset_id: 0,
  start_date: '',
  finish_date: '',
  maintenance_type: 'Regular',
  description: '',
  maintenance_cost: 0,
  cash_bank_coa_id: null,
};

// ============================================================================
// MAIN COMPONENT
// ============================================================================

export const FormModal = ({
  isOpen,
  onOpenChange,
  editId,
  onSuccess,
}: FormModalProps) => {
  const { t } = useTranslation();
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const { data: existingData, isLoading: isLoadingData } =
    useGetAssetMaintenanceByPkid(
      editId ? String(editId) : '',
      isOpen && !!editId,
    );

  const { mutate: createMaintenance, isPending: isCreating } =
    useCreateAssetMaintenance();
  const { mutate: updateMaintenance, isPending: isUpdating } =
    useUpdateAssetMaintenance();

  useEffect(() => {
    if (isOpen) {
      if (editId && existingData) {
        setFormData({
          title: existingData.title || '',
          asset_id: Number(existingData.asset_id) || 0,
          start_date: existingData.start_date
            ? new Date(existingData.start_date).toISOString().split('T')[0]
            : '',
          finish_date: existingData.finish_date
            ? new Date(existingData.finish_date).toISOString().split('T')[0]
            : '',
          maintenance_type: existingData.maintenance_type || 'Regular',
          description: existingData.description || '',
          maintenance_cost: Number(existingData.maintenance_cost) || 0,
          cash_bank_coa_id: existingData.cash_bank_coa_id
            ? Number(existingData.cash_bank_coa_id)
            : null,
        });
      } else {
        setFormData(INITIAL_STATE);
      }
      setErrors({});
    }
  }, [isOpen, editId, existingData]);

  const handleInputChange = useCallback(
    (field: keyof FormData, value: string | number | null) => {
      setFormData(prev => ({ ...prev, [field]: value }));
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

  const validate = (): boolean => {
    const newErrors: Record<string, string> = {};
    if (!formData.title.trim()) newErrors.title = t('required') || 'Required';
    if (!formData.asset_id) newErrors.asset_id = t('required') || 'Required';
    if (!formData.start_date)
      newErrors.start_date = t('required') || 'Required';
    if (!formData.finish_date)
      newErrors.finish_date = t('required') || 'Required';
    if (!formData.maintenance_type)
      newErrors.maintenance_type = t('required') || 'Required';
    if (!formData.description.trim())
      newErrors.description = t('required') || 'Required';
    if (formData.maintenance_cost < 0)
      newErrors.maintenance_cost = t('must_be_positive') || 'Must be positive';
    // Validate cash/bank account if there is a maintenance cost
    if (formData.maintenance_cost > 0 && !formData.cash_bank_coa_id)
      newErrors.cash_bank_coa_id =
        t('asset_maintenance_account_required') ||
        'Cash/Bank account is required when maintenance cost is greater than 0';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleClose = useCallback(() => {
    setErrors({});
    onOpenChange(false);
  }, [onOpenChange]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = {
      ...formData,
      start_date: formData.start_date ? new Date(formData.start_date) : null,
      finish_date: formData.finish_date ? new Date(formData.finish_date) : null,
    };

    if (editId) {
      updateMaintenance(
        { pkid: editId, data: payload },
        {
          onSuccess: () => {
            toast.success(t('asset_maintenance_updated_successfully'));
            onSuccess?.();
            onOpenChange(false);
            queryClient.invalidateQueries({
              queryKey: ['listAssetMaintenance'],
            });
            queryClient.invalidateQueries({
              queryKey: ['assetMaintenanceByPkid'],
            });
          },
          onError: (err: unknown) => {
            toast.error(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              (err as any)?.response?.data?.message ||
                t('something_went_wrong'),
            );
          },
        },
      );
    } else {
      createMaintenance(payload, {
        onSuccess: () => {
          toast.success(t('asset_maintenance_created_successfully'));
          onSuccess?.();
          onOpenChange(false);
          queryClient.invalidateQueries({ queryKey: ['listAssetMaintenance'] });
          queryClient.invalidateQueries({
            queryKey: ['assetMaintenanceByPkid'],
          });
        },
        onError: (err: unknown) => {
          toast.error(
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (err as any)?.response?.data?.message || t('something_went_wrong'),
          );
        },
      });
    }
  };

  const isSubmitting = isCreating || isUpdating;
  const isApproved = !!(
    editId && existingData?.status?.toLowerCase() === 'approved'
  );

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
        <DialogHeader className='px-4 py-3 border-b border-stroke'>
          <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
            {editId ? t('asset_maintenance_edit') : t('new_maintenance')}
          </DialogTitle>
          <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
            {t('asset_maintenance_description')}
          </DialogDescription>
        </DialogHeader>

        <ScrollArea className='flex-1 w-full'>
          <div className='p-6 h-full'>
            {isLoadingData ? (
              <div className='h-[300px] flex items-center justify-center'>
                <Loader2 className='h-8 w-8 animate-spin text-orange-500' />
              </div>
            ) : (
              <>
                <form onSubmit={handleSubmit} className='space-y-6'>
                  <Tabs defaultValue='general' className='w-full'>
                    <TabsList className='grid w-full grid-cols-2 mb-8'>
                      <TabsTrigger
                        value='general'
                        className='text-sm font-semibold'
                      >
                        {t('asset_maintenance_tabs_general') ||
                          'General Information'}
                      </TabsTrigger>
                      <TabsTrigger
                        value='costs'
                        className='text-sm font-semibold'
                      >
                        {t('asset_maintenance_tabs_costs') || 'Cost & Status'}
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value='general' className='m-0 space-y-6'>
                      <div className='space-y-2'>
                        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                          {t('asset_maintenance_title')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <Input
                          disabled={isApproved}
                          value={formData.title}
                          onChange={e =>
                            handleInputChange('title', e.target.value)
                          }
                          placeholder={t('asset_maintenance_title_placeholder')}
                          className={cn(
                            'h-11 bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 focus:ring-orange-500 disabled:opacity-60 disabled:cursor-not-allowed',
                            errors.title && 'border-red-500',
                          )}
                        />
                        {errors.title && (
                          <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                            {errors.title}
                          </p>
                        )}
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_maintenance_asset')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <div
                            className={
                              isApproved ? 'opacity-60 pointer-events-none' : ''
                            }
                          >
                            <AssetCombobox
                              disabled={isApproved}
                              value={formData.asset_id}
                              onChange={id => handleInputChange('asset_id', id)}
                              className='h-11 text-stone-700 dark:text-stone-300 !mt-0'
                              mode='eligibleTransfer'
                            />
                          </div>
                          {errors.asset_id && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.asset_id}
                            </p>
                          )}
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_maintenance_maintenance_type')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <Select
                            disabled={isApproved}
                            value={formData.maintenance_type}
                            onValueChange={val =>
                              handleInputChange('maintenance_type', val)
                            }
                          >
                            <SelectTrigger className='h-11 bg-stone-50 dark:bg-stone-800 border-stone-200 dark:border-stone-700 text-stone-700 dark:text-stone-300 disabled:opacity-60 disabled:cursor-not-allowed'>
                              <SelectValue placeholder='Select type' />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='Regular'>Regular</SelectItem>
                              <SelectItem value='Preventive'>
                                Preventive
                              </SelectItem>
                              <SelectItem value='Predictive'>
                                Predictive
                              </SelectItem>
                              <SelectItem value='Emergency'>
                                Emergency
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>

                      <div className='grid grid-cols-1 md:grid-cols-2 gap-6'>
                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_maintenance_start_date')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            disabled={isApproved}
                            value={
                              formData.start_date
                                ? new Date(formData.start_date)
                                : null
                            }
                            onChange={date =>
                              handleInputChange(
                                'start_date',
                                date ? format(date, 'yyyy-MM-dd') : '',
                              )
                            }
                            className={cn(
                              'h-11',
                              errors.start_date && 'border-red-500',
                            )}
                          />
                          {errors.start_date && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.start_date}
                            </p>
                          )}
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_maintenance_finish_date')}{' '}
                            <span className='text-red-500'>*</span>
                          </Label>
                          <DatePickerInput
                            disabled={isApproved}
                            value={
                              formData.finish_date
                                ? new Date(formData.finish_date)
                                : null
                            }
                            onChange={date =>
                              handleInputChange(
                                'finish_date',
                                date ? format(date, 'yyyy-MM-dd') : '',
                              )
                            }
                            className={cn(
                              'h-11',
                              errors.finish_date && 'border-red-500',
                            )}
                          />
                          {errors.finish_date && (
                            <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                              {errors.finish_date}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className='space-y-2'>
                        <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                          {t('description')}{' '}
                          <span className='text-red-500'>*</span>
                        </Label>
                        <Textarea
                          disabled={isApproved}
                          value={formData.description}
                          onChange={e =>
                            handleInputChange('description', e.target.value)
                          }
                          placeholder={t(
                            'asset_maintenance_description_placeholder',
                          )}
                          className={cn(
                            'flex min-h-[100px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600',
                            errors.description && 'border-red-500',
                          )}
                        />
                        {errors.description && (
                          <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                            {errors.description}
                          </p>
                        )}
                      </div>
                    </TabsContent>

                    <TabsContent value='costs' className='m-0 space-y-6'>
                      <div className='p-6 rounded-xl bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/30 space-y-4'>
                        <div className='space-y-2'>
                          <Label className='text-sm font-bold text-orange-900 dark:text-orange-400'>
                            {t('asset_maintenance_maintenance_cost')}
                          </Label>
                          <CurrencyInput
                            disabled={isApproved}
                            value={formData.maintenance_cost}
                            onChange={val =>
                              handleInputChange('maintenance_cost', val)
                            }
                            className='h-11 bg-white dark:bg-stone-900 border-orange-200 dark:border-orange-900 disabled:opacity-60 disabled:cursor-not-allowed'
                          />
                        </div>

                        <div className='space-y-2'>
                          <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                            {t('asset_maintenance_cash_bank_account')}{' '}
                            {formData.maintenance_cost > 0 && (
                              <span className='text-red-500'>*</span>
                            )}
                          </Label>
                          <CoaDropdown
                            value={formData.cash_bank_coa_id}
                            onChange={value =>
                              handleInputChange('cash_bank_coa_id', value)
                            }
                            disabled={isSubmitting || isApproved}
                            placeholder={t('select_account')}
                            accountTypeId='CASH_BANK'
                            className={cn(
                              'h-11',
                              formData.maintenance_cost > 0 &&
                                !formData.cash_bank_coa_id &&
                                'border-red-500',
                            )}
                          />
                          {formData.maintenance_cost > 0 &&
                            !formData.cash_bank_coa_id && (
                              <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                                {t('asset_maintenance_account_required')}
                              </p>
                            )}
                        </div>

                        <div className='p-4 bg-white/60 dark:bg-stone-900/40 rounded-lg border border-orange-200 dark:border-orange-900/30'>
                          <p className='text-xs text-orange-800 dark:text-orange-300 leading-relaxed italic'>
                            Note:{' '}
                            {t(
                              'asset_maintenance_gl_posting_info_maintenance',
                            ) ||
                              'Actual costs and approval workflow can be managed after the initial request is submitted and viewed by the relevant department.'}
                          </p>
                        </div>
                      </div>
                    </TabsContent>
                  </Tabs>
                </form>
              </>
            )}
          </div>
        </ScrollArea>

        <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
          <Button
            type='button'
            variant='outline'
            onClick={handleClose}
            disabled={isSubmitting}
              className='kop-btn kop-btn-ghost'
          >
            {t('cancel')}
          </Button>
          {!isApproved && (
            <Button
              type='submit'
              onClick={handleSubmit}
              disabled={isSubmitting}
              className='kop-btn kop-btn-primary'
            >
              {isSubmitting ? (
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
              ) : (
                <Save className='mr-2 h-4 w-4' />
              )}
              {editId ? t('save_changes') : t('submit')}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

FormModal.displayName = 'FormModal';
