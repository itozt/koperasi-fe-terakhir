import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateAssetDepreciationType } from '@/hooks/fixed_asset/asset_depreciation_type/useCreateAssetDepreciationType';
import { useGetAssetDepreciationTypeByPkid } from '@/hooks/fixed_asset/asset_depreciation_type/useGetAssetDepreciationTypeByPkid';
import { useUpdateAssetDepreciationType } from '@/hooks/fixed_asset/asset_depreciation_type/useUpdateAssetDepreciationType';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';

interface FormModalProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  editId?: number | string;
  onSuccess?: () => void;
}

interface FormData {
  depreciation_type_code: string;
  depreciation_type_name: string;
  description?: string;
}

const INITIAL_STATE: FormData = {
  depreciation_type_code: '',
  depreciation_type_name: '',
  description: '',
};

export const FormModal = React.memo(
  ({ isOpen, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();
    const sessionKey = useMemo(
      () => `depreciation-type-form-${editId || 'new'}`,
      [editId],
    );
    const [formData, setFormData] = useSessionStorage<FormData>(
      sessionKey,
      INITIAL_STATE,
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: depreciationTypeData } = useGetAssetDepreciationTypeByPkid(
      editId || '',
      !!editId,
    );

    const { mutate: createDepreciationType, isPending: isCreatePending } =
      useCreateAssetDepreciationType();
    const { mutate: updateDepreciationType, isPending: isUpdatePending } =
      useUpdateAssetDepreciationType();

    const isPending = isCreatePending || isUpdatePending;

    useEffect(() => {
      if (editId && depreciationTypeData) {
        setFormData({
          depreciation_type_code:
            depreciationTypeData.depreciation_type_code || '',
          depreciation_type_name:
            depreciationTypeData.depreciation_type_name || '',
          description: depreciationTypeData.description || '',
        });
      }
    }, [editId, depreciationTypeData, setFormData]);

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

      if (!formData.depreciation_type_code)
        newErrors.depreciation_type_code = t('validation.required');
      if (!formData.depreciation_type_name)
        newErrors.depreciation_type_name = t('validation.required');

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) return;

      const payload = {
        depreciation_type_code: formData.depreciation_type_code,
        depreciation_type_name: formData.depreciation_type_name,
        description: formData.description,
      };

      if (editId) {
        updateDepreciationType(
          { pkid: editId, data: payload },
          {
            onSuccess: () => {
              toast.success(t('success.updated'));
              sessionStorage.removeItem(sessionKey);
              setFormData(INITIAL_STATE);
              onOpenChange(false);
              onSuccess?.();
            },
            onError: (_error: Error) => {
              toast.error(t('error.update_failed'));
            },
          },
        );
      } else {
        createDepreciationType(payload, {
          onSuccess: () => {
            toast.success(t('success.created'));
            sessionStorage.removeItem(sessionKey);
            setFormData(INITIAL_STATE);
            onOpenChange(false);
            onSuccess?.();
          },
          onError: (_error: Error) => {
            toast.error(t('error.create_failed'));
          },
        });
      }
    }, [
      formData,
      editId,
      validateForm,
      createDepreciationType,
      updateDepreciationType,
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

    return (
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogContent className='max-w-2xl'>
          <DialogHeader>
            <DialogTitle>
              {editId
                ? t('asset_depreciation_type.edit_depreciation_type')
                : t('asset_depreciation_type.new_depreciation_type')}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className='h-[300px] w-full pr-4'>
            <div className='space-y-4'>
              {/* Depreciation Type Code */}
              <div className='space-y-2'>
                <Label htmlFor='depreciation_type_code'>
                  {t('asset_depreciation_type.depreciation_type_code')} *
                </Label>
                <Input
                  id='depreciation_type_code'
                  value={formData.depreciation_type_code}
                  onChange={e =>
                    handleInputChange('depreciation_type_code', e.target.value)
                  }
                  disabled={isPending || !!editId}
                  placeholder='e.g., DT-001'
                  className={
                    errors.depreciation_type_code ? 'border-red-500' : ''
                  }
                />
                {errors.depreciation_type_code && (
                  <p className='text-sm text-red-600'>
                    {errors.depreciation_type_code}
                  </p>
                )}
              </div>

              {/* Depreciation Type Name */}
              <div className='space-y-2'>
                <Label htmlFor='depreciation_type_name'>
                  {t('asset_depreciation_type.depreciation_type_name')} *
                </Label>
                <Input
                  id='depreciation_type_name'
                  value={formData.depreciation_type_name}
                  onChange={e =>
                    handleInputChange('depreciation_type_name', e.target.value)
                  }
                  disabled={isPending}
                  placeholder={t(
                    'asset_depreciation_type.depreciation_type_name',
                  )}
                  className={
                    errors.depreciation_type_name ? 'border-red-500' : ''
                  }
                />
                {errors.depreciation_type_name && (
                  <p className='text-sm text-red-600'>
                    {errors.depreciation_type_name}
                  </p>
                )}
              </div>

              {/* Description */}
              <div className='space-y-2'>
                <Label htmlFor='description'>{t('common.description')}</Label>
                <Input
                  id='description'
                  value={formData.description}
                  onChange={e =>
                    handleInputChange('description', e.target.value)
                  }
                  disabled={isPending}
                  placeholder={t('common.description')}
                />
              </div>
            </div>
          </ScrollArea>

          <div className='flex justify-end gap-2 mt-4'>
            <Button
              variant='outline'
              onClick={() => handleOpenChange(false)}
              disabled={isPending}
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={isPending}
              className='kop-btn kop-btn-primary'
            >
              {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
              {editId ? t('common.update') : t('common.create')}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    );
  },
);

FormModal.displayName = 'FormModal';
