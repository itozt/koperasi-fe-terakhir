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
import type { TaxpayerForm } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useCreateTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useCreateTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateTaxPayerProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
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

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === 'boolean' || value === false) {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (typeof value === 'number' && !isNaN(value)) {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (value instanceof Date) {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (
      value !== undefined &&
      value !== null &&
      !(typeof value === 'string' && value.trim() === '')
    ) {
      result[key as keyof T] = value as T[keyof T];
    }
  });
  return result;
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

const ModalCreateTaxPayer = ({
  modal,
  setModal,
  refetch,
}: IModalCreateTaxPayerProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxpayerForm>(initialForm);
  const [emptyField, setEmptyField] = useState<string[]>([]);

  const { mutateAsync: createTaxPayer } = useCreateTaxPayer();

  const { data: taxpayerTypeData, isLoading: isTaxpayerTypeLoading } =
    useGetDropdownLookupValue('taxpayer_type');
  const { data: taxpayerStatusData, isLoading: isTaxpayerStatusLoading } =
    useGetDropdownLookupValue('taxpayer_status');

  const { data: industryCodeData, isLoading: isIndustryCodeLoading } =
    useGetDropdownIndustryCode();
  const { data: taxOfficeData, isLoading: isTaxOfficeLoading } =
    useGetDropdownTaxOffice();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setEmptyField([]);
    }
  }, [modal]);

  const mandatoryFields: (keyof TaxpayerForm)[] = [
    'tax_number',
    'company_name',
    'address',
    'city',
    'state_province',
    'postal_code',
    'is_vat_registered',
    'is_pkp',
    'vat_number',
    'taxpayer_type_id',
    'taxpayer_status_id',
    'business_type',
    'industry_code',
    'tax_office_code',
    'email',
    'phone',
    'registration_date',
    'is_group_member',
    'income_tax_calculation_method',
  ];

  const mandatoryValidation = () => {
    const requiredField: string[] = [];
    mandatoryFields.forEach(field => {
      const value = form[field];
      if (
        value === undefined ||
        value === null ||
        (typeof value === 'string' && value.trim() === '')
      ) {
        requiredField.push(field);
      }
    });
    setEmptyField(requiredField);
    return requiredField.length === 0;
  };

  const handleOnChange = <K extends keyof TaxpayerForm>(
    value: TaxpayerForm[K],
    key: K,
  ) => {
    setForm(prevForm => ({ ...prevForm, [key]: value }));
  };

  const handleCancel = () => {
    setModal(false);
    setForm(initialForm);
    setEmptyField([]);
  };

  const handleSubmit = async () => {
    if (!mandatoryValidation()) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory fields',
        icon: 'error',
        confirmButtonText: 'Close',
      });
      return;
    }

    const filteredBody = filterEmptyFields(form);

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
          await createTaxPayer(filteredBody as TaxpayerForm);
          setModal(false);
          setForm(initialForm);
          setEmptyField([]);
          Swal.fire('Saved!', 'Your taxpayer has been saved.', 'success').then(
            () => {
              refetch();
            },
          );
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const handleClose = () => {
    setModal(false);
    setForm(initialForm);
    setEmptyField([]);
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleClose}>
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('add')} {t('taxpayer')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  {(Object.keys(initialForm) as (keyof TaxpayerForm)[]).map(
                    key => {
                      // Helper for dropdown onChange
                      const getDropdownValue = (
                        item:
                          | string
                          | LookupValueDropdownItem
                          | IndustryCodeDropdownItem
                          | TaxOfficeDropdownItem
                          | null
                          | undefined,
                      ) => getIdOrCode(item);

                      if (key === 'taxpayer_type_id') {
                        // Dropdown for taxpayer_type_id, allow manual input
                        return (
                          <div key={key}>
                            <label htmlFor={key}>
                              {t(key)}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <DropdownApiSearch<LookupValueDropdownItem>
                              label=''
                              value={form.taxpayer_type_id}
                              allowCustomInput={true}
                              customValueLabel={input =>
                                t('use_custom_value') ||
                                `Gunakan kode manual: "${input}"`
                              }
                              onChange={item =>
                                handleOnChange(
                                  getDropdownValue(item),
                                  'taxpayer_type_id',
                                )
                              }
                              placeholder={t('choose_option')}
                              useApiHook={() => ({
                                data: taxpayerTypeData,
                                isLoading: isTaxpayerTypeLoading,
                                error: undefined,
                              })}
                              getOptions={data =>
                                data &&
                                typeof data === 'object' &&
                                'data' in data
                                  ? (
                                      data as {
                                        data: LookupValueDropdownItem[];
                                      }
                                    ).data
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
                            {emptyField.includes(key) && (
                              <div className='text-red-500 text-xs mt-1'>
                                {t('field_required')}
                              </div>
                            )}
                          </div>
                        );
                      }
                      if (key === 'taxpayer_status_id') {
                        // Dropdown for taxpayer_status_id, allow manual input
                        return (
                          <div key={key}>
                            <label htmlFor={key}>
                              {t(key)}
                              <span style={{ color: 'red' }}>*</span>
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
                                handleOnChange(
                                  getDropdownValue(item),
                                  'taxpayer_status_id',
                                )
                              }
                              placeholder={t('choose_option')}
                              useApiHook={() => ({
                                data: taxpayerStatusData,
                                isLoading: isTaxpayerStatusLoading,
                                error: undefined,
                              })}
                              getOptions={data =>
                                data &&
                                typeof data === 'object' &&
                                'data' in data
                                  ? (
                                      data as {
                                        data: LookupValueDropdownItem[];
                                      }
                                    ).data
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
                            {emptyField.includes(key) && (
                              <div className='text-red-500 text-xs mt-1'>
                                {t('field_required')}
                              </div>
                            )}
                          </div>
                        );
                      }
                      if (key === 'industry_code') {
                        return (
                          <div key={key}>
                            <label htmlFor={key}>
                              {t(key)}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <DropdownApiSearch<IndustryCodeDropdownItem>
                              label=''
                              value={form.industry_code}
                              allowCustomInput={true}
                              customValueLabel={input =>
                                t('use_custom_value') ||
                                `Gunakan kode manual: "${input}"`
                              }
                              onChange={item =>
                                handleOnChange(
                                  getDropdownValue(item),
                                  'industry_code',
                                )
                              }
                              placeholder={t('choose_option')}
                              useApiHook={() => ({
                                data: industryCodeData,
                                isLoading: isIndustryCodeLoading,
                                error: undefined,
                              })}
                              getOptions={data =>
                                data &&
                                typeof data === 'object' &&
                                'data' in data
                                  ? (
                                      data as {
                                        data: IndustryCodeDropdownItem[];
                                      }
                                    ).data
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
                            {emptyField.includes(key) && (
                              <div className='text-red-500 text-xs mt-1'>
                                {t('field_required')}
                              </div>
                            )}
                          </div>
                        );
                      }
                      if (key === 'tax_office_code') {
                        return (
                          <div key={key}>
                            <label htmlFor={key}>
                              {t(key)}
                              <span style={{ color: 'red' }}>*</span>
                            </label>
                            <DropdownApiSearch<TaxOfficeDropdownItem>
                              label=''
                              value={form.tax_office_code}
                              allowCustomInput={true}
                              customValueLabel={input =>
                                t('use_custom_value') ||
                                `Gunakan kode manual: "${input}"`
                              }
                              onChange={item =>
                                handleOnChange(
                                  getDropdownValue(item),
                                  'tax_office_code',
                                )
                              }
                              placeholder={t('choose_option')}
                              useApiHook={() => ({
                                data: taxOfficeData,
                                isLoading: isTaxOfficeLoading,
                                error: undefined,
                              })}
                              getOptions={data =>
                                data &&
                                typeof data === 'object' &&
                                'data' in data
                                  ? (
                                      data as {
                                        data: TaxOfficeDropdownItem[];
                                      }
                                    ).data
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
                            {emptyField.includes(key) && (
                              <div className='text-red-500 text-xs mt-1'>
                                {t('field_required')}
                              </div>
                            )}
                          </div>
                        );
                      }
                      // For date fields, use input type="date"
                      if (
                        key === 'api_credential_expiry' ||
                        key === 'certificate_valid_from' ||
                        key === 'certificate_valid_to'
                      ) {
                        return (
                          <div key={key}>
                            <label htmlFor={key}>{t(key)}</label>
                            <input
                              id={key}
                              name={key}
                              type='date'
                              className='form-input'
                              value={
                                form[key]
                                  ? (form[key] as string).slice(0, 10)
                                  : ''
                              }
                              onChange={e =>
                                handleOnChange(e.target.value, key)
                              }
                            />
                          </div>
                        );
                      }
                      return (
                        <div key={key}>
                          <label htmlFor={key}>
                            {t(key)}
                            {mandatoryFields.includes(key) ? (
                              <span style={{ color: 'red' }}>*</span>
                            ) : null}
                          </label>
                          {typeof initialForm[key] === 'boolean' ? (
                            <select
                              id={key}
                              name={key}
                              className='form-input'
                              value={form[key] ? 'true' : 'false'}
                              onChange={e =>
                                handleOnChange(e.target.value === 'true', key)
                              }
                              style={{
                                borderColor: emptyField.includes(key)
                                  ? 'red'
                                  : '',
                              }}
                            >
                              <option value='false'>{t('no')}</option>
                              <option value='true'>{t('yes')}</option>
                            </select>
                          ) : key.toLowerCase().includes('date') ? (
                            <input
                              id={key}
                              name={key}
                              type='date'
                              className='form-input'
                              value={
                                form[key]
                                  ? (form[key] as string).slice(0, 10)
                                  : ''
                              }
                              onChange={e =>
                                handleOnChange(e.target.value, key)
                              }
                              style={{
                                borderColor: emptyField.includes(key)
                                  ? 'red'
                                  : '',
                              }}
                            />
                          ) : (
                            <input
                              id={key}
                              name={key}
                              type={key === 'email' ? 'email' : 'text'}
                              className='form-input'
                              placeholder={t(key)}
                              value={
                                form[key] === null || form[key] === undefined
                                  ? ''
                                  : (form[key] as string)
                              }
                              onChange={e =>
                                handleOnChange(e.target.value, key)
                              }
                              style={{
                                borderColor: emptyField.includes(key)
                                  ? 'red'
                                  : '',
                              }}
                            />
                          )}
                        </div>
                      );
                    },
                  )}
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

export default ModalCreateTaxPayer;
