import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
// (removed duplicated imports below)
import type { TaxPeriodForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/types';
import { useBulkCreateTaxPeriod } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/useBulkCreateTaxPeriod';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

// duplicate imports cleanup done above
interface ModalBulkTaxPeriodProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxPeriodForm = {
  taxpayer_id: '',
  tax_type_id: '',
  period_month: new Date().getMonth() + 1,
  period_year: new Date().getFullYear(),
  start_date: new Date().toISOString().slice(0, 10),
  end_date: new Date().toISOString().slice(0, 10),
  filing_deadline: new Date().toISOString().slice(0, 10),
  payment_deadline: new Date().toISOString().slice(0, 10),
  filing_status_id: '',
  payment_status_id: '',
  locked_by_system: false,
  locked_date: null,
  notes: '',
};

// Mandatory fields must match DTO/model (locked_date, notes are optional)
const mandatoryFields: (keyof TaxPeriodForm)[] = [
  'taxpayer_id',
  'tax_type_id',
  'period_month',
  'period_year',
  'start_date',
  'end_date',
  'filing_deadline',
  'payment_deadline',
  'filing_status_id',
  'payment_status_id',
  'locked_by_system',
];

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (typeof value === 'boolean') {
      result[key as keyof T] = value as T[keyof T];
      return;
    }
    if (typeof value === 'number' && !isNaN(value)) {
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

const ModalBulkTaxPeriod = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxPeriodProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxPeriodForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkCreateTaxPeriod();

  const { data: paymentStatusData, isLoading: isPaymentStatusLoading } =
    useGetDropdownLookupValue('payment_status');
  const { data: filingStatusData, isLoading: isFilingStatusLoading } =
    useGetDropdownLookupValue('filing_status');
  const { data: taxTypeDropdown, isLoading: isTaxTypeLoading } =
    useGetDropdownTaxType();
  const { data: taxpayerDropdown, isLoading: isTaxpayerLoading } =
    useGetDropdownTaxpayer();

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const keys = Object.keys(initialRow) as (keyof TaxPeriodForm)[];
    const newRows = lines.map(line => {
      let parts = line.split('\t');
      if (parts.length < keys.length) parts = line.split(',');
      if (parts.length < keys.length) parts = line.split(';');
      const row: Record<string, unknown> = {};
      keys.forEach((k, i) => {
        const rawVal = parts[i];
        if (typeof initialRow[k] === 'boolean') {
          row[k] =
            rawVal !== undefined &&
            String(rawVal).trim().toLowerCase() === 'true';
        } else if (typeof initialRow[k] === 'number') {
          row[k] =
            rawVal !== undefined && rawVal !== null && rawVal !== ''
              ? Number(rawVal)
              : 0;
        } else {
          row[k] = rawVal ?? '';
        }
      });
      return row as unknown as TaxPeriodForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean | number,
    idx: number,
    field: keyof TaxPeriodForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

  function getIdOrCode(
    item:
      | string
      | LookupValueDropdownItem
      | TaxTypeDropdownItem
      | TaxpayerDropdown
      | null
      | undefined,
  ): string {
    if (item && typeof item === 'object') {
      if ('id' in item && item.id) return String(item.id);
      if ('code' in item && (item as LookupValueDropdownItem).code)
        return String((item as LookupValueDropdownItem).code);
    }
    if (typeof item === 'string') return item;
    return '';
  }

  const handleDropdownChange = (
    value:
      | string
      | LookupValueDropdownItem
      | TaxTypeDropdownItem
      | TaxpayerDropdown
      | null,
    idx: number,
    field: keyof TaxPeriodForm,
  ) => {
    let valToSave = '';
    if (value === null || value === undefined) {
      valToSave = '';
    } else if (field === 'taxpayer_id') {
      // Save taxpayer_id as the selected item's id
      if (typeof value === 'object' && 'id' in value && value.id) {
        valToSave = String(value.id);
      }
    } else if (field === 'tax_type_id') {
      // Save tax_type_id as id
      if (typeof value === 'object' && 'id' in value && value.id) {
        valToSave = String(value.id);
      }
    } else if (field === 'filing_status_id' || field === 'payment_status_id') {
      // Lookup values: accept id or code
      valToSave = getIdOrCode(value as LookupValueDropdownItem | string);
    } else {
      valToSave = getIdOrCode(value as string);
    }
    handleChange(valToSave, idx, field);
  };

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));

  const validateRows = () =>
    rows.every(row =>
      mandatoryFields.every(field => {
        const value = row[field];
        if (typeof value === 'boolean') return true;
        if (typeof value === 'number') return !isNaN(value);
        return (
          value !== undefined &&
          value !== null &&
          !(typeof value === 'string' && value.trim() === '')
        );
      }),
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
      const filteredRows = rows.map(filterEmptyFields);
      await bulkCreate(filteredRows as TaxPeriodForm[]);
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('bulk_insert')} {t('tax_period') || 'Tax Period'}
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
                    {t('example')}:
                    <code>
                      TP1,TXTYPE01,1,2024,2024-01-01,2024-01-31,2024-02-10,2024-02-10,FILED,PAID,false,,Notes
                    </code>
                  </small>
                </div>
                <div className='overflow-x-auto'>
                  <table className='w-full table-auto border text-left'>
                    <thead>
                      <tr>
                        {Object.keys(initialRow).map(key => (
                          <th key={key} style={{ minWidth: 120 }}>
                            {t(key)}{' '}
                            {mandatoryFields.includes(
                              key as keyof TaxPeriodForm,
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
                            Object.keys(initialRow) as (keyof TaxPeriodForm)[]
                          ).map((key: keyof TaxPeriodForm) => {
                            if (key === 'taxpayer_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxpayerDropdown>
                                    width='w-[260px]'
                                    label=''
                                    value={row.taxpayer_id}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={() => ({
                                      data: taxpayerDropdown,
                                      isLoading: isTaxpayerLoading,
                                      error: undefined,
                                    })}
                                    dropdownMenuWidth={600}
                                    getOptions={data =>
                                      Array.isArray(data) ? data : []
                                    }
                                    getLabel={item =>
                                      item.tax_number && item.company_name
                                        ? `${item.tax_number} - ${item.company_name}`
                                        : item.tax_number ||
                                          item.company_name ||
                                          ''
                                    }
                                    getValue={item =>
                                      item.id ? item.id : item.tax_number
                                    }
                                    searchFilter={(item, search) =>
                                      (item.tax_number
                                        ? item.tax_number
                                            .toLowerCase()
                                            .includes(search.toLowerCase())
                                        : false) ||
                                      (item.company_name
                                        ? item.company_name
                                            .toLowerCase()
                                            .includes(search.toLowerCase())
                                        : false)
                                    }
                                  />
                                </td>
                              );
                            }
                            if (key === 'tax_type_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxTypeDropdownItem>
                                    width='w-[220px]'
                                    label=''
                                    value={row.tax_type_id}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Manual: "${input}"`
                                    }
                                    dropdownMenuWidth={300}
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={() => ({
                                      data: taxTypeDropdown,
                                      isLoading: isTaxTypeLoading,
                                      error: undefined,
                                    })}
                                    getOptions={data =>
                                      data &&
                                      typeof data === 'object' &&
                                      'data' in data
                                        ? (
                                            data as {
                                              data: TaxTypeDropdownItem[];
                                            }
                                          ).data
                                        : []
                                    }
                                    getLabel={item =>
                                      item.code && item.name
                                        ? `${item.code} - ${item.name}`
                                        : item.code || item.name || ''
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
                            if (
                              key === 'filing_status_id' ||
                              key === 'payment_status_id'
                            ) {
                              const isFiling = key === 'filing_status_id';
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<LookupValueDropdownItem>
                                    width='w-[200px]'
                                    label=''
                                    value={String(row[key] ?? '')}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Gunakan kode manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    dropdownMenuWidth={250}
                                    placeholder={t('choose_option')}
                                    useApiHook={() => ({
                                      data: isFiling
                                        ? filingStatusData
                                        : paymentStatusData,
                                      isLoading: isFiling
                                        ? isFilingStatusLoading
                                        : isPaymentStatusLoading,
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
                            // Boolean fields
                            if (typeof initialRow[key] === 'boolean') {
                              return (
                                <td key={key}>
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
                                </td>
                              );
                            }
                            // Number fields
                            if (typeof initialRow[key] === 'number') {
                              let inputValue: string | number = '';
                              if (row[key] !== null && row[key] !== undefined) {
                                if (
                                  typeof row[key] === 'number' ||
                                  typeof row[key] === 'string'
                                ) {
                                  inputValue = row[key] as string | number;
                                }
                              }
                              return (
                                <td key={key}>
                                  <input
                                    value={inputValue}
                                    type='number'
                                    className='form-input'
                                    onChange={e =>
                                      handleChange(
                                        Number(e.target.value),
                                        idx,
                                        key,
                                      )
                                    }
                                  />
                                </td>
                              );
                            }
                            // Default text fields
                            // Type-safe value for input
                            let inputValue: string | number = '';
                            if (row[key] !== null && row[key] !== undefined) {
                              if (
                                typeof row[key] === 'string' ||
                                typeof row[key] === 'number'
                              ) {
                                inputValue = row[key] as string | number;
                              }
                            }
                            return (
                              <td key={key}>
                                <input
                                  value={inputValue}
                                  type='text'
                                  className='form-input'
                                  onChange={e =>
                                    handleChange(e.target.value, idx, key)
                                  }
                                />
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

export default ModalBulkTaxPeriod;
