import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  TaxpayerBranchDropdownItem,
  TaxpayerBranchDropdownResponse,
} from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';
import { useGetDropdownTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetDropdownTaxPayerBranch';
import type { TaxSettingForm } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';
import { useBulkCreateTaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/useBulkCreateTaxSetting';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

// duplicate imports cleanup done above
interface ModalBulkTaxSettingProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxSettingForm = {
  taxpayer_id: '',
  branch_id: '',
  code: '',
  name: '',
  value: '',
  value_type: '',
  setting_scope: '',
  notes: '',
};

const mandatoryFields: (keyof TaxSettingForm)[] = [
  'taxpayer_id',
  'code',
  'name',
  'value',
  'value_type',
  'setting_scope',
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

const ModalBulkTaxSetting = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxSettingProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxSettingForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync: bulkCreate } = useBulkCreateTaxSetting();
  const taxpayerQuery = useGetDropdownTaxpayer();
  const branchQuery = useGetDropdownTaxpayerBranch(undefined); // dynamic per row later
  const branchOptions: TaxpayerBranchDropdownItem[] = Array.isArray(
    (branchQuery.data as TaxpayerBranchDropdownResponse | undefined)?.data,
  )
    ? (branchQuery.data as TaxpayerBranchDropdownResponse).data
    : [];
  const taxpayerDropdown = taxpayerQuery.data as TaxpayerDropdown[] | undefined;

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const keys = Object.keys(initialRow) as (keyof TaxSettingForm)[];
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
      return row as unknown as TaxSettingForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean | number,
    idx: number,
    field: keyof TaxSettingForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

  const handleDropdownChange = (
    value: string | TaxpayerDropdown | TaxpayerBranchDropdownItem | null,
    idx: number,
    field: keyof TaxSettingForm,
  ) => {
    let val = '';
    if (value && typeof value === 'object' && 'id' in value)
      val = String(value.id);
    else if (typeof value === 'string') val = value;
    handleChange(val, idx, field);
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
      await bulkCreate(filteredRows as TaxSettingForm[]);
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
                  {t('bulk_insert')} {t('tax_setting') || 'Tax Setting'}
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
                      taxpayer123,branchA,CODE001,Setting
                      Name,123,NUMBER,GLOBAL,Optional notes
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
                              key as keyof TaxSettingForm,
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
                            Object.keys(initialRow) as (keyof TaxSettingForm)[]
                          ).map((key: keyof TaxSettingForm) => {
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
                                      isLoading: taxpayerQuery.isLoading,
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
                            if (key === 'branch_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxpayerBranchDropdownItem>
                                    width='w-[220px]'
                                    label=''
                                    value={row.branch_id ?? ''}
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
                                      data: branchOptions,
                                      isLoading: branchQuery.isLoading,
                                      error: undefined,
                                    })}
                                    getOptions={data =>
                                      Array.isArray(data) ? data : []
                                    }
                                    getLabel={item =>
                                      item.branch_code && item.branch_name
                                        ? `${item.branch_code} - ${item.branch_name}`
                                        : item.branch_code ||
                                          item.branch_name ||
                                          ''
                                    }
                                    getValue={item => item.id}
                                    searchFilter={(item, search) =>
                                      (item.branch_code
                                        ? item.branch_code
                                            .toLowerCase()
                                            .includes(search.toLowerCase())
                                        : false) ||
                                      (item.branch_name
                                        ? item.branch_name
                                            .toLowerCase()
                                            .includes(search.toLowerCase())
                                        : false)
                                    }
                                  />
                                </td>
                              );
                            }
                            // All remaining fields text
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

export default ModalBulkTaxSetting;
