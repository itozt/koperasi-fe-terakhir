import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxOfficeForm } from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useBulkCreateTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useBulkCreateTaxOffice';

interface ModalBulkTaxOfficeProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

const initialRow: TaxOfficeForm = {
  code: '',
  name: '',
  office_type: '',
  parent_office_code: '',
  is_head_office: false,
  address: '',
  city: '',
  state_province: '',
  postal_code: '',
  phone: '',
  email: '',
};

const ModalBulkTaxOffice = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxOfficeProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxOfficeForm[]>([{ ...initialRow }]);
  const [isLoading, setIsLoading] = useState(false);

  const { mutateAsync: bulkCreate } = useBulkCreateTaxOffice();

  // Paste handler — expects columns as in order below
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
      if (parts.length < 11) parts = line.split(',');
      if (parts.length < 11) parts = line.split(';');
      return {
        code: parts[0]?.trim() || '',
        name: parts[1]?.trim() || '',
        office_type: parts[2]?.trim() || '',
        parent_office_code: parts[3]?.trim() || '',
        is_head_office: parts[4]?.trim()?.toLowerCase() === 'true',
        address: parts[5]?.trim() || '',
        city: parts[6]?.trim() || '',
        state_province: parts[7]?.trim() || '',
        postal_code: parts[8]?.trim() || '',
        phone: parts[9]?.trim() || '',
        email: parts[10]?.trim() || '',
      };
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleChange = (
    val: string | boolean,
    idx: number,
    field: keyof TaxOfficeForm,
  ) => {
    setRows(prev =>
      prev.map((row, i) => (i === idx ? { ...row, [field]: val } : row)),
    );
  };

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));

  const validateRows = () => rows.every(row => row.code && row.name);

  const handleCancel = () => {
    setRows([{ ...initialRow }]);
    onClose();
  };

  const handleSubmit = async () => {
    if (!validateRows()) {
      Swal.fire(
        'Error',
        'Fields "code" and "name" are required for each row',
        'error',
      );
      return;
    }
    setIsLoading(true);
    try {
      const filteredRows: TaxOfficeForm[] = rows.map(row => {
        const obj: TaxOfficeForm = {
          code: row.code,
          name: row.name,
          office_type: row.office_type !== '' ? row.office_type : undefined,
          parent_office_code:
            row.parent_office_code !== '' ? row.parent_office_code : undefined,
          is_head_office: row.is_head_office,
          address: row.address !== '' ? row.address : undefined,
          city: row.city !== '' ? row.city : undefined,
          state_province:
            row.state_province !== '' ? row.state_province : undefined,
          postal_code: row.postal_code !== '' ? row.postal_code : undefined,
          phone: row.phone !== '' ? row.phone : undefined,
          email: row.email !== '' ? row.email : undefined,
        };
        return obj;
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
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('bulk_insert')} {t('tax_office')}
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
                    placeholder='Paste rows from Excel or CSV here (code, name, office_type, parent_office_code, is_head_office, address, city, state_province, postal_code, phone, email)'
                    onPaste={handlePaste}
                  />
                  <small className='text-gray-500'>
                    {t('example')}:{' '}
                    <code>
                      KPP001,KPP Jakarta Barat,Pusat,,true,Jl.
                      Merdeka,Jakarta,DKI,11750,021123456,admin@kpp.com
                    </code>
                  </small>
                </div>
                <div className='overflow-x-auto'>
                  <table className='w-full table-auto border text-left'>
                    <thead>
                      <tr>
                        <th style={{ minWidth: 140 }}>Code</th>
                        <th style={{ minWidth: 180 }}>Name</th>
                        <th style={{ minWidth: 140 }}>Office Type</th>
                        <th style={{ minWidth: 180 }}>Parent Office Code</th>
                        <th style={{ minWidth: 120 }}>Head Office</th>
                        <th style={{ minWidth: 220 }}>Address</th>
                        <th style={{ minWidth: 140 }}>City</th>
                        <th style={{ minWidth: 160 }}>State/Province</th>
                        <th style={{ minWidth: 130 }}>Postal Code</th>
                        <th style={{ minWidth: 130 }}>Phone</th>
                        <th style={{ minWidth: 200 }}>Email</th>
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
                              style={{ minWidth: 140 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'code')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.name}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 180 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'name')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.office_type ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 140 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'office_type')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.parent_office_code ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 180 }}
                              onChange={e =>
                                handleChange(
                                  e.target.value,
                                  idx,
                                  'parent_office_code',
                                )
                              }
                            />
                          </td>
                          <td>
                            <select
                              className='form-input'
                              value={row.is_head_office ? 'true' : 'false'}
                              style={{ minWidth: 120 }}
                              onChange={e =>
                                handleChange(
                                  e.target.value === 'true',
                                  idx,
                                  'is_head_office',
                                )
                              }
                            >
                              <option value='false'>No</option>
                              <option value='true'>Yes</option>
                            </select>
                          </td>
                          <td>
                            <input
                              value={row.address ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 220 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'address')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.city ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 140 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'city')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.state_province ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 160 }}
                              onChange={e =>
                                handleChange(
                                  e.target.value,
                                  idx,
                                  'state_province',
                                )
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.postal_code ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 130 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'postal_code')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.phone ?? ''}
                              type='text'
                              className='form-input'
                              style={{ minWidth: 130 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'phone')
                              }
                            />
                          </td>
                          <td>
                            <input
                              value={row.email ?? ''}
                              type='email'
                              className='form-input'
                              style={{ minWidth: 200 }}
                              onChange={e =>
                                handleChange(e.target.value, idx, 'email')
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

export default ModalBulkTaxOffice;
