import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateAssetCategory } from '@/hooks/fixed_asset/asset_category/useCreateAssetCategory';
import { useGetAssetCategoryByPkid } from '@/hooks/fixed_asset/asset_category/useGetAssetCategoryByPkid';
import { useUpdateAssetCategory } from '@/hooks/fixed_asset/asset_category/useUpdateAssetCategory';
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

import { AssetCategoryProperty } from '@/helpers/utils/fixed_asset/asset_category';

interface FormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: string | number | null;
  onSuccess?: () => void;
}

interface FormData {
  name: string;
}

const INITIAL_STATE: FormData = {
  name: '',
};

export const FormModal = React.memo(
  ({ open, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();
    const isEditMode = !!editId;

    const sessionKey = useMemo(
      () => `asset-category-form-${editId || 'new'}`,
      [editId],
    );
    const [formData, setFormData] = useSessionStorage<FormData>(
      sessionKey,
      INITIAL_STATE,
    );
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isInitialized, setIsInitialized] = useState(false);

    const { data: categoryData, isLoading: isFetching } =
      useGetAssetCategoryByPkid(editId || '', open && !!editId);

    const { mutate: createCategory, isPending: isCreatePending } =
      useCreateAssetCategory();
    const { mutate: updateCategory, isPending: isUpdatePending } =
      useUpdateAssetCategory();

    const isPending = isCreatePending || isUpdatePending;

    // Initialize form with fetched data
    useEffect(() => {
      if (open && !isInitialized && editId && categoryData) {
        setFormData({
          name: categoryData.name || '',
        });
        setIsInitialized(true);
      }
    }, [open, editId, categoryData, isInitialized, setFormData]);

    // Reset form when modal closes
    useEffect(() => {
      if (!open) {
        setIsInitialized(false);
        setErrors({});
      }
    }, [open]);

    const handleInputChange = useCallback(
      (field: keyof FormData, value: string) => {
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

      if (!formData.name)
        newErrors.name = t('asset_category.category_name_required');

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleOpenChange = useCallback(
      (newOpen: boolean) => {
        if (!newOpen) {
          setErrors({});
        }
        onOpenChange(newOpen);
      },
      [onOpenChange],
    );

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) return;

      const payload: AssetCategoryProperty = {
        category_code: formData.name.toUpperCase().replace(/\s+/g, '_'),
        category_name: formData.name,
        name: formData.name,
      };

      if (editId) {
        updateCategory(
          { pkid: editId as string, data: payload },
          {
            onSuccess: () => {
              toast.success(t('asset_category.updated_successfully'));
              sessionStorage.removeItem(sessionKey);
              setFormData(INITIAL_STATE);
              handleOpenChange(false);
              onSuccess?.();
            },
            onError: () => {
              toast.error(t('asset_category.update_failed'));
            },
          },
        );
      } else {
        createCategory(payload, {
          onSuccess: () => {
            toast.success(t('asset_category.created_successfully'));
            sessionStorage.removeItem(sessionKey);
            setFormData(INITIAL_STATE);
            handleOpenChange(false);
            onSuccess?.();
          },
          onError: () => {
            toast.error(t('asset_category.create_failed'));
          },
        });
      }
    }, [
      formData,
      editId,
      validateForm,
      createCategory,
      updateCategory,
      handleOpenChange,
      onSuccess,
      sessionKey,
      setFormData,
      t,
    ]);

    return (
      <Dialog open={open} onOpenChange={handleOpenChange}>
        <DialogContent className='max-w-2xl max-h-[90vh] flex flex-col p-0 overflow-hidden bg-panel border border-stroke shadow-2xl rounded-xl'>
          <DialogHeader className='px-4 py-3 border-b border-stroke'>
            <DialogTitle className='text-lg font-semibold text-font-teks-tebal'>
              {isEditMode
                ? t('asset_category.edit_category')
                : t('asset_category.new_category')}
            </DialogTitle>
            <DialogDescription className='text-sm text-font-teks-tipis mt-1'>
              {isEditMode
                ? t('asset_category.edit_description_modal')
                : t('asset_category.create_description_modal')}
            </DialogDescription>
          </DialogHeader>

          <ScrollArea className='flex-1 w-full'>
            <div className='p-6 h-full'>
              {isFetching ? (
                <div className='flex items-center justify-center p-12'>
                  <Loader2 className='h-8 w-8 animate-spin text-orange-500' />
                </div>
              ) : (
                <div className='grid grid-cols-1 gap-y-5'>
                  {/* Category Name */}
                  <div className='space-y-2'>
                    <Label
                      htmlFor='name'
                      className='text-sm font-semibold text-stone-700 dark:text-stone-300'
                    >
                      {t('asset_category.category_name')}
                      <span className='text-red-500 ml-1'>*</span>
                    </Label>
                    <Input
                      id='name'
                      value={formData.name}
                      onChange={e => handleInputChange('name', e.target.value)}
                      disabled={isPending || isFetching}
                      placeholder={t('asset_category.category_name')}
                      className={`h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-stone-900 dark:text-stone-100 placeholder:text-stone-400 focus:border-orange-400 focus:ring-orange-200 dark:focus:ring-orange-900/30 transition-colors ${
                        errors.name ? 'border-red-500 focus:border-red-500' : ''
                      }`}
                    />
                    {errors.name && (
                      <p className='text-xs font-medium text-red-600 dark:text-red-400'>
                        {errors.name}
                      </p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>

          <DialogFooter className='px-4 py-3 border-t border-stroke gap-3'>
            <Button
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isPending || isFetching}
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
              {editId ? t('update') : t('create')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
