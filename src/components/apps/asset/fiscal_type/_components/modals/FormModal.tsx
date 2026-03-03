import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateFiscalType } from '@/hooks/fixed_asset/fiscal_type/useCreateFiscalType';
import { useGetFiscalTypeByPkid } from '@/hooks/fixed_asset/fiscal_type/useGetFiscalTypeByPkid';
import { useUpdateFiscalType } from '@/hooks/fixed_asset/fiscal_type/useUpdateFiscalType';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import { Button } from '@/components/ui/button';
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

import { FiscalTypeApiPayload } from '@/helpers/utils/fixed_asset/fiscal_type';

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: number | null;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
  estimated_life: number | string;
  depreciation_method: string;
  depreciation_rate: number | string;
  description?: string;
}

interface ValidationErrors {
  [key: string]: string;
}

const INITIAL_STATE: FormData = {
  name: '',
  estimated_life: '',
  depreciation_method: '',
  depreciation_rate: '',
  description: '',
};

const DEPRECIATION_METHODS = [
  { value: 'Garis Lurus', label: 'Garis Lurus' },
  { value: 'Saldo Menurun', label: 'Saldo Menurun' },
  { value: 'Tidak Terdepresiasi', label: 'Tidak Terdepresiasi' },
];

export const FormModal = React.memo(
  ({ open, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();

    // Mode identification
    const isEditMode = editId !== null && editId !== undefined;

    // Form state
    const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
    const [errors, setErrors] = useState<ValidationErrors>({});
    const [isInitialized, setIsInitialized] = useState(false);

    // API Hooks
    const { mutate: createFiscalType, isPending: isCreating } =
      useCreateFiscalType();
    const { mutate: updateFiscalType, isPending: isUpdating } =
      useUpdateFiscalType();
    const isPending = isCreating || isUpdating;

    // Data loading - refetch every time modal opens
    const { data: fiscalTypeData, isLoading: isFetching } =
      useGetFiscalTypeByPkid(editId || 0, !!(isEditMode && open));

    // Session storage
    const sessionKey = useMemo(
      () => `fiscal-type-form-${editId || 'new'}`,
      [editId],
    );
    const [_sessionData, saveToSession, clearSession] =
      useSessionStorage<FormData>(sessionKey, INITIAL_STATE);

    // ============================================================================
    // INITIALIZATION
    // ============================================================================

    useEffect(() => {
      if (open && !isInitialized) {
        if (isEditMode) {
          // Edit Mode Initialization
          if (fiscalTypeData) {
            const mappedData: FormData = {
              name: fiscalTypeData.name ?? '',
              estimated_life: fiscalTypeData.estimated_life ?? '',
              depreciation_method: fiscalTypeData.depreciation_method ?? '',
              depreciation_rate: fiscalTypeData.depreciation_rate ?? '',
              description: fiscalTypeData.description ?? '',
            };
            setFormData(mappedData);
            setIsInitialized(true);
          }
        } else {
          // Create Mode Initialization
          setFormData(INITIAL_STATE);
          clearSession();
          setIsInitialized(true);
        }
      }
    }, [open, isInitialized, isEditMode, fiscalTypeData, clearSession]);

    // Reset when modal closes
    useEffect(() => {
      if (!open) {
        setIsInitialized(false);
      }
    }, [open]);

    // ============================================================================
    // CALLBACKS
    // ============================================================================

    const handleInputChange = useCallback(
      (field: keyof FormData, value: string | number) => {
        const newData = { ...formData, [field]: value };
        setFormData(newData);
        saveToSession(newData);

        if (errors[field as string]) {
          setErrors(prev => {
            const next = { ...prev };
            delete next[field as string];
            return next;
          });
        }
      },
      [formData, errors, saveToSession],
    );

    const validateForm = useCallback((): boolean => {
      const newErrors: ValidationErrors = {};

      if (!formData.name?.trim()) {
        newErrors.name = t('fiscal_type.fiscal_type_name_required');
      }
      if (
        formData.estimated_life === '' ||
        formData.estimated_life === undefined
      ) {
        newErrors.estimated_life = t('estimated_life_required');
      }
      if (!formData.depreciation_method) {
        newErrors.depreciation_method = t('depreciation_method_required');
      }
      if (
        formData.depreciation_rate === '' ||
        formData.depreciation_rate === undefined
      ) {
        newErrors.depreciation_rate = t('depreciation_rate_required');
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleSubmit = useCallback(() => {
      if (!validateForm()) {
        toast.error(t('please_fix_errors_before_submitting'));
        return;
      }

      const payload: FiscalTypeApiPayload = {
        name: formData.name,
        estimated_life: Number(formData.estimated_life),
        depreciation_method: formData.depreciation_method,
        depreciation_rate: Number(formData.depreciation_rate),
        description: formData.description || '',
      };

      if (isEditMode && editId) {
        // UPDATE logic
        updateFiscalType(
          { pkid: editId, data: payload },
          {
            onSuccess: () => {
              toast.success(t('fiscal_type.updated_successfully'));
              clearSession();
              onOpenChange(false);
              onSuccess?.();
            },
            onError: (error: Error | unknown) => {
              toast.error(
                (error as Error)?.message || t('fiscal_type.update_failed'),
              );
            },
          },
        );
      } else {
        // CREATE logic
        createFiscalType(payload, {
          onSuccess: () => {
            toast.success(t('fiscal_type.created_successfully'));
            clearSession();
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (error: Error | unknown) => {
            toast.error(
              (error as Error)?.message || t('fiscal_type.create_failed'),
            );
          },
        });
      }
    }, [
      formData,
      isEditMode,
      editId,
      validateForm,
      createFiscalType,
      updateFiscalType,
      clearSession,
      t,
      onOpenChange,
      onSuccess,
    ]);

    const handleClose = useCallback(() => {
      setErrors({});
      onOpenChange(false);
    }, [onOpenChange]);

    // ============================================================================
    // RENDER
    // ============================================================================

    return (
      <Dialog open={open} onOpenChange={handleClose}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {isEditMode ? t('edit_fiscal_type') : t('add_new_fiscal_type')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {isEditMode
                ? t('fiscal_type.edit_description')
                : t('fiscal_type.create_description')}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 h-full'>
              {isFetching ? (
                <div className='flex items-center justify-center p-12'>
                  <Loader2 className='h-8 w-8 animate-spin text-orange-500' />
                </div>
              ) : (
                <div className='grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5'>
                  {/* Name */}
                  <div className='space-y-2 col-span-2'>
                    <Label
                      htmlFor='name'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('fiscal_type.fiscal_type_name')}
                      <span className='text-red-500 ml-1'>*</span>
                    </Label>
                    <Input
                      id='name'
                      value={formData.name}
                      onChange={e => handleInputChange('name', e.target.value)}
                      disabled={isPending}
                      placeholder={t('fiscal_type.fiscal_type_name')}
                      className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-colors ${errors.name ? 'border-red-500 focus:border-red-500' : ''}`}
                    />
                    {errors.name && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Estimated Life */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='estimated_life'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('estimated_life')} ({t('years')})
                      <span className='text-red-500 ml-1'>*</span>
                    </Label>
                    <Input
                      id='estimated_life'
                      type='number'
                      value={formData.estimated_life}
                      onChange={e =>
                        handleInputChange('estimated_life', e.target.value)
                      }
                      disabled={isPending}
                      placeholder={t('estimated_life')}
                      className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-colors ${errors.estimated_life ? 'border-red-500 focus:border-red-500' : ''}`}
                    />
                    {errors.estimated_life && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                        {errors.estimated_life}
                      </p>
                    )}
                  </div>

                  {/* Depreciation Rate */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='depreciation_rate'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('depreciation_rate')} (%)
                      <span className='text-red-500 ml-1'>*</span>
                    </Label>
                    <Input
                      id='depreciation_rate'
                      type='number'
                      step='0.01'
                      value={formData.depreciation_rate}
                      onChange={e =>
                        handleInputChange('depreciation_rate', e.target.value)
                      }
                      disabled={isPending}
                      placeholder={t('depreciation_rate')}
                      className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-colors ${errors.depreciation_rate ? 'border-red-500 focus:border-red-500' : ''}`}
                    />
                    {errors.depreciation_rate && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                        {errors.depreciation_rate}
                      </p>
                    )}
                  </div>

                  <div className='space-y-2 col-span-2'>
                    <Label
                      htmlFor='depreciation_method'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('depreciation_method')}
                      <span className='text-red-500 ml-1'>*</span>
                    </Label>
                    <Select
                      value={formData.depreciation_method}
                      onValueChange={value =>
                        handleInputChange('depreciation_method', value)
                      }
                      disabled={isPending}
                    >
                      <SelectTrigger
                        id='depreciation_method'
                        className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-colors ${errors.depreciation_method ? 'border-red-500' : ''}`}
                      >
                        <SelectValue placeholder={t('choose_option')} />
                      </SelectTrigger>
                      <SelectContent>
                        {DEPRECIATION_METHODS.map(method => (
                          <SelectItem key={method.value} value={method.value}>
                            {method.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.depreciation_method && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                        {errors.depreciation_method}
                      </p>
                    )}
                  </div>

                  {/* Description */}
                  <div className='space-y-2 col-span-2'>
                    <Label
                      htmlFor='description'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('description')}
                    </Label>
                    <textarea
                      id='description'
                      rows={3}
                      value={formData.description || ''}
                      onChange={e =>
                        handleInputChange('description', e.target.value)
                      }
                      disabled={isPending}
                      placeholder={t('description_placeholder')}
                      className={`flex min-h-[80px] w-full rounded-md border border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:outline-none focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 disabled:cursor-not-allowed disabled:opacity-50 transition-colors ${errors.description ? 'border-red-500' : ''}`}
                    />
                  </div>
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
              disabled={isPending || isFetching}
              className='kop-btn kop-btn-primary'
            >
              {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              {isEditMode ? t('update') : t('create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
