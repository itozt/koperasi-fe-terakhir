'use client';

import { Package, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { useCreateUnit } from '@/hooks/inventory/master_data/unit/useCreateUnit';
import { useGetUnitByPkid } from '@/hooks/inventory/master_data/unit/useGetUnitByPkid';
import { useUpdateUnit } from '@/hooks/inventory/master_data/unit/useUpdateUnit';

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
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import {
  UnitCategory,
  UnitCreatePayload,
  UnitInitialState,
  UnitProperty,
  UnitUpdatePayload,
} from '@/helpers/utils/inventory/master_data/unit/unit';

interface IModalRegisterUnitProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalUnit = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterUnitProps) => {
  const { t } = useTranslation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  // Local State
  const [form, setForm] = useState<UnitProperty>(UnitInitialState);
  const [errors, setErrors] = useState<
    Partial<Record<keyof UnitProperty, boolean>>
  >({});

  // Confirmation States
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  // Mutations
  const { mutateAsync: createUnit, isPending: isCreating } = useCreateUnit();
  const { mutateAsync: updateUnit, isPending: isUpdating } = useUpdateUnit();

  // Fetch Detail
  const {
    data: UnitDetail,
    isLoading: isLoadingDetail,
    refetch: refetchDetail,
  } = useGetUnitByPkid(pkid);

  // Sync Data on Open
  useEffect(() => {
    if (pkid && modalEdit && !isLoadingDetail) {
      refetchDetail();
      if (UnitDetail) {
        setForm({
          ...UnitDetail,
          conversion_factor:
            UnitDetail.conversion_factor !== undefined &&
            UnitDetail.conversion_factor !== null
              ? Number(UnitDetail.conversion_factor)
              : 1,
          status: UnitDetail.status ?? true,
        });
      }
    }
  }, [pkid, modalEdit, UnitDetail, isLoadingDetail, refetchDetail]);

  useEffect(() => {
    if (modal && !modalEdit) {
      setForm(UnitInitialState);
    }
  }, [modal, modalEdit]);

  const isOpen = modal || modalEdit;
  const isPending = isCreating || isUpdating;

  // Handlers
  const handleOnChange = (
    value: string | number | boolean | null,
    key: keyof UnitProperty,
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
    // Clear error when user types
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: false }));
    }
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof UnitProperty, boolean>> = {};
    let isValid = true;

    const requiredFields: (keyof UnitProperty)[] = [
      'code',
      'name',
      'symbol',
      'category',
    ];

    requiredFields.forEach(field => {
      if (!form[field]) {
        newErrors[field] = true;
        isValid = false;
      }
    });

    setErrors(newErrors);
    return isValid;
  };

  const handleClose = () => {
    const isEditing = modalEdit && UnitDetail;
    const baseForm = isEditing
      ? {
          ...UnitDetail,
          conversion_factor:
            UnitDetail.conversion_factor !== undefined &&
            UnitDetail.conversion_factor !== null
              ? Number(UnitDetail.conversion_factor)
              : 1,
          status: UnitDetail.status ?? true,
        }
      : UnitInitialState;

    if (JSON.stringify(form) !== JSON.stringify(baseForm)) {
      setConfirmDiscardOpen(true);
    } else {
      resetAndClose();
    }
  };

  const resetAndClose = () => {
    setForm(UnitInitialState);
    setErrors({});
    if (modalEdit) setModalEdit(false);
    if (modal) setModal(false);
  };

  const handleSaveClick = () => {
    if (validate()) {
      setConfirmSaveOpen(true);
    } else {
      toast.error(
        t('fill_mandatory_fields') || 'Please fill in all mandatory fields.',
      );
    }
  };

  const handleCreate = async (formData: UnitProperty) => {
    const payload: UnitCreatePayload = {
      code: formData.code,
      name: formData.name,
      description: formData.description || '',
      symbol: formData.symbol,
      conversion_factor: Number(formData.conversion_factor) || 1,
      base_unit: Boolean(formData.base_unit),
      category: formData.category,
      status: formData.status ?? true,
    };
    await createUnit(payload);
    toast.success(t('unit_save_success'));
  };

  const handleUpdate = async (formData: UnitProperty) => {
    const payload: UnitUpdatePayload = {
      code: formData.code,
      name: formData.name,
      description: formData.description || '',
      symbol: formData.symbol,
      conversion_factor: Number(formData.conversion_factor) || 1,
      base_unit: Boolean(formData.base_unit),
      category: formData.category,
      status: formData.status ?? true,
    };
    await updateUnit({ pkid: pkid as number, data: payload });
    toast.success(t('unit_update_success'));
  };

  const performSave = async () => {
    try {
      if (modalEdit) {
        await handleUpdate(form);
      } else {
        await handleCreate(form);
      }

      refetch();
      resetAndClose();
    } catch (error) {
      toast.error(t('unit_save_failed') + ': ' + error);
    } finally {
      setConfirmSaveOpen(false);
    }
  };

  const categoryOptions = Object.values(UnitCategory);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={open => !open && handleClose()}>
        <DialogContent className='max-w-2xl max-h-[85vh] p-0 overflow-hidden gap-0 border-0 shadow-xl flex flex-col'>
          {/* Header */}
          <DialogHeader className='px-6 py-5 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] flex flex-row items-center justify-between space-y-0 shrink-0'>
            <div className='flex items-center gap-4'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)]/10 border border-[var(--add-save-button)]/20'>
                <Package className='h-6 w-6 text-[var(--add-save-button)]' />
              </div>
              <div className='flex flex-col gap-0.5'>
                <DialogTitle className='text-xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
                  {modalEdit ? t('unit_edit_title') : t('unit_create_title')}
                </DialogTitle>
                <p className='text-sm font-medium text-[var(--font-teks-tipis)]'>
                  {modalEdit ? t('unit_edit_desc') : t('unit_create_desc')}
                </p>
              </div>
            </div>
          </DialogHeader>

          {/* Body */}
          <div className='p-6 space-y-6 bg-[var(--color-background-panel)] flex-1 overflow-y-auto'>
            {/* Primary Info Group */}
            <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
              {/* Code */}
              <div className='space-y-2'>
                <Label
                  htmlFor='code'
                  className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                >
                  {t('unit_code')}{' '}
                  <span className='text-red-600 dark:text-red-500'>*</span>
                </Label>
                <Input
                  id='code'
                  placeholder={t('unit_code_placeholder')}
                  value={form.code || ''}
                  onChange={e => handleOnChange(e.target.value, 'code')}
                  disabled={modalEdit || isPending}
                  className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.code ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                />
                {errors.code && (
                  <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                    {t('unit_code_required')}
                  </p>
                )}
              </div>

              {/* Name */}
              <div className='space-y-2'>
                <Label
                  htmlFor='name'
                  className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                >
                  {t('unit_name')}{' '}
                  <span className='text-red-600 dark:text-red-500'>*</span>
                </Label>
                <Input
                  id='name'
                  placeholder={t('unit_name_placeholder')}
                  value={form.name || ''}
                  onChange={e => handleOnChange(e.target.value, 'name')}
                  disabled={isPending}
                  className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.name ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                />
                {errors.name && (
                  <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                    {t('unit_name_required')}
                  </p>
                )}
              </div>
            </div>

            {/* Description */}
            <div className='space-y-2'>
              <Label
                htmlFor='description'
                className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
              >
                {t('unit_description')}
              </Label>
              <Textarea
                id='description'
                placeholder={t('unit_description_placeholder')}
                value={form.description || ''}
                onChange={e => handleOnChange(e.target.value, 'description')}
                disabled={isPending}
                rows={3}
                className='flex min-h-[80px] w-full rounded-md border border-[var(--garis-tabel-stroke-button)] bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] focus-visible:border-[var(--add-save-button)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-[var(--add-save-button)] disabled:cursor-not-allowed disabled:opacity-50'
              />
            </div>

            {/* Dimensional Info Section */}
            <div className='rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-5'>
              <div className='mb-4 flex items-center gap-2'>
                <span className='h-px flex-1 bg-[var(--garis-tabel-stroke-button)]'></span>
                <span className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-tipis)]'>
                  {t('unit_properties')}
                </span>
                <span className='h-px flex-1 bg-[var(--garis-tabel-stroke-button)]'></span>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5'>
                {/* Symbol */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='symbol'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('unit_symbol')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  <Input
                    id='symbol'
                    placeholder={t('unit_symbol_placeholder')}
                    value={form.symbol || ''}
                    onChange={e => handleOnChange(e.target.value, 'symbol')}
                    disabled={isPending}
                    className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.symbol ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                  />
                  {errors.symbol && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('unit_symbol_required')}
                    </p>
                  )}
                </div>

                {/* Category */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='category'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('unit_category')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  <Select
                    value={form.category || ''}
                    onValueChange={val => handleOnChange(val, 'category')}
                    disabled={isPending}
                  >
                    <SelectTrigger
                      className={`h-11 font-medium text-[var(--font-teks-tebal)] border-[var(--garis-tabel-stroke-button)] focus:ring-[var(--add-save-button)] ${errors.category ? 'border-red-500 ring-red-500' : ''}`}
                    >
                      <SelectValue
                        placeholder={t('unit_category_placeholder')}
                        className='placeholder:text-[var(--font-teks-tipis)]'
                      />
                    </SelectTrigger>
                    <SelectContent className='bg-[var(--color-background-panel)] border-[var(--garis-tabel-stroke-button)]'>
                      {categoryOptions.map(option => (
                        <SelectItem
                          key={option}
                          value={option}
                          className='text-[var(--font-teks-standar)] focus:bg-[var(--add-save-button)]/10 focus:text-[var(--add-save-button)] cursor-pointer font-medium'
                        >
                          {t(`unit_category_${option.toLowerCase()}`)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.category && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('unit_category_required')}
                    </p>
                  )}
                </div>

                {/* Conversion Factor */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='conversion_factor'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('unit_conversion_factor')}
                  </Label>
                  <Input
                    id='conversion_factor'
                    type='number'
                    placeholder={t('unit_conversion_factor_placeholder')}
                    value={form.conversion_factor ?? ''}
                    onChange={e =>
                      handleOnChange(e.target.value, 'conversion_factor')
                    }
                    disabled={isPending}
                    className='h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)]'
                  />
                </div>

                {/* Base Unit Toggle */}
                <div className='flex items-end'>
                  <div className='flex w-full items-center justify-between rounded-lg border border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] p-3 shadow-sm transition-colors hover:border-[var(--add-save-button)]/30'>
                    <Label
                      htmlFor='base_unit'
                      className='flex flex-col gap-1 cursor-pointer'
                    >
                      <span className='font-bold text-sm text-[var(--font-teks-tebal)]'>
                        {t('unit_base_unit')}
                      </span>
                      <span className='text-xs text-[var(--font-teks-tipis)] font-normal'>
                        {t('unit_base_unit_desc')}
                      </span>
                    </Label>
                    <Switch
                      id='base_unit'
                      checked={form.base_unit || false}
                      onCheckedChange={checked =>
                        handleOnChange(checked, 'base_unit')
                      }
                      disabled={isPending}
                      className='data-[state=checked]:bg-[var(--add-save-button)]'
                    />
                  </div>
                </div>

                {/* Status Toggle */}
                <div className='flex items-end'>
                  <div className='flex w-full items-center justify-between rounded-lg border border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] p-3 shadow-sm transition-colors hover:border-[var(--add-save-button)]/30'>
                    <Label
                      htmlFor='status'
                      className='flex flex-col gap-1 cursor-pointer'
                    >
                      <span className='font-bold text-sm text-[var(--font-teks-tebal)]'>
                        {t('status')}
                      </span>
                      <span className='text-xs text-[var(--font-teks-tipis)] font-normal'>
                        {t('unit_status_desc') || 'Enable or disable this unit'}
                      </span>
                    </Label>
                    <Switch
                      id='status'
                      checked={form.status ?? true}
                      onCheckedChange={checked =>
                        handleOnChange(checked, 'status')
                      }
                      disabled={isPending}
                      className='data-[state=checked]:bg-[var(--add-save-button)]'
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <DialogFooter className='p-6 pt-5 border-t border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)]'>
            <Button
              variant='outline'
              onClick={handleClose}
              disabled={isPending}
              className='h-11 px-8 font-bold text-[var(--font-teks-standar)] border border-[var(--garis-tabel-stroke-button)] hover:bg-[var(--color-background-panel)] hover:border-[var(--garis-tabel-stroke-button)] hover:shadow-sm transition-all'
            >
              {t('cancel')}
            </Button>
            <Button
              onClick={handleSaveClick}
              disabled={isPending}
              className='h-11 px-8 bg-[var(--add-save-button)] hover:brightness-110 active:brightness-90 font-bold shadow-sm text-white transition-all'
            >
              {isPending ? (
                <div className='flex items-center gap-2'>
                  <span className='h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent' />
                  <span>{t('saving')}...</span>
                </div>
              ) : (
                <div className='flex items-center gap-2'>
                  <Save className='h-4 w-4' />
                  <span>{t('save_changes') || 'Save Changes'}</span>
                </div>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Discard Confirmation */}
      <AlertDialog
        open={confirmDiscardOpen}
        onOpenChange={setConfirmDiscardOpen}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-[var(--font-teks-tebal)]'>
              {t('unit_discard_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className='text-[var(--font-teks-standar)]'>
              {t('unit_discard_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className='font-semibold text-[var(--font-teks-standar)] border border-[var(--garis-tabel-stroke-button)]'>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={resetAndClose}
              className='bg-[var(--hapus-button-pos)] hover:brightness-110 text-white font-bold'
            >
              {t('unit_discard_confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Save Confirmation */}
      <AlertDialog open={confirmSaveOpen} onOpenChange={setConfirmSaveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-[var(--font-teks-tebal)]'>
              {t('unit_save_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className='text-[var(--font-teks-standar)]'>
              {t('unit_save_confirm_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className='font-semibold text-[var(--font-teks-standar)] border border-[var(--garis-tabel-stroke-button)]'>
              {t('cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={performSave}
              className='bg-[var(--add-save-button)] hover:brightness-110 text-white font-bold'
            >
              {t('unit_save_confirm_btn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ModalUnit;
