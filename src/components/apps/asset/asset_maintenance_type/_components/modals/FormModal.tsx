import { Loader2 } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useCreateAssetMaintenanceType } from '@/hooks/fixed_asset/asset_maintenance_type/useCreateAssetMaintenanceType';
import { useGetAssetMaintenanceTypeByPkid } from '@/hooks/fixed_asset/asset_maintenance_type/useGetAssetMaintenanceTypeByPkid';
import { useUpdateAssetMaintenanceType } from '@/hooks/fixed_asset/asset_maintenance_type/useUpdateAssetMaintenanceType';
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
  maintenance_type_code: string;
  maintenance_type_name: string;
  description?: string;
}

const INITIAL_STATE: FormData = {
  maintenance_type_code: '',
  maintenance_type_name: '',
  description: '',
};

export const FormModal = React.memo(
  ({ isOpen, onOpenChange, editId, onSuccess }: FormModalProps) => {
    const { t } = useTranslation();
    const sessionKey = useMemo(
      () => `maintenance-type-form-${editId || 'new'}`,
      [editId],
    );
    const [formData, setFormData] = useSessionStorage<FormData>(
      sessionKey,
      INITIAL_STATE,
    );
    const [errors, setErrors] = useState<Record<string, string>>({});

    const { data: maintenanceTypeData } = useGetAssetMaintenanceTypeByPkid(
      editId || '',
      !!editId,
    );

    const { mutate: createMaintenanceType, isPending: isCreatePending } =
      useCreateAssetMaintenanceType();
    const { mutate: updateMaintenanceType, isPending: isUpdatePending } =
      useUpdateAssetMaintenanceType();

    const isPending = isCreatePending || isUpdatePending;

    useEffect(() => {
      if (editId && maintenanceTypeData) {
        setFormData({
          maintenance_type_code:
            maintenanceTypeData.maintenance_type_code || '',
          maintenance_type_name:
            maintenanceTypeData.maintenance_type_name || '',
          description: maintenanceTypeData.description || '',
        });
      }
    }, [editId, maintenanceTypeData, setFormData]);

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

      if (!formData.maintenance_type_code)
        newErrors.maintenance_type_code = t('validation.required');
      if (!formData.maintenance_type_name)
        newErrors.maintenance_type_name = t('validation.required');

      setErrors(newErrors);
      return Object.keys(newErrors).length === 0;
    }, [formData, t]);

    const handleSubmit = useCallback(async () => {
      if (!validateForm()) return;

      const payload = {
        maintenance_type_code: formData.maintenance_type_code,
        maintenance_type_name: formData.maintenance_type_name,
        description: formData.description,
      };

      if (editId) {
        updateMaintenanceType(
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
        createMaintenanceType(payload, {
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
      createMaintenanceType,
      editId,
      formData,
      onOpenChange,
      onSuccess,
      sessionKey,
      setFormData,
      t,
      updateMaintenanceType,
      validateForm,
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
                ? t('asset_maintenance_type.edit_maintenance_type')
                : t('asset_maintenance_type.new_maintenance_type')}
            </DialogTitle>
          </DialogHeader>

          <ScrollArea className='h-[300px] w-full pr-4'>
            <div className='space-y-4'>
              {/* Maintenance Type Code */}
              <div className='space-y-2'>
                <Label htmlFor='maintenance_type_code'>
                  {t('asset_maintenance_type.maintenance_type_code')} *
                </Label>
                <Input
                  id='maintenance_type_code'
                  value={formData.maintenance_type_code}
                  onChange={e =>
                    handleInputChange('maintenance_type_code', e.target.value)
                  }
                  disabled={isPending || !!editId}
                  placeholder='e.g., MT-001'
                  className={
                    errors.maintenance_type_code ? 'border-red-500' : ''
                  }
                />
                {errors.maintenance_type_code && (
                  <p className='text-sm text-red-600'>
                    {errors.maintenance_type_code}
                  </p>
                )}
              </div>

              {/* Maintenance Type Name */}
              <div className='space-y-2'>
                <Label htmlFor='maintenance_type_name'>
                  {t('asset_maintenance_type.maintenance_type_name')} *
                </Label>
                <Input
                  id='maintenance_type_name'
                  value={formData.maintenance_type_name}
                  onChange={e =>
                    handleInputChange('maintenance_type_name', e.target.value)
                  }
                  disabled={isPending}
                  placeholder={t(
                    'asset_maintenance_type.maintenance_type_name',
                  )}
                  className={
                    errors.maintenance_type_name ? 'border-red-500' : ''
                  }
                />
                {errors.maintenance_type_name && (
                  <p className='text-sm text-red-600'>
                    {errors.maintenance_type_name}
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
