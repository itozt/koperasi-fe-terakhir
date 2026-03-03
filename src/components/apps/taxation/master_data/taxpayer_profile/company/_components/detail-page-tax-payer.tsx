import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { Taxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';

interface TaxPayerDetailProps {
  data: Taxpayer;
}

const formatDate = (value?: string | Date | null) =>
  value ? new Date(value).toISOString().substring(0, 10) : '';

const TaxPayerDetailComponent = ({ data }: TaxPayerDetailProps) => {
  const { t } = getTranslation();

  return (
    <div className='panel w-full mt-6 rounded-xl shadow-md border border-gray-200 bg-white dark:bg-gray-900 dark:border-gray-700'>
      <div className='p-8'>
        <h2 className='text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6'>
          {t('taxpayer')} {t('detail')}
        </h2>
        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='tax_number'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('tax_number')}
            </label>
            <input
              id='tax_number'
              name='tax_number'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.tax_number || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='company_name'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('company_name')}
            </label>
            <input
              id='company_name'
              name='company_name'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.company_name || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='beneficial_owner_name'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('beneficial_owner_name')}
            </label>
            <input
              id='beneficial_owner_name'
              name='beneficial_owner_name'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.beneficial_owner_name || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='company_type'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('company_type')}
            </label>
            <input
              id='company_type'
              name='company_type'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.company_type || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='deed_number'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('deed_number')}
            </label>
            <input
              id='deed_number'
              name='deed_number'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.deed_number || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='deed_file_url'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('deed_file_url')}
            </label>
            <input
              id='deed_file_url'
              name='deed_file_url'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.deed_file_url || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='address'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('address')}
            </label>
            <textarea
              id='address'
              name='address'
              className='form-input w-full bg-gray-100 dark:bg-gray-800 resize-none'
              rows={2}
              readOnly
              value={data.address || ''}
              style={{ minHeight: 50 }}
            />
          </div>
          <div>
            <label
              htmlFor='city'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('city')}
            </label>
            <input
              id='city'
              name='city'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.city || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='state_province'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('state_province')}
            </label>
            <input
              id='state_province'
              name='state_province'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.state_province || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='postal_code'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('postal_code')}
            </label>
            <input
              id='postal_code'
              name='postal_code'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.postal_code || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='is_vat_registered'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('is_vat_registered')}
            </label>
            <input
              id='is_vat_registered'
              name='is_vat_registered'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.is_vat_registered ? t('yes') : t('no')}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='is_pkp'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('is_pkp')}
            </label>
            <input
              id='is_pkp'
              name='is_pkp'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.is_pkp ? t('yes') : t('no')}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='vat_number'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('vat_number')}
            </label>
            <input
              id='vat_number'
              name='vat_number'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.vat_number || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='taxpayer_type_id'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('taxpayer_type_id')}
            </label>
            <input
              id='taxpayer_type_id'
              name='taxpayer_type_id'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={
                data.taxpayerType
                  ? `${data.taxpayerType.code} - ${data.taxpayerType.description}`
                  : data.taxpayer_type_id || ''
              }
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='taxpayer_status_id'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('taxpayer_status_id')}
            </label>
            <input
              id='taxpayer_status_id'
              name='taxpayer_status_id'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={
                data.taxpayerStatus
                  ? `${data.taxpayerStatus.code} - ${data.taxpayerStatus.description}`
                  : data.taxpayer_status_id || ''
              }
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='business_type'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('business_type')}
            </label>
            <input
              id='business_type'
              name='business_type'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.business_type || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='industry_code'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('industry_code')}
            </label>
            <input
              id='industry_code'
              name='industry_code'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={
                data.industryCodeInfo
                  ? `${data.industryCodeInfo.code} - ${data.industryCodeInfo.description}`
                  : data.industry_code || ''
              }
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='tax_office_code'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('tax_office_code')}
            </label>
            <input
              id='tax_office_code'
              name='tax_office_code'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={
                data.taxOfficeInfo
                  ? `${data.taxOfficeInfo.code} - ${data.taxOfficeInfo.name}`
                  : data.tax_office_code || ''
              }
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='email'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('email')}
            </label>
            <input
              id='email'
              name='email'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.email || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='phone'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('phone')}
            </label>
            <input
              id='phone'
              name='phone'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.phone || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='nik'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('nik')}
            </label>
            <input
              id='nik'
              name='nik'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.nik || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='registration_date'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('registration_date')}
            </label>
            <input
              id='registration_date'
              name='registration_date'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.registration_date)}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='vat_registration_date'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('vat_registration_date')}
            </label>
            <input
              id='vat_registration_date'
              name='vat_registration_date'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.vat_registration_date)}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='npwp_valid_date'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('npwp_valid_date')}
            </label>
            <input
              id='npwp_valid_date'
              name='npwp_valid_date'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.npwp_valid_date)}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='npwp_expiry_date'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('npwp_expiry_date')}
            </label>
            <input
              id='npwp_expiry_date'
              name='npwp_expiry_date'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.npwp_expiry_date)}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='is_group_member'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('is_group_member')}
            </label>
            <input
              id='is_group_member'
              name='is_group_member'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.is_group_member ? t('yes') : t('no')}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='certificate_serial_number'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('certificate_serial_number')}
            </label>
            <input
              id='certificate_serial_number'
              name='certificate_serial_number'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.certificate_serial_number || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='certificate_valid_from'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('certificate_valid_from')}
            </label>
            <input
              id='certificate_valid_from'
              name='certificate_valid_from'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.certificate_valid_from)}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='certificate_valid_to'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('certificate_valid_to')}
            </label>
            <input
              id='certificate_valid_to'
              name='certificate_valid_to'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.certificate_valid_to)}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='efin_code'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('efin_code')}
            </label>
            <input
              id='efin_code'
              name='efin_code'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.efin_code || ''}
              tabIndex={-1}
            />
          </div>
        </div>

        <div className='grid grid-cols-1 md:grid-cols-2 gap-6 mb-6'>
          <div>
            <label
              htmlFor='api_credential_id'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('api_credential_id')}
            </label>
            <input
              id='api_credential_id'
              name='api_credential_id'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={data.api_credential_id || ''}
              tabIndex={-1}
            />
          </div>
          <div>
            <label
              htmlFor='api_credential_expiry'
              className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
            >
              {t('api_credential_expiry')}
            </label>
            <input
              id='api_credential_expiry'
              name='api_credential_expiry'
              className='form-input w-full bg-gray-100 dark:bg-gray-800'
              readOnly
              value={formatDate(data.api_credential_expiry)}
              tabIndex={-1}
            />
          </div>
        </div>

        <div>
          <label
            htmlFor='income_tax_calculation_method'
            className='block text-sm font-medium text-gray-600 dark:text-gray-300 mb-1'
          >
            {t('income_tax_calculation_method')}
          </label>
          <input
            id='income_tax_calculation_method'
            name='income_tax_calculation_method'
            className='form-input w-full bg-gray-100 dark:bg-gray-800'
            readOnly
            value={data.income_tax_calculation_method || ''}
            tabIndex={-1}
          />
        </div>
      </div>
    </div>
  );
};

export default TaxPayerDetailComponent;
