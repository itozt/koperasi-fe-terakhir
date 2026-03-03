import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  LookupValueDropdownItem,
  LookupValueDropdownResponse,
} from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type {
  TaxOfficeDropdownItem,
  TaxOfficeDropdownResponse,
} from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useGetDropdownTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetDropdownTaxOffice';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  TaxpayerBranchDropdownItem,
  TaxpayerBranchForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';
import { useBulkCreateTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useBulkCreateTaxPayerBranch';
import { useGetDropdownTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetDropdownTaxPayerBranch';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface ModalBulkTaxpayerBranchProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxpayerBranchForm = {
  taxpayer_id: '',
  parent_branch_id: '',
  branch_code: '',
  branch_tax_id: '',
  npwp_branch_number: '',
  npwp_valid_date: '',
  branch_name: '',
  address: '',
  city: '',
  state_province: '',
  postal_code: '',
  tax_office_code: '',
  branch_status_id: '',
  phone: '',
  email: '',
  is_pkp: false,
  vat_number: '',
  can_issue_tax_invoices: false,
  reports_through_hq: false,
  certificate_serial_number: '',
  certificate_valid_from: '',
  certificate_valid_to: '',
  efin_code: '',
};

const mandatoryFields: (keyof TaxpayerBranchForm)[] = [
  'taxpayer_id',
  'branch_code',
  'branch_name',
  'address',
  'city',
  'state_province',
  'postal_code',
  'tax_office_code',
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

const ModalBulkTaxpayerBranch = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxpayerBranchProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxpayerBranchForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkCreateTaxpayerBranch();

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const keys = Object.keys(initialRow) as (keyof TaxpayerBranchForm)[];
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
      return row as unknown as TaxpayerBranchForm;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean | number,
    idx: number,
    field: keyof TaxpayerBranchForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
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
      await bulkCreate(filteredRows as TaxpayerBranchForm[]);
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('bulk_insert')} {t('branch')}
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
                      TP001,,BR001,,NPWP-01,2024-01-01,Branch A,Jl.
                      Sudirman,Jakarta,DKI,10220,317300,BST01,021123456,branch@corp.com,true,,true,false,CERT123,2024-01-01,2026-01-01,EFIN001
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
                              key as keyof TaxpayerBranchForm,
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
                            ) as (keyof TaxpayerBranchForm)[]
                          ).map(key => {
                            if (key === 'taxpayer_id') {
                              return (
                                <td key={key}>
                                  <RowTaxpayerCell
                                    value={row.taxpayer_id}
                                    onChange={(
                                      val: string | TaxpayerDropdown | null,
                                    ) =>
                                      handleChange(
                                        (typeof val === 'string'
                                          ? val
                                          : (val as TaxpayerDropdown)?.id) ??
                                          '',
                                        idx,
                                        'taxpayer_id',
                                      )
                                    }
                                  />
                                </td>
                              );
                            }
                            if (key === 'parent_branch_id') {
                              return (
                                <td key={key}>
                                  <RowParentBranchCell
                                    value={row.parent_branch_id ?? ''}
                                    onChange={val =>
                                      handleChange(
                                        typeof val === 'string'
                                          ? val
                                          : (val as TaxpayerBranchDropdownItem)
                                              .id,
                                        idx,
                                        'parent_branch_id',
                                      )
                                    }
                                  />
                                </td>
                              );
                            }
                            if (key === 'tax_office_code') {
                              return (
                                <td key={key}>
                                  <RowTaxOfficeCell
                                    value={row.tax_office_code}
                                    onChange={(
                                      val:
                                        | string
                                        | TaxOfficeDropdownItem
                                        | null,
                                    ) =>
                                      handleChange(
                                        (typeof val === 'string'
                                          ? val
                                          : (val as TaxOfficeDropdownItem)
                                              ?.code) ?? '',
                                        idx,
                                        'tax_office_code',
                                      )
                                    }
                                  />
                                </td>
                              );
                            }
                            if (key === 'branch_status_id') {
                              return (
                                <td key={key}>
                                  <RowBranchStatusCell
                                    value={row.branch_status_id ?? ''}
                                    onChange={(
                                      val:
                                        | string
                                        | LookupValueDropdownItem
                                        | null,
                                    ) =>
                                      handleChange(
                                        (typeof val === 'string'
                                          ? val
                                          : (val as LookupValueDropdownItem)
                                              ?.id) ?? '',
                                        idx,
                                        'branch_status_id',
                                      )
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

export default ModalBulkTaxpayerBranch;

// Child component to safely use hooks per row
function RowParentBranchCell({
  taxpayerId,
  value,
  onChange,
}: {
  taxpayerId?: string;
  value: string;
  onChange: (val: string | TaxpayerBranchDropdownItem | null) => void;
}) {
  const branchDropdownQuery = useGetDropdownTaxpayerBranch(
    taxpayerId ? { taxpayerId } : undefined,
  );
  const parentBranchOptions = useMemo<TaxpayerBranchDropdownItem[]>(() => {
    const res = branchDropdownQuery.data as
      | TaxpayerBranchDropdownItem[]
      | undefined;
    return res ?? [];
  }, [branchDropdownQuery.data]);

  return (
    <DropdownApiSearch
      value={value}
      onChange={onChange}
      placeholder='Parent Branch'
      width='w-full'
      dropdownMenuWidth={400}
      useApiHook={() => ({
        data: parentBranchOptions,
        isLoading: branchDropdownQuery.isLoading,
        error: branchDropdownQuery.error,
      })}
      getLabel={(item: TaxpayerBranchDropdownItem) =>
        `${item.branch_code} - ${item.branch_name}`
      }
      getValue={(item: TaxpayerBranchDropdownItem) => item.id}
      allowCustomInput={true}
    />
  );
}

// Child component: Taxpayer dropdown
function RowTaxpayerCell({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string | TaxpayerDropdown | null) => void;
}) {
  const taxpayerQuery = useGetDropdownTaxpayer();
  const taxpayerOptions = useMemo<TaxpayerDropdown[]>(() => {
    const res = taxpayerQuery.data as TaxpayerDropdown[] | undefined;
    return res ?? [];
  }, [taxpayerQuery.data]);

  return (
    <DropdownApiSearch<TaxpayerDropdown>
      value={value}
      onChange={onChange}
      placeholder='Taxpayer'
      width='w-full'
      dropdownMenuWidth={400}
      useApiHook={() => ({
        data: taxpayerOptions,
        isLoading: taxpayerQuery.isLoading,
        error: taxpayerQuery.error,
      })}
      getOptions={resp =>
        Array.isArray(resp) ? (resp as TaxpayerDropdown[]) : []
      }
      getLabel={(item: TaxpayerDropdown) =>
        `${item.tax_number} - ${item.company_name}`
      }
      getValue={(item: TaxpayerDropdown) => item.id}
      allowCustomInput={true}
    />
  );
}

// Child component: Tax office dropdown
function RowTaxOfficeCell({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string | TaxOfficeDropdownItem | null) => void;
}) {
  const taxOfficeQuery = useGetDropdownTaxOffice();
  const taxOfficeOptions = useMemo<TaxOfficeDropdownItem[]>(() => {
    const res = taxOfficeQuery.data as TaxOfficeDropdownResponse | undefined;
    return res?.data ?? [];
  }, [taxOfficeQuery.data]);

  return (
    <DropdownApiSearch<TaxOfficeDropdownItem>
      value={value}
      onChange={onChange}
      placeholder='Tax Office'
      width='w-full'
      dropdownMenuWidth={300}
      useApiHook={() => ({
        data: taxOfficeOptions,
        isLoading: taxOfficeQuery.isLoading,
        error: taxOfficeQuery.error,
      })}
      getOptions={resp =>
        Array.isArray(resp) ? (resp as TaxOfficeDropdownItem[]) : []
      }
      getLabel={(item: TaxOfficeDropdownItem) => `${item.code} - ${item.name}`}
      getValue={(item: TaxOfficeDropdownItem) => item.code}
      allowCustomInput={true}
    />
  );
}

// Child component: Branch status dropdown via lookup TAXBRANCH
function RowBranchStatusCell({
  value,
  onChange,
}: {
  value: string;
  onChange: (val: string | LookupValueDropdownItem | null) => void;
}) {
  const branchStatusQuery = useGetDropdownLookupValue('TAXBRANCH');
  const branchStatusOptions = useMemo<LookupValueDropdownItem[]>(() => {
    const res = branchStatusQuery.data as
      | LookupValueDropdownResponse
      | undefined;
    return res?.data ?? [];
  }, [branchStatusQuery.data]);

  return (
    <DropdownApiSearch<LookupValueDropdownItem>
      value={value}
      onChange={onChange}
      placeholder='Branch Status'
      width='w-full'
      dropdownMenuWidth={200}
      useApiHook={() => ({
        data: branchStatusOptions,
        isLoading: branchStatusQuery.isLoading,
        error: branchStatusQuery.error,
      })}
      getOptions={resp =>
        Array.isArray(resp) ? (resp as LookupValueDropdownItem[]) : []
      }
      getLabel={(item: LookupValueDropdownItem) =>
        `${item.code} - ${item.description}`
      }
      getValue={(item: LookupValueDropdownItem) => item.id}
      allowCustomInput={true}
    />
  );
}
