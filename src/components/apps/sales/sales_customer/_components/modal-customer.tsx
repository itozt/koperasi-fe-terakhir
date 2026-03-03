'use client';

import { Building2, Loader2, MapPin, User } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';
import deleteBaseAttributes from '@/hooks/deleteBaseAttribute';
import { useGetAllCityByProvince } from '@/hooks/general_system/location/useGetAllCityByProvince';
import { useGetAllProvinceInIndonesia } from '@/hooks/general_system/location/useGetAllProvinceInIndonesia';
import { useCreateCustomer } from '@/hooks/sales/customer/useCreateCustomer';
import { useGetAllCustomerType } from '@/hooks/sales/customer/useGetAllCustomerType';
import { useGetAllPaymentTerm } from '@/hooks/sales/customer/useGetAllPaymentTerm';
import { useGetCustomerByPkid } from '@/hooks/sales/customer/useGetCustomerByPkid';
import { useUpdateCustomer } from '@/hooks/sales/customer/useUpdateCustomer';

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

import { IRootState } from '@/store';

import { placeholders } from '@/constant/common_placeholder';
import {
  customerInitialState,
  CustomerProperty,
} from '@/helpers/utils/sales/customer';

interface IModalNewCustomerProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}

const ModalNewCustomer = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalNewCustomerProps) => {
  const { t } = getTranslation();

  // Unified open state logic
  const isOpen = modal || modalEdit;
  const isEditMode = modalEdit;

  // Mutations & Queries
  const { mutateAsync: createCustomer, isPending: isCreating } =
    useCreateCustomer();
  const { mutateAsync: updateCustomer, isPending: isUpdating } =
    useUpdateCustomer();
  const isPending = isCreating || isUpdating;

  const { data: listCustomerType } = useGetAllCustomerType();
  const { data: listPaymentTerms } = useGetAllPaymentTerm();
  const { data: listProvinceInIndonesia } = useGetAllProvinceInIndonesia();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);
  const { data: customerDetail, isLoading: _isLoadingDetail } =
    useGetCustomerByPkid(pkid, isEditMode && !!pkid);

  // Form State
  const [form, setForm] = useState(customerInitialState);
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
      if (isEditMode && customerDetail) {
        setForm(customerDetail);

        // Try to finding province code if editing an Indonesian address
        if (customerDetail.country === 'Indonesia' && customerDetail.state) {
          const province = listProvinceInIndonesia?.find(
            (p: { nama_provinsi: string; kode_provinsi: number }) =>
              p.nama_provinsi === customerDetail.state,
          );
          if (province) {
            setSelectedProvinceCode(province.kode_provinsi);
          }
        }
      } else if (!isEditMode) {
        setForm(customerInitialState);
        setSelectedProvinceCode(null);
      }
    }
  }, [isOpen, isEditMode, customerDetail, listProvinceInIndonesia]);

  // --------------------------------------------------------------------------
  // HANDLERS
  // --------------------------------------------------------------------------

  const handleClose = () => {
    if (isEditMode) setModalEdit(false);
    else setModal(false);

    // Tiny delay to clear form after animation starts
    setTimeout(() => {
      setForm(customerInitialState);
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
      'email',
      'postal_code',
      'customer_type',
      'payment_terms',
      'industry',
      'account_manager',
      'company',
      'country',
      'state',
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
      // Remove any non-numeric characters for validation
      const sanitizedNPWP = form.npwp.replace(/\D/g, '');
      if (sanitizedNPWP.length !== 16) {
        toast.error(
          t('npwp_must_be_16_digits') || 'NPWP/NIK must be 16 digits',
        );
        return false;
      }
    }

    return true;
  };

  const validateEditForm = () => {
    // Current requirement: Edit uses same fields as Create
    return validateCreateForm();
  };

  const handleCreateSubmit = async () => {
    if (!validateCreateForm()) return;

    try {
      const payload = { ...form } as Record<string, unknown>;
      delete payload.is_machine;
      await createCustomer(payload as unknown as CustomerProperty);
      toast.success(
        t('customer_created_successfully') || 'Customer created successfully',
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
      await updateCustomer({ pkid, data: payload });
      toast.success(
        t('customer_updated_successfully') || 'Customer updated successfully',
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
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-4xl'>
        <DialogHeader className='flex-none border-b border-stone-100 px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {isEditMode ? t('edit_customer') : t('new_customer')}
          </DialogTitle>
        </DialogHeader>

        <form
          id='customer-form'
          onSubmit={handleSubmit}
          className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'
        >
          {/* 1. Basic Information Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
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
                  {t('form_sa_customer_name')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='name'
                  value={form.name || ''}
                  onChange={e => handleOnChange(e.target.value, 'name')}
                  placeholder='Customer Name'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Email */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='email'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_email')}{' '}
                  <span className='text-red-500'>*</span>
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

              {/* Contact Number */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='contact_number'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_contact_number')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <PhoneNumberCombobox
                  value={form.contact_number || ''}
                  onChange={val => handleOnChange(val, 'contact_number')}
                  placeholder={placeholders.personalInfo.phoneNumber}
                />
              </div>

              {/* NPWP */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='npwp'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {form.customer_type === 'INDIVIDUAL'
                    ? 'NIK'
                    : t('form_sa_customer_npwp')}
                </Label>
                <Input
                  id='npwp'
                  value={form.npwp || ''}
                  onChange={e => {
                    const val = e.target.value.replace(/\D/g, '').slice(0, 16);
                    handleOnChange(val, 'npwp');
                  }}
                  placeholder={
                    form.customer_type === 'INDIVIDUAL'
                      ? 'Masukkan 16 digit NIK'
                      : 'Masukkan 16 digit NPWP'
                  }
                  className='h-11 font-mono font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Website */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='website'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_website')}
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
                  {t('form_sa_customer_fax_number')}
                </Label>
                <Input
                  id='fax_number'
                  value={form.fax_number || ''}
                  onChange={e => handleOnChange(e.target.value, 'fax_number')}
                  placeholder='Fax Number'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>
            </div>
          </div>

          {/* 2. Business Details Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <Building2 className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('business_details')}
              </h3>
            </div>

            <div className='grid grid-cols-1 gap-5 md:grid-cols-2'>
              {/* Customer Type */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_sa_customer_customer_type')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Select
                  value={form.customer_type || ''}
                  onValueChange={val => handleOnChange(val, 'customer_type')}
                  disabled={isEditMode}
                >
                  <SelectTrigger className='h-11 font-bold text-stone-900 dark:text-stone-100 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors'>
                    <SelectValue placeholder='Select Type' />
                  </SelectTrigger>
                  <SelectContent>
                    {listCustomerType?.map(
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
                  {t('form_sa_customer_payment_terms')}{' '}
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

              {/* Industry */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='industry'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_industry')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='industry'
                  value={form.industry || ''}
                  onChange={e => handleOnChange(e.target.value, 'industry')}
                  placeholder='Industry'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Account Manager */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='account_manager'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_account_manager')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='account_manager'
                  value={form.account_manager || ''}
                  onChange={e =>
                    handleOnChange(e.target.value, 'account_manager')
                  }
                  placeholder='Account Manager'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>

              {/* Company */}
              <div className='space-y-1.5'>
                <Label
                  htmlFor='company'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('form_sa_customer_company')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='company'
                  value={form.company || ''}
                  onChange={e => handleOnChange(e.target.value, 'company')}
                  placeholder='Company Name'
                  className='h-11 font-bold text-stone-900 dark:text-stone-100 placeholder:text-stone-400 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus-visible:ring-orange-500 transition-colors'
                />
              </div>
            </div>
          </div>

          {/* 3. Address Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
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
                  {t('form_sa_customer_country')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <CountryCombobox
                  value={form.country || null}
                  onValueChange={val => {
                    setForm(prev => ({
                      ...prev,
                      country: val,
                      state: null, // Reset state/city when country changes
                      city: null,
                    }));
                    setSelectedProvinceCode(null);
                  }}
                />
              </div>

              {/* Province / State */}
              <div className='space-y-1.5'>
                <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
                  {t('form_sa_customer_province')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                {/* 
                  Only show automated selection for Indonesia as per original logic.
                  For other countries, we might need a free text input or just disable it if not supported.
                  Assuming per original code, it was limited.
                */}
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
                  {t('form_sa_customer_city')}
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
                  {t('form_sa_customer_postal_code')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='postal_code'
                  value={form.postal_code || ''}
                  onChange={e => handleOnChange(e.target.value, 'postal_code')}
                  placeholder='Postal Code'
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
                {t('form_sa_customer_address')}{' '}
                <span className='text-red-500'>*</span>
              </Label>
              <textarea
                id='address'
                value={form.address || ''}
                onChange={e => handleOnChange(e.target.value, 'address')}
                placeholder='Full Address (Street, Building, etc.)'
                className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
              />
            </div>
          </div>
        </form>

        <DialogFooter className='flex-none border-t border-stone-100 bg-white px-6 py-4 dark:border-stone-800 dark:bg-stone-950 sm:justify-end gap-3'>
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
            form='customer-form'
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

export default ModalNewCustomer;
