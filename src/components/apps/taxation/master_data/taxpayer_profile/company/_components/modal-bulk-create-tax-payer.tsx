import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { IndustryCodeDropdownItem } from '@/hooks/taxation/master_data/tax_references/industry_code/types';
import { useGetDropdownIndustryCode } from '@/hooks/taxation/master_data/tax_references/industry_code/useGetDropdownIndustryCode';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxOfficeDropdownItem } from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useGetDropdownTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetDropdownTaxOffice';
import type { TaxpayerForm } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useBulkCreateTaxPayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useBulkCreateTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface ModalBulkTaxPayerProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxpayerForm = {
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
  (Object.entries(obj) as Array<[keyof T, unknown]>).forEach(([key, value]) => {
    // keep all booleans (including false)
    if (typeof value === 'boolean') {
      result[key] = value as T[keyof T];
      return;
    }
    // keep numbers (including 0) when finite
    if (typeof value === 'number' && Number.isFinite(value)) {
      result[key] = value as T[keyof T];
      return;
    }
    // keep Date values
    if (value instanceof Date) {
      result[key] = value as T[keyof T];
      return;
    }
    // keep non-empty strings and any other defined, non-null values
    if (
      value !== undefined &&
      value !== null &&
      !(typeof value === 'string' && value.trim() === '')
    ) {
      result[key] = value as T[keyof T];
    }
  });
  return result;
}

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

const ModalBulkTaxPayer = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxPayerProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxpayerForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkCreateTaxPayer();

  const { data: taxpayerTypeData, isLoading: isTaxpayerTypeLoading } =
    useGetDropdownLookupValue('taxpayer_type');
  const { data: taxpayerStatusData, isLoading: isTaxpayerStatusLoading } =
    useGetDropdownLookupValue('taxpayer_status');

  const { data: industryCodeData, isLoading: isIndustryCodeLoading } =
    useGetDropdownIndustryCode();
  const { data: taxOfficeData, isLoading: isTaxOfficeLoading } =
    useGetDropdownTaxOffice();

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const newRows = lines.map(line => {
      let parts = line.split('\t');
      if (parts.length < Object.keys(initialRow).length)
        parts = line.split(',');
      if (parts.length < Object.keys(initialRow).length)
        parts = line.split(';');
      const keys = Object.keys(initialRow) as (keyof TaxpayerForm)[];
      const row: Record<string, unknown> = {};
      keys.forEach((k, i) => {
        const rawVal = parts[i];
        const val: string | undefined =
          rawVal === null || rawVal === undefined || rawVal === ''
            ? undefined
            : rawVal;
        if (typeof initialRow[k] === 'boolean') {
          row[k] =
            val !== undefined && String(val).trim().toLowerCase() === 'true';
        } else if (
          k === 'api_credential_expiry' ||
          k === 'certificate_valid_from' ||
          k === 'certificate_valid_to' ||
          k.toLowerCase().includes('date')
        ) {
          row[k] = val;
        } else if (
          typeof initialRow[k] === 'string' ||
          initialRow[k] === null ||
          typeof initialRow[k] === 'undefined'
        ) {
          row[k] = val;
        }
      });
      return row as unknown as TaxpayerForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean,
    idx: number,
    field: keyof TaxpayerForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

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

  const handleDropdownChange = (
    value:
      | string
      | LookupValueDropdownItem
      | IndustryCodeDropdownItem
      | TaxOfficeDropdownItem
      | null,
    idx: number,
    field: keyof TaxpayerForm,
  ) => {
    let valToSave = '';
    if (value === null || value === undefined) valToSave = '';
    else {
      valToSave = getIdOrCode(value);
    }
    handleChange(valToSave, idx, field);
  };

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));

  const validateRows = () =>
    rows.every(row =>
      mandatoryFields.every(
        field =>
          row[field] !== undefined &&
          row[field] !== null &&
          !(
            typeof row[field] === 'string' &&
            (row[field] as string).trim() === ''
          ),
      ),
    );

  const handleCancel = () => {
    setRows([{ ...initialRow }]);
    onClose();
  };

  const handleSubmit = async () => {
    if (!validateRows()) {
      Swal.fire(
        'Error',
        'All mandatory fields are required for each row',
        'error',
      );
      return;
    }
    setIsLoading(true);
    try {
      const filteredRows: Partial<TaxpayerForm>[] = rows.map(row =>
        filterEmptyFields<TaxpayerForm>(row),
      );
      await bulkCreate({ payload: filteredRows as unknown as TaxpayerForm[] });
      Swal.fire('Success', 'Bulk insert successful!', 'success');
      setRows([{ ...initialRow }]);
      refetch();
      onClose();
    } catch {
      Swal.fire('Error', 'Bulk insert failed', 'error');
    }
    setIsLoading(false);
  };

  const handleClose = () => {
    setRows([{ ...initialRow }]);
    onClose();
  };

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as='div' open={show} onClose={handleClose}>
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-7xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('bulk_insert')} {t('taxpayer')}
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
                <div className='mb-4'>
                  <label htmlFor='bulk-paste'>
                    {t('paste_from_csv_or_excel')}
                  </label>
                  <textarea
                    id='bulk-paste'
                    className='form-input w-full'
                    rows={4}
                    placeholder={`Paste rows from Excel or CSV here (${Object.keys(
                      initialRow,
                    ).join(', ')})`}
                    onPaste={handlePaste}
                  />
                  <small className='text-gray-500'>
                    {t('example')}:{' '}
                    <code>
                      NPWP123,BRANCH01,PT ABC,John Doe,PT,ACT123,,Jl.
                      Sudirman,Jakarta,DKI,12345,true,true,VAT123,TYPE1,STAT1,TRD,IND001,KPP001,email@abc.com,08123456789,1234567890,2023-01-01,2023-01-01,2024-01-01,2025-01-01,true,CERT123,2024-01-01,2025-01-01,EFIN123,API001,2025-01-01,NET
                    </code>
                  </small>
                </div>
                <div className='overflow-x-auto'>
                  <table className='w-full table-auto border text-left'>
                    <thead>
                      <tr>
                        {Object.keys(initialRow).map(key => (
                          <th key={key} style={{ minWidth: 120 }}>
                            {t(key)}
                            {mandatoryFields.includes(
                              key as keyof TaxpayerForm,
                            ) && <span style={{ color: 'red' }}>*</span>}
                          </th>
                        ))}
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, idx) => (
                        <tr key={idx}>
                          {(
                            Object.keys(initialRow) as (keyof TaxpayerForm)[]
                          ).map(key => {
                            if (key === 'taxpayer_type_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<LookupValueDropdownItem>
                                    width='w-[200px]'
                                    label=''
                                    value={row.taxpayer_type_id}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Gunakan kode manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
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
                                    getValue={item =>
                                      item.id ? item.id : item.code
                                    }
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
                                </td>
                              );
                            }
                            if (key === 'taxpayer_status_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<LookupValueDropdownItem>
                                    width='w-[200px]'
                                    label=''
                                    value={row.taxpayer_status_id}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Gunakan kode manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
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
                                    getValue={item =>
                                      item.id ? item.id : item.code
                                    }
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
                                </td>
                              );
                            }
                            if (key === 'industry_code') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<IndustryCodeDropdownItem>
                                    width='w-[200px]'
                                    label=''
                                    value={row.industry_code}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Gunakan kode manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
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
                                </td>
                              );
                            }
                            if (key === 'tax_office_code') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxOfficeDropdownItem>
                                    width='w-[200px]'
                                    label=''
                                    value={row.tax_office_code}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Gunakan kode manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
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
                                </td>
                              );
                            }
                            // Render input type=date for specific fields
                            if (
                              key === 'api_credential_expiry' ||
                              key === 'certificate_valid_from' ||
                              key === 'certificate_valid_to'
                            ) {
                              return (
                                <td key={key}>
                                  <input
                                    value={
                                      row[key]
                                        ? (row[key] as string).slice(0, 10)
                                        : ''
                                    }
                                    type='date'
                                    className='form-input'
                                    onChange={e =>
                                      handleChange(e.target.value, idx, key)
                                    }
                                  />
                                </td>
                              );
                            }
                            // Default - boolean, date, or text
                            return (
                              <td key={key}>
                                {typeof initialRow[key] === 'boolean' ? (
                                  <select
                                    className='form-input'
                                    value={row[key] ? 'true' : 'false'}
                                    onChange={e =>
                                      handleChange(
                                        e.target.value === 'true',
                                        idx,
                                        key,
                                      )
                                    }
                                  >
                                    <option value='false'>{t('no')}</option>
                                    <option value='true'>{t('yes')}</option>
                                  </select>
                                ) : key.toLowerCase().includes('date') ? (
                                  <input
                                    value={
                                      row[key]
                                        ? (row[key] as string).slice(0, 10)
                                        : ''
                                    }
                                    type='date'
                                    className='form-input'
                                    onChange={e =>
                                      handleChange(e.target.value, idx, key)
                                    }
                                  />
                                ) : (
                                  <input
                                    value={
                                      row[key] === null ||
                                      row[key] === undefined
                                        ? ''
                                        : (row[key] as string)
                                    }
                                    type={key === 'email' ? 'email' : 'text'}
                                    className='form-input'
                                    onChange={e =>
                                      handleChange(e.target.value, idx, key)
                                    }
                                  />
                                )}
                              </td>
                            );
                          })}
                          <td>
                            {rows.length > 1 && (
                              <button
                                className='btn btn-outline-danger'
                                type='button'
                                onClick={() => handleRemoveRow(idx)}
                              >
                                ✕
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className='mt-8 flex items-center justify-end gap-2'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    className='btn btn-outline-primary'
                    type='button'
                    onClick={handleAddRow}
                  >
                    {t('add')} Row
                  </button>
                  <button
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                    type='button'
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? t('saving') : t('bulk_save')}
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

export default ModalBulkTaxPayer;
