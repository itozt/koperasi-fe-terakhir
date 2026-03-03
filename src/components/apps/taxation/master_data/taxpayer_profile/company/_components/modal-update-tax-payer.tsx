import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { IndustryCodeDropdownItem } from '@/hooks/taxation/master_data/tax_references/industry_code/types';
import { useGetDropdownIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useGetDropdownIndustryCode';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxOfficeDropdownItem } from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useGetDropdownTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetDropdownTaxOffice';
import type {
  Taxpayer,
  TaxpayerForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useUpdateTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useUpdateTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxPayerProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxpayerForm) => void;
  refetch: () => void;
  currentData?: Taxpayer;
}

const initialForm: TaxpayerForm = {
  tax_number: '',
  npwp_branch_number: '',
  company_name: '',
  beneficial_owner_name: '',
  company_type: '',
  deed_number: '',
  deed_file_url: '',
  address: '',
  city: '',
  state_province: '',
  postal_code: '',
  is_vat_registered: false,
  is_pkp: false,
  vat_number: '',
  taxpayer_type_id: '',
  taxpayer_status_id: '',
  business_type: '',
  industry_code: '',
  tax_office_code: '',
  email: '',
  phone: '',
  nik: '',
  registration_date: '',
  vat_registration_date: '',
  npwp_valid_date: '',
  npwp_expiry_date: '',
  is_group_member: false,
  certificate_serial_number: '',
  certificate_valid_from: '',
  certificate_valid_to: '',
  efin_code: '',
  api_credential_id: '',
  api_credential_expiry: '',
  income_tax_calculation_method: '',
};

function normalizeTaxpayerFormFromTaxpayer(
  source: Taxpayer | undefined,
): TaxpayerForm {
  if (!source) return { ...initialForm };
  const dateToString = (d: string | Date | null | undefined): string =>
    d
      ? typeof d === 'string'
        ? d.substring(0, 10)
        : new Date(d).toISOString().substring(0, 10)
      : '';
  return {
    tax_number: source.tax_number || '',
    npwp_branch_number: source.npwp_branch_number ?? '',
    company_name: source.company_name || '',
    beneficial_owner_name: source.beneficial_owner_name ?? '',
    company_type: source.company_type ?? '',
    deed_number: source.deed_number ?? '',
    deed_file_url: source.deed_file_url ?? '',
    address: source.address || '',
    city: source.city || '',
    state_province: source.state_province || '',
    postal_code: source.postal_code || '',
    is_vat_registered: !!source.is_vat_registered,
    is_pkp: !!source.is_pkp,
    vat_number: source.vat_number ?? '',
    taxpayer_type_id: source.taxpayer_type_id || '',
    taxpayer_status_id: source.taxpayer_status_id || '',
    business_type: source.business_type || '',
    industry_code: source.industry_code || '',
    tax_office_code: source.tax_office_code || '',
    email: source.email || '',
    phone: source.phone || '',
    nik: source.nik ?? '',
    registration_date: dateToString(source.registration_date),
    vat_registration_date: dateToString(source.vat_registration_date),
    npwp_valid_date: dateToString(source.npwp_valid_date),
    npwp_expiry_date: dateToString(source.npwp_expiry_date),
    is_group_member: !!source.is_group_member,
    certificate_serial_number: source.certificate_serial_number ?? '',
    certificate_valid_from: dateToString(source.certificate_valid_from),
    certificate_valid_to: dateToString(source.certificate_valid_to),
    efin_code: source.efin_code ?? '',
    api_credential_id: source.api_credential_id ?? '',
    api_credential_expiry: dateToString(source.api_credential_expiry),
    income_tax_calculation_method: source.income_tax_calculation_method || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown, key: string): boolean {
  // Handle boolean
  if (typeof oldVal === 'boolean' || typeof newVal === 'boolean') {
    return oldVal !== newVal;
  }
  const isDateField =
    key.endsWith('date') ||
    key.endsWith('_date') ||
    key.endsWith('_from') ||
    key.endsWith('_to') ||
    key === 'registration_date';
  if (isDateField) {
    const strOld =
      oldVal && typeof oldVal === 'string'
        ? oldVal.substring(0, 10)
        : oldVal instanceof Date
          ? oldVal.toISOString().substring(0, 10)
          : '';
    const strNew =
      newVal && typeof newVal === 'string'
        ? newVal.substring(0, 10)
        : newVal instanceof Date
          ? newVal.toISOString().substring(0, 10)
          : '';
    return strOld !== strNew;
  }
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  ) {
    return false;
  }
  return String(oldVal ?? '') !== String(newVal ?? '');
}

function getIdOrCode(
  item:
    | string
    | LookupValueDropdownItem
    | IndustryCodeDropdownItem
    | TaxOfficeDropdownItem
    | null
    | undefined,
): string {
  if (item && typeof item === 'object') {
    if ('id' in item && item.id) return item.id as string;
    if ('code' in item && item.code) return item.code as string;
  }
  if (typeof item === 'string') return item;
  return '';
}

const ModalUpdateTaxPayer = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxPayerProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxpayerForm>(initialForm);

  const { mutateAsync: updateTaxPayer } = useUpdateTaxPayer();

  const { data: taxpayerTypeData, isLoading: isTaxpayerTypeLoading } =
    useGetDropdownLookupValue('taxpayer_type');
  const { data: taxpayerStatusData, isLoading: isTaxpayerStatusLoading } =
    useGetDropdownLookupValue('taxpayer_status');
  const { data: industryCodeData, isLoading: isIndustryCodeLoading } =
    useGetDropdownIndustryCode();
  const { data: taxOfficeData, isLoading: isTaxOfficeLoading } =
    useGetDropdownTaxOffice();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.tax_number) {
        setForm(normalizeTaxpayerFormFromTaxpayer(currentData));
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxpayerForm>(
    value: TaxpayerForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxpayerForm) => ({ ...prevForm, [key]: value }));
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Partial<TaxpayerForm> = {};
    (Object.keys(form) as (keyof TaxpayerForm)[]).forEach(key => {
      if (isDifferent(currentData[key as keyof Taxpayer], form[key], key)) {
        const val = form[key];
        if (
          val !== undefined &&
          val !== null &&
          (typeof val !== 'string' || val.trim() !== '')
        ) {
          const isDateField =
            key.endsWith('date') ||
            key.endsWith('_date') ||
            key.endsWith('_from') ||
            key.endsWith('_to') ||
            key === 'registration_date';
          if (isDateField && val) {
            (changedFields as Record<string, unknown>)[key] =
              typeof val === 'string'
                ? (val as string).substring(0, 10)
                : (val as Date).toISOString().substring(0, 10);
          } else {
            (changedFields as Record<string, unknown>)[key] = val;
          }
        } else if (typeof val === 'boolean') {
          (changedFields as Record<string, unknown>)[key] = val;
        }
      }
    });

    if (Object.keys(changedFields).length === 0) {
      Swal.fire('No Changes', 'No fields have been changed.', 'info');
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await updateTaxPayer({
            taxpayer_id: String(currentData.id),
            payload: changedFields,
          });
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire(
            'Saved!',
            'Your taxpayer has been updated.',
            'success',
          ).then(() => {
            refetch();
          });
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const handleClose = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('edit')} {t('taxpayer')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 max-h-[70vh] overflow-y-auto'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  {/* Render all fields with dropdowns and date input where required */}
                  {/* tax_number is disabled */}
                  <div>
                    <label htmlFor='tax_number'>Tax Number *</label>
                    <input
                      id='tax_number'
                      name='tax_number'
                      type='text'
                      className='form-input'
                      value={form.tax_number}
                      disabled
                    />
                  </div>
                  <div>
                    <label htmlFor='npwp_branch_number'>
                      NPWP Branch Number
                    </label>
                    <input
                      id='npwp_branch_number'
                      name='npwp_branch_number'
                      type='text'
                      className='form-input'
                      value={form.npwp_branch_number ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'npwp_branch_number')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='parent_company_id'>Parent Company ID</label>
                    <input
                      id='parent_company_id'
                      name='parent_company_id'
                      type='text'
                      className='form-input'
                      value={form.parent_company_id ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'parent_company_id')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='company_name'>Company Name *</label>
                    <input
                      id='company_name'
                      name='company_name'
                      type='text'
                      className='form-input'
                      value={form.company_name}
                      onChange={e =>
                        handleOnChange(e.target.value, 'company_name')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='beneficial_owner_name'>
                      Beneficial Owner Name
                    </label>
                    <input
                      id='beneficial_owner_name'
                      name='beneficial_owner_name'
                      type='text'
                      className='form-input'
                      value={form.beneficial_owner_name ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'beneficial_owner_name')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='company_type'>Company Type</label>
                    <input
                      id='company_type'
                      name='company_type'
                      type='text'
                      className='form-input'
                      value={form.company_type ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'company_type')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='deed_number'>Deed Number</label>
                    <input
                      id='deed_number'
                      name='deed_number'
                      type='text'
                      className='form-input'
                      value={form.deed_number ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'deed_number')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='deed_file_url'>Deed File URL</label>
                    <input
                      id='deed_file_url'
                      name='deed_file_url'
                      type='text'
                      className='form-input'
                      value={form.deed_file_url ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'deed_file_url')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='address'>Address *</label>
                    <input
                      id='address'
                      name='address'
                      type='text'
                      className='form-input'
                      value={form.address}
                      onChange={e => handleOnChange(e.target.value, 'address')}
                    />
                  </div>
                  <div>
                    <label htmlFor='city'>City *</label>
                    <input
                      id='city'
                      name='city'
                      type='text'
                      className='form-input'
                      value={form.city}
                      onChange={e => handleOnChange(e.target.value, 'city')}
                    />
                  </div>
                  <div>
                    <label htmlFor='state_province'>State/Province *</label>
                    <input
                      id='state_province'
                      name='state_province'
                      type='text'
                      className='form-input'
                      value={form.state_province}
                      onChange={e =>
                        handleOnChange(e.target.value, 'state_province')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='postal_code'>Postal Code *</label>
                    <input
                      id='postal_code'
                      name='postal_code'
                      type='text'
                      className='form-input'
                      value={form.postal_code}
                      onChange={e =>
                        handleOnChange(e.target.value, 'postal_code')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='is_vat_registered'>VAT Registered *</label>
                    <select
                      id='is_vat_registered'
                      name='is_vat_registered'
                      className='form-input'
                      value={form.is_vat_registered ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(
                          e.target.value === 'true',
                          'is_vat_registered',
                        )
                      }
                    >
                      <option value='false'>No</option>
                      <option value='true'>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor='is_pkp'>PKP *</label>
                    <select
                      id='is_pkp'
                      name='is_pkp'
                      className='form-input'
                      value={form.is_pkp ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(e.target.value === 'true', 'is_pkp')
                      }
                    >
                      <option value='false'>No</option>
                      <option value='true'>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor='vat_number'>VAT Number</label>
                    <input
                      id='vat_number'
                      name='vat_number'
                      type='text'
                      className='form-input'
                      value={form.vat_number ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'vat_number')
                      }
                    />
                  </div>
                  {/* Dropdowns for type/status/industry/tax office */}
                  <div>
                    <label htmlFor='taxpayer_type_id'>Taxpayer Type *</label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      label=''
                      value={form.taxpayer_type_id}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'taxpayer_type_id')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: taxpayerTypeData,
                        isLoading: isTaxpayerTypeLoading,
                        error: undefined,
                      })}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: LookupValueDropdownItem[] }).data
                          : []
                      }
                      getLabel={item =>
                        item.code && item.description
                          ? `${item.code} - ${item.description}`
                          : item.code || item.description || ''
                      }
                      getValue={item => (item.id ? item.id : item.code)}
                      searchFilter={(item, search) =>
                        (item.code
                          ? item.code
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.description
                          ? item.description
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='taxpayer_status_id'>
                      Taxpayer Status *
                    </label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      label=''
                      value={form.taxpayer_status_id}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'taxpayer_status_id')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: taxpayerStatusData,
                        isLoading: isTaxpayerStatusLoading,
                        error: undefined,
                      })}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: LookupValueDropdownItem[] }).data
                          : []
                      }
                      getLabel={item =>
                        item.code && item.description
                          ? `${item.code} - ${item.description}`
                          : item.code || item.description || ''
                      }
                      getValue={item => (item.id ? item.id : item.code)}
                      searchFilter={(item, search) =>
                        (item.code
                          ? item.code
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.description
                          ? item.description
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='business_type'>Business Type *</label>
                    <input
                      id='business_type'
                      name='business_type'
                      type='text'
                      className='form-input'
                      value={form.business_type}
                      onChange={e =>
                        handleOnChange(e.target.value, 'business_type')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='industry_code'>Industry Code *</label>
                    <DropdownApiSearch<IndustryCodeDropdownItem>
                      label=''
                      value={form.industry_code}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'industry_code')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: industryCodeData,
                        isLoading: isIndustryCodeLoading,
                        error: undefined,
                      })}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: IndustryCodeDropdownItem[] }).data
                          : []
                      }
                      getLabel={item =>
                        item.code && item.description
                          ? `${item.code} - ${item.description}`
                          : item.code || item.description || ''
                      }
                      getValue={item => item.code}
                      searchFilter={(item, search) =>
                        (item.code
                          ? item.code
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.description
                          ? item.description
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='tax_office_code'>Tax Office Code *</label>
                    <DropdownApiSearch<TaxOfficeDropdownItem>
                      label=''
                      value={form.tax_office_code}
                      allowCustomInput={true}
                      customValueLabel={input =>
                        t('use_custom_value') ||
                        `Gunakan kode manual: "${input}"`
                      }
                      onChange={item =>
                        handleOnChange(getIdOrCode(item), 'tax_office_code')
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: taxOfficeData,
                        isLoading: isTaxOfficeLoading,
                        error: undefined,
                      })}
                      getOptions={data =>
                        data && typeof data === 'object' && 'data' in data
                          ? (data as { data: TaxOfficeDropdownItem[] }).data
                          : []
                      }
                      getLabel={item =>
                        item.code && item.name
                          ? `${item.code} - ${item.name}`
                          : item.code || item.name || ''
                      }
                      getValue={item => item.code}
                      searchFilter={(item, search) =>
                        (item.code
                          ? item.code
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false) ||
                        (item.name
                          ? item.name
                              .toLowerCase()
                              .includes(search.toLowerCase())
                          : false)
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='email'>Email *</label>
                    <input
                      id='email'
                      name='email'
                      type='email'
                      className='form-input'
                      value={form.email}
                      onChange={e => handleOnChange(e.target.value, 'email')}
                    />
                  </div>
                  <div>
                    <label htmlFor='phone'>Phone *</label>
                    <input
                      id='phone'
                      name='phone'
                      type='text'
                      className='form-input'
                      value={form.phone}
                      onChange={e => handleOnChange(e.target.value, 'phone')}
                    />
                  </div>
                  <div>
                    <label htmlFor='nik'>NIK</label>
                    <input
                      id='nik'
                      name='nik'
                      type='text'
                      className='form-input'
                      value={form.nik ?? ''}
                      onChange={e => handleOnChange(e.target.value, 'nik')}
                    />
                  </div>
                  <div>
                    <label htmlFor='registration_date'>
                      Registration Date *
                    </label>
                    <input
                      id='registration_date'
                      name='registration_date'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.registration_date === 'string'
                          ? form.registration_date
                          : (form.registration_date as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'registration_date')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='vat_registration_date'>
                      VAT Registration Date
                    </label>
                    <input
                      id='vat_registration_date'
                      name='vat_registration_date'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.vat_registration_date === 'string'
                          ? form.vat_registration_date
                          : (form.vat_registration_date as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'vat_registration_date')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='npwp_valid_date'>NPWP Valid Date</label>
                    <input
                      id='npwp_valid_date'
                      name='npwp_valid_date'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.npwp_valid_date === 'string'
                          ? form.npwp_valid_date
                          : (form.npwp_valid_date as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'npwp_valid_date')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='npwp_expiry_date'>NPWP Expiry Date</label>
                    <input
                      id='npwp_expiry_date'
                      name='npwp_expiry_date'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.npwp_expiry_date === 'string'
                          ? form.npwp_expiry_date
                          : (form.npwp_expiry_date as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'npwp_expiry_date')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='is_group_member'>Group Member *</label>
                    <select
                      id='is_group_member'
                      name='is_group_member'
                      className='form-input'
                      value={form.is_group_member ? 'true' : 'false'}
                      onChange={e =>
                        handleOnChange(
                          e.target.value === 'true',
                          'is_group_member',
                        )
                      }
                    >
                      <option value='false'>No</option>
                      <option value='true'>Yes</option>
                    </select>
                  </div>
                  <div>
                    <label htmlFor='certificate_serial_number'>
                      Certificate Serial Number
                    </label>
                    <input
                      id='certificate_serial_number'
                      name='certificate_serial_number'
                      type='text'
                      className='form-input'
                      value={form.certificate_serial_number ?? ''}
                      onChange={e =>
                        handleOnChange(
                          e.target.value,
                          'certificate_serial_number',
                        )
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='certificate_valid_from'>
                      Certificate Valid From
                    </label>
                    <input
                      id='certificate_valid_from'
                      name='certificate_valid_from'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.certificate_valid_from === 'string'
                          ? form.certificate_valid_from
                          : (form.certificate_valid_from as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'certificate_valid_from')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='certificate_valid_to'>
                      Certificate Valid To
                    </label>
                    <input
                      id='certificate_valid_to'
                      name='certificate_valid_to'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.certificate_valid_to === 'string'
                          ? form.certificate_valid_to
                          : (form.certificate_valid_to as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'certificate_valid_to')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='efin_code'>EFIN Code</label>
                    <input
                      id='efin_code'
                      name='efin_code'
                      type='text'
                      className='form-input'
                      value={form.efin_code ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'efin_code')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='api_credential_id'>API Credential ID</label>
                    <input
                      id='api_credential_id'
                      name='api_credential_id'
                      type='text'
                      className='form-input'
                      value={form.api_credential_id ?? ''}
                      onChange={e =>
                        handleOnChange(e.target.value, 'api_credential_id')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='api_credential_expiry'>
                      API Credential Expiry
                    </label>
                    <input
                      id='api_credential_expiry'
                      name='api_credential_expiry'
                      type='date'
                      className='form-input'
                      value={
                        typeof form.api_credential_expiry === 'string'
                          ? form.api_credential_expiry
                          : (form.api_credential_expiry as Date)
                              ?.toISOString()
                              ?.substring(0, 10) || ''
                      }
                      onChange={e =>
                        handleOnChange(e.target.value, 'api_credential_expiry')
                      }
                    />
                  </div>
                  <div>
                    <label htmlFor='income_tax_calculation_method'>
                      Income Tax Calculation Method *
                    </label>
                    <input
                      id='income_tax_calculation_method'
                      name='income_tax_calculation_method'
                      type='text'
                      className='form-input'
                      value={form.income_tax_calculation_method}
                      onChange={e =>
                        handleOnChange(
                          e.target.value,
                          'income_tax_calculation_method',
                        )
                      }
                    />
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                  >
                    Save
                  </button>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalUpdateTaxPayer;
