import { format } from 'date-fns/format';
import { CheckCircle, Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useApproveRequestAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useApproveRequestAssetTransfer';
import { useCreateAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useCreateAssetTransfer';
import { useGetAssetTransferByPkid } from '@/hooks/fixed_asset/asset_transfer/useGetAssetTransferByPkid';
import { useUpdateAssetTransfer } from '@/hooks/fixed_asset/asset_transfer/useUpdateAssetTransfer';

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

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: string | number | null;
  onSuccess?: () => void;
}

interface FormData {
  asset_id: string;
  asset_name?: string;
  from_department: string;
  to_department: string;
  transfer_date: string;
  transfer_reason: string;
  notes?: string;
  status?: string;
}

const INITIAL_STATE: FormData = {
  asset_id: '',
  asset_name: '',
  from_department: '',
  to_department: '',
  transfer_date: '',
  transfer_reason: '',
  notes: '',
  status: 'pending',
};

const TRANSFER_REASONS = [
  { value: 'department_relocation', label: 'Department Relocation' },
  { value: 'asset_maintenance', label: 'Asset Maintenance' },
  { value: 'asset_upgrade', label: 'Asset Upgrade' },
  { value: 'inventory_rebalance', label: 'Inventory Rebalance' },
  { value: 'other', label: 'Other' },
];

export const FormModal = React.memo(
  ({ open, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();

    // Mode identification
    const isEditMode = editId !== undefined && editId !== null && editId !== '';
    // Local State
    const [formData, setFormData] = useState<FormData>(INITIAL_STATE);
    const isApproved = formData.status === 'approved';
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isInitialized, setIsInitialized] = useState(false);

    // API Hooks
    const { data: transferData, isLoading: isFetchingTransfer } =
      useGetAssetTransferByPkid(editId || '', isEditMode && open);
    const { mutate: createTransfer, isPending: isCreatePending } =
      useCreateAssetTransfer();
    const { mutate: updateTransfer, isPending: isUpdatePending } =
      useUpdateAssetTransfer();
    const { mutate: approveTransfer, isPending: isApprovePending } =
      useApproveRequestAssetTransfer();

    // Overall pending state
    const isPending =
      isCreatePending ||
      isUpdatePending ||
      (isEditMode && isFetchingTransfer) ||
      isApprovePending;

    // ============================================================================
    // DATA INITIALIZATION
    // ============================================================================

    // Handle Edit Mode Data Loading
    useEffect(() => {
      if (open && isEditMode && transferData && !isInitialized) {
        setFormData({
          asset_id: String(transferData.asset_id || ''),
          asset_name: transferData.asset_name || '',
          from_department: transferData.from_department || '',
          to_department: transferData.to_department || '',
          transfer_date: transferData.transfer_date
            ? new Date(transferData.transfer_date).toISOString().split('T')[0]
            : '',
          transfer_reason: transferData.transfer_reason || '',
          status: transferData.status || 'pending',
          notes: transferData.notes || '',
        });
        setIsInitialized(true);
      }
    }, [open, isEditMode, transferData, isInitialized]);

    // Handle Create Mode Setup
    useEffect(() => {
      if (open && !isEditMode && !isInitialized) {
        setFormData(INITIAL_STATE);
        setIsInitialized(true);
      }
    }, [open, isEditMode, isInitialized]);

    // Reset when modal closes
    useEffect(() => {
      if (!open) {
        setIsInitialized(false);
        setErrors({});
      }
    }, [open]);

    // ============================================================================
    // CALLBACKS
    // ============================================================================

    const handleInputChange = useCallback(
      (field: keyof FormData, value: string | number | Date) => {
        // Validation during edit: certain fields remain locked
        // Even stricter rule: no changes at all if already approved
        if (isApproved) return;

        if (isEditMode) {
          const lockedFields = ['asset_id', 'from_department'];
          if (lockedFields.includes(field)) return;
        }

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
      [errors, isEditMode, isApproved],
    );

    const validateForm = useCallback((): boolean => {
      const newErrors: Record<string, string> = {};

      if (!formData.asset_id) newErrors.asset_id = t('validation.required');
      if (!formData.from_department)
        newErrors.from_department = t('validation.required');
      if (!formData.to_department)
        newErrors.to_department = t('validation.required');
      if (!formData.transfer_date)
        newErrors.transfer_date = t('validation.required');
      if (!formData.transfer_reason)
        newErrors.transfer_reason = t('validation.required');

      if (
        formData.from_department &&
        formData.to_department &&
        formData.from_department === formData.to_department
      ) {
        newErrors.to_department = t(
          'asset_transfer_item.cannot_transfer_to_same_department',
        );
      }

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) {
        toast.error(t('please_fix_errors'));
        return;
      }

      const payload = {
        asset_id: Number(formData.asset_id),
        from_department: formData.from_department,
        to_department: formData.to_department,
        transfer_date: formData.transfer_date,
        transfer_reason: formData.transfer_reason,
        notes: formData.notes,
      };

      if (isEditMode) {
        updateTransfer(
          { pkid: String(editId), data: payload },
          {
            onSuccess: () => {
              toast.success(t('asset_transfer_item.updated_successfully'));
              onOpenChange(false);
              onSuccess?.();
            },
            onError: (_error: Error) => {
              toast.error(t('update_failed'));
            },
          },
        );
      } else {
        createTransfer(payload, {
          onSuccess: () => {
            toast.success(t('asset_transfer_item.created_successfully'));
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (_error: Error) => {
            toast.error(t('create_failed'));
          },
        });
      }
    }, [
      formData,
      isEditMode,
      editId,
      validateForm,
      createTransfer,
      updateTransfer,
      onOpenChange,
      onSuccess,
      t,
    ]);

    const handleOpenChange = useCallback(
      (openChange: boolean) => {
        onOpenChange(openChange);
      },
      [onOpenChange],
    );

    const handleApprove = useCallback(async () => {
      if (!isEditMode) return;

      approveTransfer(String(editId), {
        onSuccess: () => {
          toast.success(t('asset_transfer_item.approved_successfully'));
          onOpenChange(false);
          onSuccess?.();
        },
        onError: (_error: Error) => {
          // Toast handled in hook
        },
      });
    }, [isEditMode, editId, approveTransfer, onOpenChange, onSuccess, t]);

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {isEditMode
                ? t('asset_transfer_item.edit_transfer')
                : t('asset_transfer_item.new_transfer')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {isEditMode
                ? t('asset_transfer_item.edit_description') ||
                  'Update the details of existing asset transfer'
                : t('asset_transfer_item.new_description') ||
                  'Register a new transfer for an existing asset'}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 h-full relative'>
              {isEditMode && isFetchingTransfer && (
                <div className='absolute inset-0 z-50 flex items-center justify-center bg-white/50 dark:bg-stone-900/50 backdrop-blur-sm'>
                  <Loader2 className='h-8 w-8 animate-spin text-orange-500' />
                </div>
              )}

              <Tabs defaultValue='overview' className='w-full'>
                <TabsList className='grid w-full grid-cols-2 mb-6'>
                  <TabsTrigger value='overview'>{t('overview')}</TabsTrigger>
                  <TabsTrigger value='details'>{t('details')}</TabsTrigger>
                </TabsList>

                <TabsContent
                  value='overview'
                  className='space-y-4 mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300'
                >
                  {/* Asset Selection */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='asset_id'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset.asset_code')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <AssetCombobox
                      value={formData.asset_id || null}
                      onChange={value =>
                        handleInputChange('asset_id', value || '')
                      }
                      onSelectFull={asset => {
                        setFormData(prev => ({
                          ...prev,
                          asset_id: String(asset.id),
                          asset_name: asset.name,
                          from_department: asset.department || '',
                        }));
                        if (errors.asset_id) {
                          setErrors(prev => {
                            const newErrors = { ...prev };
                            delete newErrors.asset_id;
                            delete newErrors.from_department;
                            return newErrors;
                          });
                        }
                      }}
                      disabled={isPending || isEditMode || isApproved}
                      mode='eligibleTransfer'
                      error={!!errors.asset_id}
                    />
                    {errors.asset_id && (
                      <p className='text-xs font-medium text-red-600 mt-1.5 flex items-center italic'>
                        {errors.asset_id}
                      </p>
                    )}
                  </div>

                  {/* Asset Name (Read-only) */}
                  {formData.asset_name && (
                    <div className='space-y-2 animate-in fade-in duration-500'>
                      <Label className='text-sm font-semibold text-stone-700 dark:text-stone-300'>
                        {t('asset.asset_name')}
                      </Label>
                      <Input
                        value={formData.asset_name}
                        disabled
                        className='bg-stone-50 dark:bg-stone-900 border-stone-200 dark:border-stone-800 text-stone-600 dark:text-stone-400 font-medium'
                      />
                    </div>
                  )}

                  {/* Transfer Date */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='transfer_date'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset_transfer_item.transfer_date')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <DatePickerInput
                      value={
                        formData.transfer_date
                          ? new Date(formData.transfer_date)
                          : null
                      }
                      onChange={(date: Date | null) =>
                        handleInputChange(
                          'transfer_date',
                          date ? format(date, 'yyyy-MM-dd') : '',
                        )
                      }
                      placeholder={t('select_date')}
                      disabled={isPending || isApproved}
                      className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 transition-all focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 ${
                        errors.transfer_date
                          ? 'border-red-500 focus:border-red-500 ring-red-500/10'
                          : ''
                      }`}
                    />
                    {errors.transfer_date && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                        {errors.transfer_date}
                      </p>
                    )}
                  </div>

                  {/* From Department */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='with-hint-from'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset_transfer_item.from_department')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='with-hint-from'
                      value={formData.from_department}
                      onChange={e =>
                        handleInputChange('from_department', e.target.value)
                      }
                      placeholder='e.g. Information Technology'
                      disabled={
                        isPending ||
                        isEditMode ||
                        isApproved ||
                        !!formData.asset_id
                      }
                      className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 transition-colors ${
                        errors.from_department
                          ? 'border-red-500 focus:border-red-500'
                          : ''
                      }`}
                    />
                    {errors.from_department && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                        {errors.from_department}
                      </p>
                    )}
                  </div>

                  {/* To Department */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='with-hint-to'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset_transfer_item.to_department')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id='with-hint-to'
                      value={formData.to_department}
                      onChange={e =>
                        handleInputChange('to_department', e.target.value)
                      }
                      placeholder='e.g. Human Resources'
                      disabled={isPending || isApproved}
                      className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 transition-colors ${
                        errors.to_department
                          ? 'border-red-500 focus:border-red-500'
                          : ''
                      }`}
                    />
                    {errors.to_department && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                        {errors.to_department}
                      </p>
                    )}
                  </div>
                </TabsContent>

                <TabsContent
                  value='details'
                  className='space-y-4 mt-6 animate-in fade-in slide-in-from-bottom-2 duration-300'
                >
                  {/* Transfer Reason */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='transfer_reason'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset_transfer_item.transfer_reason')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <Select
                      value={formData.transfer_reason}
                      onValueChange={value =>
                        handleInputChange('transfer_reason', value)
                      }
                      disabled={isPending || isApproved}
                    >
                      <SelectTrigger
                        id='transfer_reason'
                        className={`h-11 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 transition-all focus:ring-2 focus:ring-orange-500/10 focus:border-orange-500 outline-none text-stone-900 dark:text-stone-100 font-medium ${
                          errors.transfer_reason
                            ? 'border-red-500 focus:border-red-500'
                            : ''
                        }`}
                      >
                        <SelectValue placeholder={t('select')} />
                      </SelectTrigger>
                      <SelectContent className='bg-white dark:bg-stone-900 border-stone-200 dark:border-stone-800'>
                        {TRANSFER_REASONS.map((reason, index) => (
                          <SelectItem
                            key={`${reason.value}-${index}`}
                            value={reason.value}
                          >
                            {reason.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    {errors.transfer_reason && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400 italic'>
                        {errors.transfer_reason}
                      </p>
                    )}
                  </div>

                  {/* Notes */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='notes'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('notes')}
                    </Label>
                    <Textarea
                      id='notes'
                      value={formData.notes}
                      onChange={e => handleInputChange('notes', e.target.value)}
                      disabled={isPending || isApproved}
                      placeholder={
                        t('notes_placeholder') ||
                        'Enter additional details about the transfer...'
                      }
                      className='flex min-h-[100px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
                    />
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </ScrollArea>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <div className='flex items-center gap-2'>
              {isEditMode && formData.status === 'pending' && (
                <Button
                  onClick={handleApprove}
                  disabled={isPending}
                  className='h-10 px-6 bg-[var(--true-bool)] hover:brightness-110 text-white font-semibold shadow-md active:transform active:scale-95 transition-all flex items-center gap-2'
                >
                  {isApprovePending ? (
                    <Loader2 className='h-4 w-4 animate-spin' />
                  ) : (
                    <CheckCircle className='h-4 w-4' />
                  )}
                  {t('approve')}
                </Button>
              )}
            </div>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                onClick={() => handleOpenChange(false)}
                disabled={isPending}
                className='h-10 px-6'
              >
                {t('cancel')}
              </Button>
              {!isApproved && (
                <Button
                  onClick={handleSubmit}
                  disabled={isPending}
                  className='kop-btn kop-btn-primary'
                >
                  {isPending && !isApprovePending ? (
                    <Loader2 className='h-4 w-4 animate-spin mr-2' />
                  ) : isEditMode ? (
                    t('save_changes')
                  ) : (
                    t('create')
                  )}
                </Button>
              )}
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
