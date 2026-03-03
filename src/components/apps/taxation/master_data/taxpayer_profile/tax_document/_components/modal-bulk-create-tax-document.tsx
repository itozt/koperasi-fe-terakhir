import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type { TaxDocumentBulkCreateItem } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/types';
import { useBulkCreateTaxDocument } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/useBulkCreateTaxDocument';
import { useBulkCreateTaxDocumentWithFiles } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/useBulkCreateTaxDocumentWithFiles';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface ModalBulkTaxDocumentProps {
  show: boolean;
  onClose: () => void;
  refetch: () => void;
}

// Row can supply either file (upload) or file_url (existing URL)
const initialRow: TaxDocumentBulkCreateItem = {
  taxpayer_id: '',
  branch_id: '',
  document_type_id: '',
  document_number: '',
  document_name: '',
  issue_date: '',
  expiry_date: '',
  issued_by: '',
  description: '',
  status_id: '',
  file_url: '',
  file: null,
};

// Mandatory logic handled dynamically (either file or file_url required)

const ModalBulkTaxDocument = ({
  show,
  onClose,
  refetch,
}: ModalBulkTaxDocumentProps) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<TaxDocumentBulkCreateItem[]>([
    { ...initialRow },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const { mutateAsync: bulkCreate } = useBulkCreateTaxDocument();
  const { mutateAsync: bulkCreateWithFiles } =
    useBulkCreateTaxDocumentWithFiles();
  const { data: documentTypeLookup } =
    useGetDropdownLookupValue('document_type');
  const { data: statusLookup } = useGetDropdownLookupValue('document_status');
  // taxpayer dropdown
  // branch dropdown not yet implemented; keep as text field for now

  const handleAddRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const handleRemoveRow = (i: number) =>
    setRows(prev => prev.filter((_, idx) => idx !== i));

  const setField = <K extends keyof TaxDocumentBulkCreateItem>(
    idx: number,
    key: K,
    value: TaxDocumentBulkCreateItem[K],
  ) => {
    setRows(prev =>
      prev.map((r, i) => (i === idx ? { ...r, [key]: value } : r)),
    );
  };

  const validate = () =>
    rows.every(r => {
      if (!r.document_type_id || !r.document_name) return false;
      const hasFile = !!r.file;
      const hasUrl = !!r.file_url && r.file_url.trim() !== '';
      return hasFile || hasUrl;
    });

  const handleCancel = () => {
    setRows([{ ...initialRow }]);
    onClose();
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    if (!text) return;
    const lines = text
      .trim()
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const keys = Object.keys(initialRow) as (keyof TaxDocumentBulkCreateItem)[];
    const newRows = lines.map(line => {
      let parts = line.split('\t');
      if (parts.length < keys.length) parts = line.split(',');
      if (parts.length < keys.length) parts = line.split(';');
      const row: Record<string, string> = {};
      keys.forEach((k, i) => {
        row[k] = parts[i] ? String(parts[i]).trim() : '';
      });
      return row as unknown as TaxDocumentBulkCreateItem;
    });
    setRows(prev => [...prev, ...newRows]);
    e.preventDefault();
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Swal.fire('Error', 'Mandatory fields missing in some rows', 'error');
      return;
    }
    setIsLoading(true);
    try {
      const hasAnyFile = rows.some(r => !!r.file);
      if (hasAnyFile) {
        await bulkCreateWithFiles(rows);
      } else {
        // Ensure all rows have file_url when no files chosen
        await bulkCreate(rows.map(r => ({ ...r, file_url: r.file_url || '' })));
      }
      Swal.fire('Success', 'Bulk insert successful', 'success');
      setRows([{ ...initialRow }]);
      refetch();
      onClose();
    } catch {
      Swal.fire('Error', 'Bulk insert failed', 'error');
    }
    setIsLoading(false);
  };

  const handleClose = () => handleCancel();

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
                  {t('bulk_insert')} {t('tax_document') || 'Tax Document'}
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
                <div className='space-y-4'>
                  <div>
                    <label className='font-medium'>
                      {t('paste_from_csv_or_excel')}
                    </label>
                    <textarea
                      className='form-textarea h-24'
                      placeholder={Object.keys(initialRow).join('\t')}
                      onPaste={handlePaste}
                    />
                    <p className='text-xs mt-1 text-gray-500'>
                      {t('expected_columns') || 'Columns'}:{' '}
                      {Object.keys(initialRow).join(', ')}
                    </p>
                  </div>
                  <div className='overflow-x-auto'>
                    <table className='w-full table-auto border text-left'>
                      <thead>
                        <tr>
                          <th>{t('taxpayer') || 'Taxpayer'}</th>
                          <th>{t('branch') || 'Branch'}</th>
                          <th>
                            {t('document_type') || 'Document Type'}{' '}
                            <span style={{ color: 'red' }}>*</span>
                          </th>
                          <th>{t('document_number') || 'Document Number'}</th>
                          <th>
                            {t('document_name') || 'Document Name'}{' '}
                            <span style={{ color: 'red' }}>*</span>
                          </th>
                          <th>{t('issue_date') || 'Issue Date'}</th>
                          <th>{t('expiry_date') || 'Expiry Date'}</th>
                          <th>{t('issued_by') || 'Issued By'}</th>
                          <th>{t('description') || 'Description'}</th>
                          <th>{t('status') || 'Status'}</th>
                          <th>
                            {t('file') || 'File'} /{' '}
                            {t('file_url') || 'File URL'}{' '}
                            <span style={{ color: 'red' }}>*</span>
                          </th>
                          <th></th>
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((r, idx) => (
                          <tr key={idx}>
                            <td className='min-w-[180px]'>
                              <DropdownApiSearch<TaxpayerDropdown>
                                width='w-full'
                                dropdownMenuWidth={400}
                                label=''
                                value={r.taxpayer_id}
                                onChange={item =>
                                  setField(
                                    idx,
                                    'taxpayer_id',
                                    item &&
                                      typeof item === 'object' &&
                                      'id' in item
                                      ? String(item.id)
                                      : String(item || ''),
                                  )
                                }
                                placeholder={t('choose_option')}
                                useApiHook={useGetDropdownTaxpayer}
                                getOptions={d => (Array.isArray(d) ? d : [])}
                                getLabel={i =>
                                  i.tax_number && i.company_name
                                    ? `${i.tax_number} - ${i.company_name}`
                                    : i.tax_number || i.company_name || ''
                                }
                                getValue={i => i.id}
                                searchFilter={(i, s) =>
                                  (i.tax_number || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase()) ||
                                  (i.company_name || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase())
                                }
                              />
                            </td>
                            <td className='min-w-[140px]'>
                              <input
                                className='form-input'
                                value={r.branch_id || ''}
                                onChange={e =>
                                  setField(idx, 'branch_id', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[180px]'>
                              <DropdownApiSearch<LookupValueDropdownItem>
                                width='w-full'
                                dropdownMenuWidth={300}
                                label=''
                                value={r.document_type_id}
                                onChange={item =>
                                  setField(
                                    idx,
                                    'document_type_id',
                                    item &&
                                      typeof item === 'object' &&
                                      'id' in item
                                      ? String(item.id)
                                      : '',
                                  )
                                }
                                placeholder={t('choose_option')}
                                useApiHook={() => ({
                                  data: documentTypeLookup?.data || [],
                                  isLoading: false,
                                })}
                                getOptions={d =>
                                  Array.isArray(d)
                                    ? (d as LookupValueDropdownItem[])
                                    : []
                                }
                                getLabel={i =>
                                  i.code && i.description
                                    ? `${i.code} - ${i.description}`
                                    : i.code || i.description || ''
                                }
                                getValue={i => i.id}
                                searchFilter={(i, s) =>
                                  (i.code || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase()) ||
                                  (i.description || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase())
                                }
                                className={
                                  !r.document_type_id
                                    ? 'border border-red-500 rounded'
                                    : ''
                                }
                              />
                            </td>
                            <td className='min-w-[150px]'>
                              <input
                                className='form-input'
                                value={r.document_number || ''}
                                onChange={e =>
                                  setField(
                                    idx,
                                    'document_number',
                                    e.target.value,
                                  )
                                }
                              />
                            </td>
                            <td className='min-w-[200px]'>
                              <input
                                className='form-input'
                                style={{
                                  borderColor: !r.document_name
                                    ? 'red'
                                    : undefined,
                                }}
                                value={r.document_name || ''}
                                onChange={e =>
                                  setField(idx, 'document_name', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[130px]'>
                              <input
                                type='date'
                                className='form-input'
                                value={r.issue_date || ''}
                                onChange={e =>
                                  setField(idx, 'issue_date', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[130px]'>
                              <input
                                type='date'
                                className='form-input'
                                value={r.expiry_date || ''}
                                onChange={e =>
                                  setField(idx, 'expiry_date', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[150px]'>
                              <input
                                className='form-input'
                                value={r.issued_by || ''}
                                onChange={e =>
                                  setField(idx, 'issued_by', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[220px]'>
                              <input
                                className='form-input'
                                value={r.description || ''}
                                onChange={e =>
                                  setField(idx, 'description', e.target.value)
                                }
                              />
                            </td>
                            <td className='min-w-[160px]'>
                              <DropdownApiSearch<LookupValueDropdownItem>
                                width='w-full'
                                dropdownMenuWidth={200}
                                label=''
                                value={r.status_id || ''}
                                onChange={item =>
                                  setField(
                                    idx,
                                    'status_id',
                                    item &&
                                      typeof item === 'object' &&
                                      'id' in item
                                      ? String(item.id)
                                      : '',
                                  )
                                }
                                placeholder={t('choose_option')}
                                useApiHook={() => ({
                                  data: statusLookup?.data || [],
                                  isLoading: false,
                                })}
                                getOptions={d =>
                                  Array.isArray(d)
                                    ? (d as LookupValueDropdownItem[])
                                    : []
                                }
                                getLabel={i =>
                                  i.code && i.description
                                    ? `${i.code} - ${i.description}`
                                    : i.code || i.description || ''
                                }
                                getValue={i => i.id}
                                searchFilter={(i, s) =>
                                  (i.code || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase()) ||
                                  (i.description || '')
                                    .toLowerCase()
                                    .includes(s.toLowerCase())
                                }
                              />
                            </td>
                            <td className='min-w-[260px]'>
                              <div className='flex flex-col gap-1'>
                                <input
                                  type='file'
                                  className='form-input'
                                  onChange={e => {
                                    const file = e.target.files?.[0] || null;
                                    setField(idx, 'file', file);
                                    if (file) {
                                      // Clear file_url when file chosen
                                      setField(idx, 'file_url', '');
                                    }
                                  }}
                                />
                                <input
                                  className='form-input'
                                  placeholder={
                                    t('or_paste_file_url') ||
                                    'or paste file URL'
                                  }
                                  style={{
                                    borderColor:
                                      !r.file && !r.file_url
                                        ? 'red'
                                        : undefined,
                                  }}
                                  value={r.file_url || ''}
                                  onChange={e => {
                                    setField(idx, 'file_url', e.target.value);
                                    if (e.target.value) {
                                      setField(idx, 'file', null);
                                    }
                                  }}
                                />
                                <span className='text-[10px] text-gray-500'>
                                  {r.file
                                    ? r.file.name
                                    : t('choose_file_or_url') ||
                                      'Choose a file OR provide an existing URL'}
                                </span>
                              </div>
                            </td>
                            <td className='align-top'>
                              {rows.length > 1 && (
                                <button
                                  type='button'
                                  className='btn btn-outline-danger btn-sm'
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
export default ModalBulkTaxDocument;
