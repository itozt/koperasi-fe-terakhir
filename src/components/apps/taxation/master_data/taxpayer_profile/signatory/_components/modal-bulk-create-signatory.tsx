import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type { SignatoryInput } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import type { GlobalSignatoryDropdownRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';
import { useBulkAssignSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useBulkCreateSignatory';
import { useGetDropdownGlobalSignatory } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/useGetDropdownGlobalSignatory';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface ModalBulkSignatoryProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: SignatoryInput = {
  taxpayer_id: '',
  global_signatory_id: '',
  tax_id: '',
};

const mandatoryFields: (keyof SignatoryInput)[] = [
  'taxpayer_id',
  'global_signatory_id',
  'tax_id',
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

const ModalBulkSignatory = ({
  show,
  onClose,
  refetch,
}: ModalBulkSignatoryProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<SignatoryInput[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkAssignSignatory();

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .trim()
      .split('\n')
      .map(line => line.trim())
      .filter(Boolean);

    if (!lines.length) return;

    const keys = Object.keys(initialRow) as (keyof SignatoryInput)[];
    const newRows = lines.map(line => {
      let parts = line.split('\t');
      if (parts.length < keys.length) parts = line.split(',');
      if (parts.length < keys.length) parts = line.split(';');
      const row: Record<string, unknown> = {};
      keys.forEach((k, i) => {
        const rawVal = parts[i];
        row[k] = rawVal ?? '';
      });
      return row as unknown as SignatoryInput;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string,
    idx: number,
    field: keyof SignatoryInput,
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
      const filteredRows = rows.map(
        filterEmptyFields,
      ) as Partial<SignatoryInput>[];
      await bulkCreate(filteredRows as SignatoryInput[]);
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
                  {t('bulk_insert')} {t('signatory')}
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
                      8f3a2c1b-7d4e-4f91-9a2b-1234567890ab,1,PPH21
                      <br />
                      9a1b2c3d-4e5f-6a7b-8c9d-abcdef123456,2,PPH23
                      <br />
                      11111111-2222-3333-4444-555555555555,3,PPN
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
                              key as keyof SignatoryInput,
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
                            Object.keys(initialRow) as (keyof SignatoryInput)[]
                          ).map(key => {
                            if (key === 'taxpayer_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<TaxpayerDropdown>
                                    label={undefined}
                                    value={row.taxpayer_id}
                                    onChange={selected => {
                                      if (
                                        selected &&
                                        typeof selected !== 'string'
                                      ) {
                                        handleChange(
                                          selected.id,
                                          idx,
                                          'taxpayer_id',
                                        );
                                      } else if (typeof selected === 'string') {
                                        handleChange(
                                          selected,
                                          idx,
                                          'taxpayer_id',
                                        );
                                      }
                                    }}
                                    placeholder={t('taxpayer')}
                                    width='w-64'
                                    useApiHook={useGetDropdownTaxpayer}
                                    getOptions={res =>
                                      Array.isArray(res)
                                        ? (res as TaxpayerDropdown[])
                                        : []
                                    }
                                    getLabel={item =>
                                      `${item.company_name} - ${item.tax_number}`
                                    }
                                    getValue={item => item.id}
                                    allowCustomInput={true}
                                  />
                                </td>
                              );
                            }
                            if (key === 'global_signatory_id') {
                              return (
                                <td key={key}>
                                  <DropdownApiSearch<GlobalSignatoryDropdownRow>
                                    label={undefined}
                                    value={row.global_signatory_id}
                                    onChange={selected => {
                                      if (
                                        selected &&
                                        typeof selected !== 'string'
                                      ) {
                                        handleChange(
                                          String(selected.pkid),
                                          idx,
                                          'global_signatory_id',
                                        );
                                      } else if (typeof selected === 'string') {
                                        handleChange(
                                          selected,
                                          idx,
                                          'global_signatory_id',
                                        );
                                      }
                                    }}
                                    placeholder={t('signatory')}
                                    width='w-64'
                                    useApiHook={useGetDropdownGlobalSignatory}
                                    getOptions={res =>
                                      Array.isArray(res)
                                        ? (res as GlobalSignatoryDropdownRow[])
                                        : []
                                    }
                                    getLabel={item =>
                                      `${item.name}${
                                        item.position
                                          ? ' - ' + item.position
                                          : ''
                                      }`
                                    }
                                    getValue={item => String(item.pkid)}
                                    allowCustomInput={true}
                                  />
                                </td>
                              );
                            }
                            // default text input for other fields (e.g., tax_id)
                            const inputValue =
                              row[key] !== null && row[key] !== undefined
                                ? String(row[key] as string | number)
                                : '';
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

export default ModalBulkSignatory;
