/* eslint-disable simple-import-sort/imports */
import { Dialog, Transition } from '@headlessui/react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';
import { X as IconX } from 'lucide-react';

import type { TaxGroupStructureForm } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/types';
import { useBulkCreateTaxGroupStructure } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/useBulkCreateTaxGroupStructure';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';

interface ModalBulkTaxGroupStructureProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxGroupStructureForm = {
  parent_taxpayer_id: '',
  child_taxpayer_id: '',
  group_relation_type: '',
  effective_date: new Date().toISOString().slice(0, 10),
  end_date: null,
  notes: '',
};

const mandatoryFields: (keyof TaxGroupStructureForm)[] = [
  'parent_taxpayer_id',
  'child_taxpayer_id',
  'group_relation_type',
  'effective_date',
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

const ModalBulkTaxGroupStructure = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxGroupStructureProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxGroupStructureForm[]>([
    { ...initialRow },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync: bulkCreate } = useBulkCreateTaxGroupStructure();

  function getId(item: string | TaxpayerDropdown | null | undefined): string {
    if (item && typeof item === 'object') {
      if ('id' in item && item.id) return item.id as string;
    }
    if (typeof item === 'string') return item;
    return '';
  }

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const keys = Object.keys(initialRow) as (keyof TaxGroupStructureForm)[];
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
      return row as unknown as TaxGroupStructureForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean | number,
    idx: number,
    field: keyof TaxGroupStructureForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

  const handleDropdownChange = (
    value: string | TaxpayerDropdown | null,
    idx: number,
    field: keyof TaxGroupStructureForm,
  ) => {
    let valToSave = '';
    if (value === null || value === undefined) valToSave = '';
    else {
      valToSave = getId(value);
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
      const filteredRows = rows
        .filter(
          r =>
            r.parent_taxpayer_id &&
            r.child_taxpayer_id &&
            r.parent_taxpayer_id !== r.child_taxpayer_id,
        )
        .map(filterEmptyFields);
      await bulkCreate(filteredRows as TaxGroupStructureForm[]);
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
                  {t('bulk_insert')}{' '}
                  {t('tax_group_structure') || 'Tax Group Structure'}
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
                      9b8a1c37-1a2b-4c3d-9e0f-112233445566,3f91d0a2-5b6c-4d7e-8f90-223344556677,PARENT_CHILD,2024-01-01,,Catatan
                    </code>
                    <br />
                    <em>Gunakan Taxpayer ID (UUID), bukan tax number.</em>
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
                              key as keyof TaxGroupStructureForm,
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
                            Object.keys(
                              initialRow,
                            ) as (keyof TaxGroupStructureForm)[]
                          ).map(key => {
                            if (key === 'parent_taxpayer_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxpayerDropdown>
                                    width='w-[220px]'
                                    label=''
                                    value={row.parent_taxpayer_id}
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={useGetDropdownTaxpayer}
                                    getOptions={data =>
                                      (Array.isArray(data)
                                        ? data
                                        : []) as TaxpayerDropdown[]
                                    }
                                    getLabel={item =>
                                      item.tax_number && item.company_name
                                        ? `${item.tax_number} - ${item.company_name}`
                                        : item.tax_number ||
                                          item.company_name ||
                                          ''
                                    }
                                    getValue={item => item.id}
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
                            if (key === 'child_taxpayer_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxpayerDropdown>
                                    width='w-[220px]'
                                    label=''
                                    value={row.child_taxpayer_id}
                                    onChange={item =>
                                      handleDropdownChange(item, idx, key)
                                    }
                                    placeholder={t('choose_option')}
                                    useApiHook={useGetDropdownTaxpayer}
                                    getOptions={data =>
                                      (Array.isArray(data)
                                        ? data
                                        : []) as TaxpayerDropdown[]
                                    }
                                    getLabel={item =>
                                      item.tax_number && item.company_name
                                        ? `${item.tax_number} - ${item.company_name}`
                                        : item.tax_number ||
                                          item.company_name ||
                                          ''
                                    }
                                    getValue={item => item.id}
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
                            // Date fields
                            if (
                              key === 'effective_date' ||
                              key === 'end_date'
                            ) {
                              const dateVal =
                                (row[key] as string | null | undefined) ?? '';
                              return (
                                <td key={key}>
                                  <input
                                    value={dateVal}
                                    type='date'
                                    className='form-input'
                                    onChange={e =>
                                      handleChange(e.target.value, idx, key)
                                    }
                                  />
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

export default ModalBulkTaxGroupStructure;
