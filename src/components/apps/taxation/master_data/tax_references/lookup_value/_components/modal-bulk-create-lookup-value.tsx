import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { LookupValueForm } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useBulkCreateLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useBulkCreateLookupValue';

interface ModalBulkLookupValueProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: LookupValueForm = {
  code: '',
  category: '',
  description: '',
  sequence_number: undefined,
};

const ModalBulkLookupValue = ({
  show,
  onClose,
  refetch,
}: ModalBulkLookupValueProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<LookupValueForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkCreateLookupValue();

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
      if (parts.length < 2) parts = line.split(',');
      if (parts.length < 2) parts = line.split(';');
      return {
        code: parts[0]?.trim() || '',
        category: parts[1]?.trim() || '',
        description: parts[2]?.trim() || '',
        sequence_number:
          parts[3]?.trim() !== undefined &&
          parts[3]?.trim() !== '' &&
          !isNaN(Number(parts[3]))
            ? Number(parts[3])
            : undefined,
      };
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | number,
    idx: number,
    field: keyof LookupValueForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => {
        if (i !== idx) return row;
        if (field === 'sequence_number') {
          return { ...row, [field]: val === '' ? undefined : Number(val) };
        }
        return { ...row, [field]: val };
      }),
    );
  };

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));

  const validateRows = () => rows.every(row => row.code && row.category);

  const handleCancel = () => {
    setRows([{ ...initialRow }]);
    onClose();
  };

  const handleSubmit = async () => {
    if (!validateRows()) {
      Swal.fire('Error', 'All code and category fields are required', 'error');
      return;
    }
    setIsLoading(true);
    try {
      const filteredRows = rows.map(row => {
        let seq: number | undefined = undefined;
        if (
          typeof row.sequence_number === 'string' &&
          typeof (row.sequence_number as string).trim === 'function'
        ) {
          const trimmed = (row.sequence_number as string).trim();
          if (trimmed !== '' && !isNaN(Number(trimmed))) {
            seq = Number(trimmed);
          }
        } else if (typeof row.sequence_number === 'number') {
          seq = row.sequence_number;
        }
        return {
          ...row,
          description: row.description ?? '',
          sequence_number: seq,
        };
      });
      await bulkCreate(filteredRows);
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('bulk_insert')} {t('lookup_value')}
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
                    placeholder='Paste rows from Excel or CSV here (code, category, description, sequence_number)'
                    onPaste={handlePaste}
                  />
                  <small className='text-gray-500'>
                    {t('example')}:{' '}
                    <code>LOOKUP001,CategoryA,Some description,10</code>
                  </small>
                </div>
                <div className='overflow-x-auto'>
                  <table className='w-full table-auto border text-left'>
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>Category</th>
                        <th>Description</th>
                        <th>Sequence Number</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((row, idx) => (
                        <tr key={idx}>
                          <td>
                            <input
                              value={row.code}
                              type='text'
                              className='form-input'
                              onChange={e =>
                                handleChange(e.target.value, idx, 'code')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.category}
                              type='text'
                              className='form-input'
                              onChange={e =>
                                handleChange(e.target.value, idx, 'category')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.description}
                              type='text'
                              className='form-input'
                              onChange={e =>
                                handleChange(e.target.value, idx, 'description')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.sequence_number ?? ''}
                              type='number'
                              className='form-input'
                              onChange={e =>
                                handleChange(
                                  e.target.value,
                                  idx,
                                  'sequence_number',
                                )
                              }
                            />
                          </td>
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

export default ModalBulkLookupValue;
