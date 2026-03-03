import { Building2, MapPin, User } from 'lucide-react';
import { useTranslation } from 'react-i18next';

import { useGetAllCityByProvince } from '@/hooks/general_system/location/useGetAllCityByProvince';
import { useGetAllProvinceInIndonesia } from '@/hooks/general_system/location/useGetAllProvinceInIndonesia';

import { CityCombobox } from '@/components/commons/location/CityCombobox';
import { CountryCombobox } from '@/components/commons/location/CountryCombobox';
import { PhoneNumberCombobox } from '@/components/commons/location/PhoneNumberCombobox';
import { ProvinceCombobox } from '@/components/commons/location/ProvinceCombobox';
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

import { CustomerProperty } from '@/helpers/utils/sales/customer';

interface ICustomerProperty {
  data: CustomerProperty;
}

const CustomerDetailComponent = ({ data }: ICustomerProperty) => {
  const { t } = useTranslation();

  const { data: listProvinceInIndonesia } = useGetAllProvinceInIndonesia();

  const selectedProvince = listProvinceInIndonesia?.find(
    (item: { nama_provinsi: string; kode_provinsi: number }) =>
      item.nama_provinsi === data.state,
  );
  const selectedProvinceCode = selectedProvince?.kode_provinsi || null;

  useGetAllCityByProvince(selectedProvinceCode || 0, !!selectedProvinceCode);

  const readOnlyClass =
    'h-11 font-bold !text-stone-900 border-stone-200 bg-stone-50 read-only:cursor-default !opacity-100 dark:bg-stone-900/50 dark:border-stone-800 dark:!text-stone-100 transition-colors hover:border-orange-500';

  const disabledComboboxClass =
    '!opacity-100 !text-stone-900 dark:!text-stone-100';

  return (
    <div className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'>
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
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_name')}
            </Label>
            <Input
              value={data.name || '-'}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Email */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_email')}
            </Label>
            <Input
              value={data.email || '-'}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Contact Number */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_contact_number')}
            </Label>
            <div className='pointer-events-none'>
              <PhoneNumberCombobox
                value={data.contact_number || ''}
                onChange={() => undefined}
                disabled={true}
                className={disabledComboboxClass}
              />
            </div>
          </div>

          {/* NPWP */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {data.customer_type === 'INDIVIDUAL'
                ? 'NIK'
                : t('form_sa_customer_npwp')}
            </Label>
            <Input
              value={data.npwp || '-'}
              readOnly
              className={`${readOnlyClass} font-mono`}
            />
          </div>

          {/* Website */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_website')}
            </Label>
            <Input
              value={data.website || '-'}
              readOnly
              className={`${readOnlyClass} text-blue-600 dark:text-blue-400`}
            />
          </div>

          {/* Fax Number */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_fax_number')}
            </Label>
            <Input
              value={data.fax_number || '-'}
              readOnly
              className={readOnlyClass}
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
              {t('form_sa_customer_customer_type')}
            </Label>
            <Select value={data.customer_type || ''} disabled>
              <SelectTrigger
                className={`${readOnlyClass} disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100`}
              >
                <SelectValue placeholder='-' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={data.customer_type || 'default'}>
                  {data.customer_type}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Payment Terms */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_payment_terms')}
            </Label>
            <Select value={data.payment_terms || ''} disabled>
              <SelectTrigger
                className={`${readOnlyClass} disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100`}
              >
                <SelectValue placeholder='-' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={data.payment_terms || 'default'}>
                  {data.payment_terms}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Industry */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_industry')}
            </Label>
            <Input
              value={data.industry || '-'}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Account Manager */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_account_manager')}
            </Label>
            <Input
              value={data.account_manager || '-'}
              readOnly
              className={readOnlyClass}
            />
          </div>

          {/* Company */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_company')}
            </Label>
            <Input
              value={data.company || '-'}
              readOnly
              className={readOnlyClass}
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
              {t('form_sa_customer_country')}
            </Label>
            <div className='pointer-events-none'>
              <CountryCombobox
                value={data.country || null}
                onValueChange={() => undefined}
                disabled
                placeholder='-'
              />
            </div>
          </div>

          {/* Province */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_province')}
            </Label>
            {/* If Indonesia, use combobox for consistent look. If other, Input. */}
            {data.country === 'Indonesia' ? (
              <div className='pointer-events-none'>
                <ProvinceCombobox
                  isIndonesia={true}
                  value={data.state || null}
                  onValueChange={() => undefined}
                  disabled
                  placeholder='-'
                />
              </div>
            ) : (
              <Input
                value={data.state || '-'}
                readOnly
                className={readOnlyClass}
              />
            )}
          </div>

          {/* City */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_city')}
            </Label>
            {data.country === 'Indonesia' ? (
              <div className='pointer-events-none'>
                <CityCombobox
                  isIndonesia={true}
                  provinceCode={selectedProvinceCode}
                  value={data.city || null}
                  onValueChange={() => undefined}
                  disabled
                  placeholder='-'
                />
              </div>
            ) : (
              <Input
                value={data.city || '-'}
                readOnly
                className={readOnlyClass}
              />
            )}
          </div>

          {/* Postal Code */}
          <div className='space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_postal_code')}
            </Label>
            <Input
              value={data.postal_code || '-'}
              readOnly
              className={`${readOnlyClass} font-mono`}
            />
          </div>

          {/* Address Textarea - Full width */}
          <div className='col-span-1 md:col-span-2 space-y-1.5'>
            <Label className='text-xs font-bold uppercase tracking-wider text-stone-500'>
              {t('form_sa_customer_address')}
            </Label>
            <Textarea
              value={data.address || '-'}
              readOnly
              className={`${readOnlyClass} min-h-[80px]`}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default CustomerDetailComponent;
