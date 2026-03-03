'use client';

import { Building2, Loader2, MapPin, User, Wallet } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import { useGetAllListBank } from '@/hooks/cash_bank/list_bank/useGetAllListBank';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllCityByProvince } from '@/hooks/general_system/location/useGetAllCityByProvince';
import { useGetAllProvinceInIndonesia } from '@/hooks/general_system/location/useGetAllProvinceInIndonesia';
import { useCreateSupplier } from '@/hooks/purchasing/supplier/useCreateSupplier';
import { useGetAllBusinessType } from '@/hooks/purchasing/supplier/useGetAllBusinessType';
import { useGetAllPaymentTerm } from '@/hooks/purchasing/supplier/useGetAllPaymentTerm';
import { useGetSupplierByPkid } from '@/hooks/purchasing/supplier/useGetSupplierByPkid';
import { useUpdateSupplier } from '@/hooks/purchasing/supplier/useUpdateSupplier';

import { CityCombobox } from '@/components/commons/location/CityCombobox';
import { CountryCombobox } from '@/components/commons/location/CountryCombobox';
import { PhoneNumberCombobox } from '@/components/commons/location/PhoneNumberCombobox';
import { ProvinceCombobox } from '@/components/commons/location/ProvinceCombobox';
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
import { Textarea } from '@/components/ui/textarea';

import { IRootState } from '@/store';

import { placeholders } from '@/constant/common_placeholder';
import {
  supplierInitialState,
  SupplierProperty,
} from '@/helpers/utils/purchasing/supplier';

interface IModalNewSupplierProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalNewSupplier = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalNewSupplierProps) => {
  const { t } = getTranslation();

  // Unified open state logic
  const isOpen = modal || modalEdit;
  const isEditMode = modalEdit;

  // Mutations & Queries
  const { mutateAsync: createSupplier, isPending: isCreating } =
    useCreateSupplier();
  const { mutateAsync: updateSupplier, isPending: isUpdating } =
    useUpdateSupplier();
  const isPending = isCreating || isUpdating;

  const { data: listBusinessType } = useGetAllBusinessType();
  const { data: listPaymentTerms } = useGetAllPaymentTerm();
  const { data: listBank } = useGetAllListBank();
  const { data: listProvinceInIndonesia } = useGetAllProvinceInIndonesia();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const { data: supplierDetail, isLoading: _isLoadingDetail } =
    useGetSupplierByPkid(pkid, isEditMode && !!pkid);

  // Form State
  const [form, setForm] = useState(supplierInitialState);
  const [selectedProvinceCode, setSelectedProvinceCode] = useState<
    number | null
  >(null);

  // Derive city query enabled state
  const isCityQueryEnabled =
    form.country === 'Indonesia' && !!selectedProvinceCode;

  // Prefetch cities based on province
  useGetAllCityByProvince(selectedProvinceCode ?? 0, isCityQueryEnabled);

  // --------------------------------------------------------------------------
  // EFFECTS
  // --------------------------------------------------------------------------

  // Reset or Populate Form on Open
  useEffect(() => {
    if (isOpen) {
      if (isEditMode && supplierDetail) {
        setForm(supplierDetail);

        // Try to finding province code if editing an Indonesian address
        if (supplierDetail.country === 'Indonesia' && supplierDetail.state) {
          const province = listProvinceInIndonesia?.find(
            (p: { nama_provinsi: string; kode_provinsi: number }) =>
              p.nama_provinsi === supplierDetail.state,
          );
          if (province) {
            setSelectedProvinceCode(province.kode_provinsi);
          }
        }
      } else if (!isEditMode) {
        // Explicitly set initial state with defaults for New Supplier
        setForm(supplierInitialState);
        setSelectedProvinceCode(null);
      }
    }
  }, [isOpen, isEditMode, supplierDetail, listProvinceInIndonesia]);

  // --------------------------------------------------------------------------
  // HANDLERS
  // --------------------------------------------------------------------------

  const handleClose = () => {
    if (isEditMode) setModalEdit(false);
    else setModal(false);

    // Tiny delay to clear form after animation starts
    setTimeout(() => {
      setForm(supplierInitialState);
      setSelectedProvinceCode(null);
    }, 300);
  };

  const handleOnChange = (
    value: string | number | boolean | null,
    field: string,
  ) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateCreateForm = () => {
    const requiredFields = [
      'name',
      'contact_number',
      'postal_code',
      'business_type',
      'payment_terms',
      'contact_person',
      'country',
      'state',
      'city',
      'address',
    ];

    const missingFields = requiredFields.filter(field => {
      const val = form[field as keyof typeof form];
      if (field === 'contact_number' && typeof val === 'string') {
        const parts = val.split('-');
        return !parts[1] || parts[1].trim() === '';
      }
      return val === null || val === '' || val === undefined;
    });

    if (missingFields.length > 0) {
      toast.error(t('fill_all_required_fields'));
      return false;
    }

    if (form.npwp) {
      const sanitizedNPWP = form.npwp.replace(/\D/g, '');
      if (sanitizedNPWP.length !== 15 && sanitizedNPWP.length !== 16) {
        toast.error(
          t('npwp_must_be_15_or_16_digits') || 'NPWP must be 15 or 16 digits',
        );
        return false;
      }
    }

    return true;
  };

  const validateEditForm = () => {
    return validateCreateForm();
  };

  const handleCreateSubmit = async () => {
    if (!validateCreateForm()) return;

    try {
      const payload = { ...form } as Record<string, unknown>;
      delete payload.is_machine;
      await createSupplier(payload as unknown as SupplierProperty);
      toast.success(
        t('supplier_created_successfully') || 'Supplier created successfully',
      );
      refetch();
      handleClose();
    } catch {
      toast.error(t('something_went_wrong'));
    }
  };

  const handleEditSubmit = async () => {
    if (!validateEditForm()) return;

    try {
      const payload = deleteBaseAttributes({ ...form });
      await updateSupplier({ pkid, data: payload });
      toast.success(
        t('supplier_updated_successfully') || 'Supplier updated successfully',
      );
      refetch();
      handleClose();
    } catch {
      toast.error(t('something_went_wrong'));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isEditMode) {
      await handleEditSubmit();
    } else {
      await handleCreateSubmit();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden border-none p-0 outline-none sm:max-w-4xl'>
        <DialogHeader className='flex-none px-6 py-4 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {isEditMode ? t('edit_supplier') : t('new_supplier')}
          </DialogTitle>
        </DialogHeader>

        <form
          id='supplier-form'
          onSubmit={handleSubmit}
          className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'
        >
          {/* 1. Basic Information Section */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <User className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('basic_information')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Name */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='name'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_supplier_name')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='name'
                  value={form.name || ''}
                  onChange={e => handleOnChange(e.target.value, 'name')}
                  placeholder='Supplier Name'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Contact Number */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='contact_number'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_contact_number')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <PhoneNumberCombobox
                  value={form.contact_number || ''}
                  onChange={val => handleOnChange(val, 'contact_number')}
                  placeholder={placeholders.personalInfo.phoneNumber}
                />
              </div>

              {/* Email */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='email'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_email')}
                </Label>
                <Input
                  id='email'
                  type='email'
                  value={form.email || ''}
                  onChange={e => handleOnChange(e.target.value, 'email')}
                  placeholder='email@example.com'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* NPWP */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='npwp'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_npwp')}
                </Label>
                <Input
                  id='npwp'
                  value={form.npwp || ''}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                    handleOnChange(val, 'npwp');
                  }}
                  placeholder='Masukkan 15 atau 16 digit NPWP'
                  className='h-11 font-mono font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Website */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='website'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_website')}
                </Label>
                <Input
                  id='website'
                  value={form.website || ''}
                  onChange={e => handleOnChange(e.target.value, 'website')}
                  placeholder='https://example.com'
                  className='h-11 font-bold text-blue-600 dark:text-blue-400 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Fax Number */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='fax_number'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_fax_number')}
                </Label>
                <Input
                  id='fax_number'
                  value={form.fax_number || ''}
                  onChange={e => handleOnChange(e.target.value, 'fax_number')}
                  placeholder='Fax Number'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Contact Person */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='contact_person'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_contact_person')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='contact_person'
                  value={form.contact_person || ''}
                  onChange={e =>
                    handleOnChange(e.target.value, 'contact_person')
                  }
                  placeholder='Contact Name'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>
            </div>
          </div>

          {/* 2. Business & Payment Section */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Building2 className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('business_details')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Business Type */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_pr_supplier_business_type')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Select
                  value={form.business_type || ''}
                  onValueChange={val => handleOnChange(val, 'business_type')}
                >
                  <SelectTrigger className='h-11 font-bold text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors'>
                    <SelectValue placeholder='Select Business Type' />
                  </SelectTrigger>
                  <SelectContent>
                    {listBusinessType?.map(
                      (item: { label: string; value: string }) => (
                        <SelectItem key={item.label} value={item.label}>
                          {item.label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Payment Terms */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_pr_supplier_payment_terms')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Select
                  value={form.payment_terms || ''}
                  onValueChange={val => handleOnChange(val, 'payment_terms')}
                >
                  <SelectTrigger className='h-11 font-bold text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors'>
                    <SelectValue placeholder='Select Terms' />
                  </SelectTrigger>
                  <SelectContent>
                    {listPaymentTerms?.map(
                      (item: { label: string; value: string }) => (
                        <SelectItem key={item.label} value={item.label}>
                          {item.label}
                        </SelectItem>
                      ),
                    )}
                  </SelectContent>
                </Select>
              </div>

              {/* Bank Name */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  <div className='flex items-center gap-2'>
                    <Wallet className='h-3 w-3' />
                    {t('form_pr_supplier_bank_name')}
                  </div>
                </Label>
                <Select
                  value={form.bank_name || ''}
                  onValueChange={val => handleOnChange(val, 'bank_name')}
                  disabled={isEditMode}
                >
                  <SelectTrigger className='h-11 font-bold text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors'>
                    <SelectValue placeholder='Select Bank' />
                  </SelectTrigger>
                  <SelectContent>
                    {listBank?.map((item: { bank_name: string }) => (
                      <SelectItem key={item.bank_name} value={item.bank_name}>
                        {item.bank_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Bank Account */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='bank_account'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_pr_supplier_bank_account')}
                </Label>
                <Input
                  id='bank_account'
                  value={form.bank_account || ''}
                  onChange={e => handleOnChange(e.target.value, 'bank_account')}
                  placeholder='Bank Account Number'
                  className='h-11 font-mono font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                  disabled={isEditMode}
                />
              </div>
            </div>
          </div>

          {/* 3. Address Section */}
          <div className='flex flex-col gap-4 rounded-xl bg-white p-5 dark:bg-stone-950'>
            <div className='flex items-center gap-2 pb-3'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <MapPin className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('address_information')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Country */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_pr_supplier_country')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <CountryCombobox
                  value={form.country || null}
                  onValueChange={val => {
                    setForm(prev => ({
                      ...prev,
                      country: val,
                      state: null,
                      city: null,
                    }));
                    setSelectedProvinceCode(null);
                  }}
                />
              </div>

              {/* Province / State */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_pr_supplier_province')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                {form.country === 'Indonesia' ? (
                  <ProvinceCombobox
                    isIndonesia={true}
                    value={form.state || null}
                    onValueChange={(val, code) => {
                      setForm(prev => ({ ...prev, state: val, city: null }));
                      setSelectedProvinceCode(code || null);
                    }}
                  />
                ) : (
                  <Input
                    value={form.state || ''}
                    onChange={e => handleOnChange(e.target.value, 'state')}
                    placeholder='State / Province'
                    className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                    disabled={!form.country}
                  />
                )}
              </div>

              {/* City */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_pr_supplier_city')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                {form.country === 'Indonesia' ? (
                  <CityCombobox
                    isIndonesia={true}
                    provinceCode={selectedProvinceCode}
                    value={form.city || null}
                    onValueChange={val => handleOnChange(val, 'city')}
                  />
                ) : (
                  <Input
                    value={form.city || ''}
                    onChange={e => handleOnChange(e.target.value, 'city')}
                    placeholder='City'
                    className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                    disabled={!form.country}
                  />
                )}
              </div>

              {/* Postal Code */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='postal_code'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  Postal Code <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='postal_code'
                  value={form.postal_code || ''}
                  onChange={e =>
                    handleOnChange(
                      e.target.value.replace(/\D/g, ''),
                      'postal_code',
                    )
                  }
                  placeholder={placeholders.address.postalCode}
                  className='h-11 font-mono font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>
            </div>

            {/* Address Details */}
            <div className='space-y-1.5'>
              <Label
                htmlFor='address'
                className='text-xs font-bold uppercase tracking-wider text-stone-500'
              >
                {t('form_pr_supplier_address')}{' '}
                <span className='text-red-500'>*</span>
              </Label>
              <Textarea
                id='address'
                value={form.address || ''}
                onChange={e => handleOnChange(e.target.value, 'address')}
                placeholder='Full Address (Street, Building, etc.)'
                className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
              />
            </div>
          </div>
        </form>

        <DialogFooter className='flex-none bg-white px-6 py-4 dark:bg-stone-950 sm:justify-end gap-3'>
          <Button
            type='button'
            variant='outline'
            onClick={handleClose}
            disabled={isPending}
            className='h-11 min-w-[100px] font-bold shadow-none'
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form='supplier-form'
            disabled={isPending}
            className='h-11 min-w-[140px] bg-orange-600 font-bold shadow-md hover:bg-orange-700 dark:bg-orange-700'
          >
            {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            {isEditMode ? t('update') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModalNewSupplier;
