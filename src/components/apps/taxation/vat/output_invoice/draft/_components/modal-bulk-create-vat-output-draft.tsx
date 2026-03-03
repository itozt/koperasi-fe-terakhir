'use client';
import { Dialog, Transition } from '@headlessui/react';
import { Trash2 as IconTrashLines, X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
// LookupValueDropdownItem import removed - using statusLookup.data entries directly
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { OutputTaxInvoiceForm } from '@/hooks/taxation/vat/output_invoice/draft/types';
import { useCreateOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useCreateOutputInvoice';
import {
  type ARInvoiceDropdownItem,
  useDropdownARInvoices,
} from '@/hooks/taxation/vat/output_invoice/draft/useDropdownARInvoices';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface Props {
  show: boolean;
  onClose: () => void;
  onSubmitSuccess: () => void;
}

interface MinimalRow {
  invoice_number: string;
  upload_status: string;
  notes: string;
}
const blank: MinimalRow = {
  invoice_number: '',
  upload_status: 'DRAFT',
  notes: '',
};

const headers = ['invoice_number', 'upload_status', 'notes'];

const ModalBulkCreateOutputTaxInvoice: React.FC<Props> = ({
  show,
  onClose,
  onSubmitSuccess,
}) => {
  const { t } = getTranslation();
  const [rows, setRows] = useState<MinimalRow[]>([{ ...blank }]);
  const [isLoading, setIsLoading] = useState(false);
  const statusLookup = useGetDropdownLookupValue('VAT_UPLOAD_STATUS');
  const { mutateAsync: createOne } = useCreateOutputInvoice();
  const arDropdown = useDropdownARInvoices();

  const addRow = () => setRows(p => [...p, { ...blank }]);
  const removeRow = (i: number) =>
    setRows(p => p.filter((_, idx) => idx !== i));
  const change = <K extends keyof MinimalRow>(
    i: number,
    k: K,
    v: MinimalRow[K],
  ) => setRows(p => p.map((r, idx) => (idx === i ? { ...r, [k]: v } : r)));

  const handlePaste: React.ClipboardEventHandler<HTMLTextAreaElement> = e => {
    const txt = e.clipboardData.getData('text');
    if (!txt) return;
    const lines = txt
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const items: MinimalRow[] = [];
    for (const line of lines) {
      let parts = line.split('\t');
      if (parts.length < 2) parts = line.split(',');
      const [invoice_number, upload_status, ...noteParts] = parts.map(p =>
        p.trim(),
      );
      if (!invoice_number) continue;
      items.push({
        invoice_number,
        upload_status: upload_status || 'DRAFT',
        notes: (noteParts || []).join(','),
      });
    }
    if (items.length) setRows(p => [...p, ...items]);
  };

  const valid = (r: MinimalRow) => !!r.invoice_number && !!r.upload_status;

  const reset = () => setRows([{ ...blank }]);
  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSubmit = async () => {
    if (!rows.every(valid)) {
      Swal.fire('Error', 'Lengkapi invoice_number & upload_status', 'error');
      return;
    }
    setIsLoading(true);
    try {
      for (const r of rows) {
        const payload: OutputTaxInvoiceForm = {
          invoice_number: r.invoice_number,
          upload_status: r.upload_status || 'DRAFT',
          notes: r.notes || '',
          source_system: 'ERP-UI',
          source_entity_type: 'MANUAL_UI',
          source_entity_id: r.invoice_number,
        };
        await createOne(payload);
      }
      Swal.fire('Success', 'Bulk insert berhasil', 'success');
      reset();
      onSubmitSuccess();
    } catch {
      Swal.fire('Error', 'Bulk insert gagal', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as='div' open={show} onClose={handleClose}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Bulk Insert — Output Tax Invoices (Draft)
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-4'>
                <div>
                  <label className='block text-sm font-medium mb-1'>
                    {t('paste_from_csv_or_excel') || 'Paste from CSV/Excel'}{' '}
                    (optional)
                  </label>
                  <div className='text-xs text-slate-500 mb-1'>
                    Format kolom: {headers.join(', ')}
                  </div>
                  <textarea
                    className='form-textarea w-full font-mono text-xs'
                    rows={3}
                    placeholder='invoice_number,upload_status,notes'
                    onPaste={handlePaste}
                  />
                </div>
                <div className='overflow-x-auto'>
                  <table className='min-w-full text-xs border border-slate-200 dark:border-slate-700'>
                    <thead className='bg-slate-100 dark:bg-slate-800'>
                      <tr>
                        <th className='p-2 text-left'>#</th>
                        <th className='p-2 text-left'>Invoice Number</th>
                        <th className='p-2 text-left'>Status</th>
                        <th className='p-2 text-left'>Notes</th>
                        <th className='p-2'></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, i) => (
                        <tr
                          key={i}
                          className='border-t border-slate-200 dark:border-slate-700'
                        >
                          <td className='p-1 align-top'>{i + 1}</td>
                          <td className='p-1 align-top w-[260px]'>
                            <div className='flex flex-col gap-1'>
                              <DropdownApiSearch<ARInvoiceDropdownItem>
                                value={r.invoice_number || undefined}
                                useApiHook={() => ({
                                  data: arDropdown.data
                                    ? { data: arDropdown.data.items }
                                    : undefined,
                                  isLoading: arDropdown.isLoading,
                                  error: arDropdown.error,
                                })}
                                getOptions={resp =>
                                  resp &&
                                  typeof resp === 'object' &&
                                  'data' in resp
                                    ? (
                                        resp as {
                                          data: ARInvoiceDropdownItem[];
                                        }
                                      ).data || []
                                    : []
                                }
                                getLabel={item => item.invoice_number}
                                getValue={item => item.invoice_number}
                                renderOptionRight={item => (
                                  <div className='flex flex-col text-[10px] leading-tight'>
                                    {item.customer_name && (
                                      <span className='text-gray-600 dark:text-gray-300'>
                                        {item.customer_name}
                                      </span>
                                    )}
                                    {item.invoice_date && (
                                      <span className='text-gray-400'>
                                        {item.invoice_date}
                                      </span>
                                    )}
                                  </div>
                                )}
                                allowCustomInput
                                customValueLabel={val => `Gunakan: "${val}"`}
                                onChange={sel => {
                                  if (
                                    sel &&
                                    typeof sel === 'object' &&
                                    'invoice_number' in sel
                                  ) {
                                    const it = sel as ARInvoiceDropdownItem;
                                    change(
                                      i,
                                      'invoice_number',
                                      it.invoice_number,
                                    );
                                  } else if (typeof sel === 'string') {
                                    change(i, 'invoice_number', sel);
                                  }
                                  // ignore null clear to preserve manual input
                                }}
                                placeholder='Cari invoice...'
                              />
                            </div>
                          </td>
                          <td className='p-1 align-top w-[180px]'>
                            {/* Always present a dropdown for upload_status */}
                            {(() => {
                              const defaults = ['DRAFT', 'POSTED', 'CANCELLED'];
                              const opts = statusLookup.data?.data
                                ? statusLookup.data.data.map(s => ({
                                    value: s.code,
                                    label: s.code,
                                  }))
                                : defaults.map(s => ({ value: s, label: s }));
                              return (
                                <select
                                  className='form-select w-full'
                                  value={r.upload_status ?? ''}
                                  onChange={e =>
                                    change(i, 'upload_status', e.target.value)
                                  }
                                >
                                  <option value=''>-- Pilih status --</option>
                                  {opts.map(o => (
                                    <option key={o.value} value={o.value}>
                                      {o.label}
                                    </option>
                                  ))}
                                </select>
                              );
                            })()}
                          </td>
                          <td className='p-1 align-top'>
                            <input
                              className='form-input w-full form-input-sm'
                              value={r.notes}
                              onChange={e => change(i, 'notes', e.target.value)}
                              placeholder='Catatan'
                            />
                          </td>
                          <td className='p-1 align-top'>
                            {rows.length > 1 && (
                              <button
                                aria-label='Delete row'
                                title='Delete row'
                                className='btn btn-outline-danger btn-xs !px-2 shadow-none'
                                onClick={() => removeRow(i)}
                              >
                                <IconTrashLines className='h-4 w-4' />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className='flex items-center justify-between pt-1'>
                  <button
                    className='btn btn-outline-primary btn-sm'
                    onClick={addRow}
                  >
                    + Row
                  </button>
                  <div className='flex items-center gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      onClick={handleClose}
                    >
                      Cancel
                    </button>
                    <button
                      className='btn btn-primary'
                      onClick={handleSubmit}
                      disabled={isLoading}
                    >
                      {isLoading ? 'Saving...' : `Create ${rows.length} Draft`}
                    </button>
                  </div>
                </div>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

export default ModalBulkCreateOutputTaxInvoice;
