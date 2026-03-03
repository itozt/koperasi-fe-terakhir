import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { DepositTypeCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';
import { useGetDropdownDepositTypeCode } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/useGetDropdownDepositTypeCode';
import type { TaxAccountCodeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';
import { useGetDropdownTaxAccountCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/useGetDropdownTaxAccountCode';
import type { TaxAccountDepositTypeMappingForm } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/types';
import { useBulkCreateTaxAccountDepositTypeMapping } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/useBulkCreateTaxAccountDepositTypeMapping';
import type { TaxTypeDropdownItem } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';
import { useGetDropdownTaxType } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/useGetDropdownTaxType';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface ModalBulkProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxAccountDepositTypeMappingForm = {
  tax_account_code: '',
  deposit_type_code: '',
  tax_type_id: '',
  description: '',
};

const mandatoryFields: (keyof TaxAccountDepositTypeMappingForm)[] = [
  'tax_account_code',
  'deposit_type_code',
  'tax_type_id',
  'description',
];

function filterEmptyFields<T extends object>(obj: T): Partial<T> {
  const result: Partial<T> = {};
  Object.entries(obj).forEach(([key, value]) => {
    if (
      value !== undefined &&
      value !== null &&
      !(typeof value === 'string' && value.trim() === '')
    )
      result[key as keyof T] = value as T[keyof T];
  });
  return result;
}

// Type guards to narrow dropdown selection values
function isTaxTypeItem(v: unknown): v is TaxTypeDropdownItem {
  return typeof v === 'object' && v !== null && 'id' in v;
}
function isTaxAccountCodeItem(v: unknown): v is TaxAccountCodeDropdownItem {
  return typeof v === 'object' && v !== null && 'code' in v;
}
function isDepositTypeCodeItem(v: unknown): v is DepositTypeCodeDropdownItem {
  return typeof v === 'object' && v !== null && 'code' in v;
}

// Safe extractors to avoid accidental '[object Object]' stringification
const extractId = (val: unknown): string => {
  if (isTaxTypeItem(val)) return String(val.id ?? '');
  if (typeof val === 'string') return val;
  if (val == null) return '';
  return '';
};
const extractCode = (val: unknown): string => {
  if (isTaxAccountCodeItem(val) || isDepositTypeCodeItem(val))
    return String((val as { code?: unknown }).code ?? '');
  if (typeof val === 'string') return val;
  if (val == null) return '';
  return '';
};

const ModalBulkTaxAccountDepositTypeMapping = ({
  show,
  onClose,
  refetch,
}: ModalBulkProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxAccountDepositTypeMappingForm[]>([
    { ...initialRow },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } =
    useBulkCreateTaxAccountDepositTypeMapping();

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const keys = Object.keys(
      initialRow,
    ) as (keyof TaxAccountDepositTypeMappingForm)[];
    const newRows = lines.map(line => {
      let parts = line.split('\t');
      if (parts.length < keys.length) parts = line.split(',');
      if (parts.length < keys.length) parts = line.split(';');
      const row: Record<string, unknown> = {};
      keys.forEach((k, i) => {
        const rawVal = parts[i];
        row[k] = rawVal ?? '';
      });
      return row as unknown as TaxAccountDepositTypeMappingForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string,
    idx: number,
    field: keyof TaxAccountDepositTypeMappingForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

  const handleDropdownChange = (
    value: unknown,
    idx: number,
    field: keyof TaxAccountDepositTypeMappingForm,
  ) => {
    let valToSave = '';
    if (value == null) valToSave = '';
    else if (field === 'tax_type_id') valToSave = extractId(value);
    else if (field === 'tax_account_code' || field === 'deposit_type_code')
      valToSave = extractCode(value);
    else if (typeof value === 'string') valToSave = value;
    handleChange(valToSave, idx, field);
  };

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));

  const validateRows = () =>
    rows.every(row =>
      mandatoryFields.every(field => {
        const value = row[field];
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
      await bulkCreate(filteredRows as TaxAccountDepositTypeMappingForm[]);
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
                  {t('bulk_create')}{' '}
                  {t('tax_account_deposit_type_mapping') || 'Mappings'}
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
                    <code>ACC001,DEP01,TXTYPE01,Description sample</code>
                  </small>
                </div>
                <div className='overflow-x-auto'>
                  <table className='w-full table-auto border text-left'>
                    <thead>
                      <tr>
                        {Object.keys(initialRow).map(key => (
                          <th key={key} style={{ minWidth: 140 }}>
                            {t(key)}{' '}
                            {mandatoryFields.includes(
                              key as keyof TaxAccountDepositTypeMappingForm,
                            ) && <span style={{ color: 'red' }}>*</span>}
                          </th>
                        ))}
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, idx) => (
                        <tr key={idx}>
                          {(
                            Object.keys(
                              initialRow,
                            ) as (keyof TaxAccountDepositTypeMappingForm)[]
                          ).map(key => {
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
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={useGetDropdownTaxType}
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
                                    getValue={item => item.id}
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
                            if (key === 'tax_account_code') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxAccountCodeDropdownItem>
                                    width='w-[220px]'
                                    label=''
                                    value={row.tax_account_code}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={useGetDropdownTaxAccountCode}
                                    getOptions={data =>
                                      data &&
                                      typeof data === 'object' &&
                                      'data' in data
                                        ? (
                                            data as {
                                              data: TaxAccountCodeDropdownItem[];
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
                            if (key === 'deposit_type_code') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<DepositTypeCodeDropdownItem>
                                    width='w-[220px]'
                                    label=''
                                    value={row.deposit_type_code}
                                    allowCustomInput={true}
                                    customValueLabel={input =>
                                      t('use_custom_value') ||
                                      `Manual: "${input}"`
                                    }
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={useGetDropdownDepositTypeCode}
                                    getOptions={data =>
                                      data &&
                                      typeof data === 'object' &&
                                      'data' in data
                                        ? (
                                            data as {
                                              data: DepositTypeCodeDropdownItem[];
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
                            // description default text input
                            const val = row[key] ?? '';
                            return (
                              <td key={key}>
                                <input
                                  type='text'
                                  className='form-input'
                                  value={
                                    typeof val === 'string' ||
                                    typeof val === 'number'
                                      ? val
                                      : ''
                                  }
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
                                disabled={isLoading}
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
                    disabled={isLoading}
                  >
                    {t('add')} Row
                  </button>
                  <button
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
                    type='button'
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? t('saving') || 'Saving...' : t('bulk_save')}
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

export default ModalBulkTaxAccountDepositTypeMapping;
