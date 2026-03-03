'use client';

import { Building2, Save } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { useGetAllProvinceInIndonesia } from '@/hooks/general_system/location/useGetAllProvinceInIndonesia';
import { useCreateWarehouse } from '@/hooks/inventory/master_data/warehouse/useCreateWarehouse';
import { useGetWarehouseByPkid } from '@/hooks/inventory/master_data/warehouse/useGetWarehouseByPkid';
import { useUpdateWarehouse } from '@/hooks/inventory/master_data/warehouse/useUpdateWarehouse';

import { CityCombobox } from '@/components/commons/location/CityCombobox';
import { CountryCombobox } from '@/components/commons/location/CountryCombobox';
import { PhoneNumberCombobox } from '@/components/commons/location/PhoneNumberCombobox';
import { ProvinceCombobox } from '@/components/commons/location/ProvinceCombobox';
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
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import { placeholders } from '@/constant/common_placeholder';
import { countriesCode } from '@/constant/countries-code';
import {
  WarehouseInitialState,
  WarehouseProperty,
} from '@/helpers/utils/inventory/master_data/warehouse/warehouse';

interface IModalRegisterWarehouseProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalWarehouse = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterWarehouseProps) => {
  const { t } = useTranslation();
  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  // Local State
  const [form, setForm] = useState<WarehouseProperty>(WarehouseInitialState);
  const [errors, setErrors] = useState<
    Partial<Record<keyof WarehouseProperty, boolean>>
  >({});
  const [selectedProvince, setSelectedProvince] = useState<number | null>(null);

  // Confirmation States
  const [confirmDiscardOpen, setConfirmDiscardOpen] = useState(false);
  const [confirmSaveOpen, setConfirmSaveOpen] = useState(false);

  // Mutations
  const { mutateAsync: createWarehouse, isPending: isCreating } =
    useCreateWarehouse();
  const { mutateAsync: updateWarehouse, isPending: isUpdating } =
    useUpdateWarehouse();

  // Fetch Detail
  const {
    data: WarehouseDetail,
    isLoading: isLoadingDetail,
    refetch: refetchDetail,
  } = useGetWarehouseByPkid(pkid, modalEdit && !!pkid);

  // Get province data
  const { data: listProvinceInIndonesia } = useGetAllProvinceInIndonesia();

  // Sync Data on Open
  useEffect(() => {
    if (pkid && modalEdit && !isLoadingDetail) {
      refetchDetail();
      if (WarehouseDetail) {
        setForm(WarehouseDetail);

        // Set selected province if Indonesia
        if (WarehouseDetail.country === 'Indonesia') {
          const selectedProv = listProvinceInIndonesia?.find(
            (item: { nama_provinsi: string }) =>
              item.nama_provinsi === WarehouseDetail.state,
          );
          setSelectedProvince(selectedProv ? selectedProv.kode_provinsi : null);
        }
      }
    } else if (!modalEdit) {
      // Default state with Indonesia phone code if country is Indonesia
      const defaultState = { ...WarehouseInitialState };
      if (defaultState.country === 'Indonesia') {
        const indoCode = countriesCode.find(c => c.label === 'Indonesia');
        if (indoCode) {
          defaultState.contact_number = `${indoCode.value}-`;
        }
      }
      setForm(defaultState);
      setSelectedProvince(null);
    }
  }, [
    pkid,
    modalEdit,
    WarehouseDetail,
    isLoadingDetail,
    refetchDetail,
    listProvinceInIndonesia,
  ]);

  const isOpen = modal || modalEdit;
  const isPending = isCreating || isUpdating;

  // Handlers
  const handleOnChange = (
    value: string | number | boolean | null,
    key: keyof WarehouseProperty,
    provinceCode?: number,
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));

    // Clear error when user types
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: false }));
    }

    // Handle country change
    if (key === 'country') {
      if (value !== 'Indonesia') {
        setForm(prev => ({ ...prev, state: null, city: null }));
        setSelectedProvince(null);
      }

      // Sync phone number country code
      const selectedCountry = countriesCode.find(c => c.label === value);
      if (selectedCountry) {
        const currentNumber = form.contact_number || '';
        const existingCode = countriesCode.find(c =>
          currentNumber.startsWith(c.value),
        );

        // Extract suffix
        const existingSuffix = existingCode
          ? currentNumber
              .replace(existingCode.value + '-', '')
              .replace(existingCode.value, '')
          : currentNumber;

        setForm(prev => ({
          ...prev,
          contact_number: `${selectedCountry.value}-${existingSuffix}`,
        }));
      }
    }

    // Handle province change
    if (key === 'state') {
      setSelectedProvince(provinceCode ?? null);
      setForm(prev => ({ ...prev, city: null }));
    }
  };

  const validate = () => {
    const newErrors: Partial<Record<keyof WarehouseProperty, boolean>> = {};
    let isValid = true;

    const requiredFields: (keyof WarehouseProperty)[] = [
      'name',
      'address',
      'city',
      'state',
      'country',
      'postal_code',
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
    if (
      JSON.stringify(form) !==
      JSON.stringify(
        modalEdit && WarehouseDetail ? WarehouseDetail : WarehouseInitialState,
      )
    ) {
      setConfirmDiscardOpen(true);
    } else {
      resetAndClose();
    }
  };

  const resetAndClose = () => {
    setForm(WarehouseInitialState);
    setErrors({});
    setSelectedProvince(null);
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

  const performSave = async () => {
    try {
      if (modalEdit) {
        // Explicit payload for Update
        const updatePayload = {
          code: form.code,
          name: form.name,
          address: form.address,
          city: form.city,
          state: form.state,
          country: form.country,
          postal_code: form.postal_code,
          contact_number: form.contact_number,
          status: form.status,
        };

        await updateWarehouse({ pkid: pkid, data: updatePayload });
        toast.success(t('warehouse_update_success'));
      } else {
        // Explicit payload for Create
        const createPayload = {
          code: form.code || '', // Optional in backend DTO, pass empty string if null
          name: form.name,
          address: form.address,
          city: form.city,
          state: form.state,
          country: form.country,
          postal_code: form.postal_code,
          contact_number: form.contact_number,
          status: true, // Default status to true on create
        };

        await createWarehouse(createPayload);
        toast.success(t('warehouse_save_success'));
      }

      refetch();
      resetAndClose();
    } catch (error) {
      toast.error(t('warehouse_save_failed') + ': ' + error);
    } finally {
      setConfirmSaveOpen(false);
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={open => !open && handleClose()}>
        <DialogContent className='max-w-4xl max-h-[85vh] flex flex-col p-0 overflow-hidden gap-0'>
          {/* Header */}
          <DialogHeader className='px-6 py-5 border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] flex flex-row items-center justify-between space-y-0 shrink-0'>
            <div className='flex items-center gap-4'>
              <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-[var(--add-save-button)] shadow-lg'>
                <Building2 className='h-6 w-6 text-white' />
              </div>
              <div className='flex flex-col gap-0.5'>
                <DialogTitle className='text-xl font-bold text-[var(--font-teks-tebal)] tracking-tight'>
                  {modalEdit
                    ? t('warehouse_edit_title')
                    : t('warehouse_create_title')}
                </DialogTitle>
                <p className='text-sm font-medium text-[var(--font-teks-tipis)]'>
                  {modalEdit
                    ? t('warehouse_edit_desc')
                    : t('warehouse_create_desc')}
                </p>
              </div>
            </div>
          </DialogHeader>

          {/* Body */}
          <div className='flex-1 overflow-y-auto p-6 space-y-6 bg-[var(--color-background-panel)]'>
            {/* Basic Information Section */}
            <div className='space-y-5'>
              {/* Name */}
              <div className='space-y-2'>
                <Label
                  htmlFor='name'
                  className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                >
                  {t('name')}{' '}
                  <span className='text-red-600 dark:text-red-500'>*</span>
                </Label>
                <Input
                  id='name'
                  placeholder={t('warehouse_name_placeholder')}
                  value={form.name || ''}
                  onChange={e => handleOnChange(e.target.value, 'name')}
                  disabled={isPending}
                  className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.name ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                />
                {errors.name && (
                  <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                    {t('warehouse_name_required')}
                  </p>
                )}
              </div>

              {/* Address */}
              <div className='space-y-2'>
                <Label
                  htmlFor='address'
                  className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                >
                  {t('address')}{' '}
                  <span className='text-red-600 dark:text-red-500'>*</span>
                </Label>
                <Textarea
                  id='address'
                  placeholder={placeholders.address.streetAddress}
                  value={form.address || ''}
                  onChange={e => handleOnChange(e.target.value, 'address')}
                  disabled={isPending}
                  rows={3}
                  className={`flex min-h-[80px] w-full rounded-md border border-[var(--garis-tabel-stroke-button)] bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] focus-visible:border-[var(--add-save-button)] focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-[var(--add-save-button)] disabled:cursor-not-allowed disabled:opacity-50 ${errors.address ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                />
                {errors.address && (
                  <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                    {t('address')} {t('is_required')}
                  </p>
                )}
              </div>
            </div>

            {/* Location Section */}
            <div className='rounded-xl border-2 border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] p-6 shadow-sm'>
              <div className='mb-5 flex items-center gap-3'>
                <div className='h-1 w-1 rounded-full bg-[var(--add-save-button)]'></div>
                <h3 className='text-sm font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'>
                  {t('location_details')}
                </h3>
                <div className='h-px flex-1 bg-[var(--garis-tabel-stroke-button)]'></div>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-3 gap-5'>
                {/* Country */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='country'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('country')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  <CountryCombobox
                    value={form.country}
                    onValueChange={value => handleOnChange(value, 'country')}
                    error={errors.country}
                    disabled={isPending}
                  />
                  {errors.country && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('country')} {t('is_required')}
                    </p>
                  )}
                </div>

                {/* Province/State */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='state'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('province')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  {form.country === 'Indonesia' ? (
                    <ProvinceCombobox
                      value={form.state}
                      onValueChange={(value, provinceCode) =>
                        handleOnChange(value, 'state', provinceCode)
                      }
                      error={errors.state}
                      disabled={isPending}
                      isIndonesia={form.country === 'Indonesia'}
                    />
                  ) : (
                    <Input
                      id='state'
                      placeholder={placeholders.address.state}
                      value={form.state || ''}
                      onChange={e => handleOnChange(e.target.value, 'state')}
                      disabled={isPending}
                      className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.state ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                    />
                  )}
                  {errors.state && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('province')} {t('is_required')}
                    </p>
                  )}
                </div>

                {/* City */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='city'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('city')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  {form.country === 'Indonesia' ? (
                    <CityCombobox
                      value={form.city}
                      onValueChange={value => handleOnChange(value, 'city')}
                      provinceCode={selectedProvince}
                      error={errors.city}
                      disabled={isPending}
                      isIndonesia={form.country === 'Indonesia'}
                    />
                  ) : (
                    <Input
                      id='city'
                      placeholder={placeholders.address.city}
                      value={form.city || ''}
                      onChange={e => handleOnChange(e.target.value, 'city')}
                      disabled={isPending}
                      className={`h-11 font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.city ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                    />
                  )}
                  {errors.city && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('city')} {t('is_required')}
                    </p>
                  )}
                </div>
              </div>

              <div className='grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5'>
                {/* Postal Code */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='postal_code'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('postal_code')}{' '}
                    <span className='text-red-600 dark:text-red-500'>*</span>
                  </Label>
                  <Input
                    id='postal_code'
                    placeholder={placeholders.address.postalCode}
                    value={form.postal_code || ''}
                    onChange={e =>
                      handleOnChange(
                        e.target.value.replace(/[^0-9]/g, ''),
                        'postal_code',
                      )
                    }
                    disabled={isPending}
                    className={`h-11 font-mono font-medium text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] border-[var(--garis-tabel-stroke-button)] focus-visible:ring-[var(--add-save-button)] ${errors.postal_code ? 'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10' : ''}`}
                  />
                  {errors.postal_code && (
                    <p className='text-xs text-red-600 dark:text-red-400 font-semibold animate-in slide-in-from-left-1'>
                      {t('postal_code')} {t('is_required')}
                    </p>
                  )}
                </div>

                {/* Contact Number */}
                <div className='space-y-2'>
                  <Label
                    htmlFor='contact_number'
                    className='text-xs font-bold uppercase tracking-wider text-[var(--font-teks-standar)]'
                  >
                    {t('contact_number')}
                  </Label>
                  <PhoneNumberCombobox
                    value={form.contact_number || ''}
                    onChange={(value: string) =>
                      handleOnChange(value, 'contact_number')
                    }
                    placeholder='81234567890'
                    disabled={isPending}
                  />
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
              {t('warehouse_discard_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className='text-[var(--font-teks-standar)]'>
              {t('warehouse_discard_desc')}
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
              {t('warehouse_discard_confirm')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Save Confirmation */}
      <AlertDialog open={confirmSaveOpen} onOpenChange={setConfirmSaveOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className='text-[var(--font-teks-tebal)]'>
              {t('warehouse_save_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription className='text-[var(--font-teks-standar)]'>
              {t('warehouse_save_confirm_desc')}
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
              {t('warehouse_save_confirm_btn')}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default ModalWarehouse;
