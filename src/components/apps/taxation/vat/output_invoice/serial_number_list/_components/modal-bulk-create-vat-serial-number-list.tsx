'use client';
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useState } from 'react';
import Swal from 'sweetalert2';

import type { SerialRangeDropdownItem } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useDropdownSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRanges';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

import type {
  InvoiceSerialNumberForm,
  InvoiceSerialRange,
} from '../component-vat-serial-number-list';

type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID';

interface Props {
  show: boolean;
  onClose: () => void;
  onSubmit: (items: InvoiceSerialNumberForm[]) => void;
  master: {
    ranges: InvoiceSerialRange[];
  };
}

const SERIAL_RE = /^\d{3}\.\d{2}\.\d{8}$/;
const getPrefix3yy = (serial: string) =>
  serial.split('.').slice(0, 2).join('.');
const last8 = (s: string) => Number(s.split('.').pop() || '0');

const today = new Date().toISOString().slice(0, 10);
const initialRow: InvoiceSerialNumberForm = {
  range_id: '',
  serial_number: '',
  status: 'AVAILABLE',
  reserved_at: null,
  used_at: null,
  invoice_id: null,
  notes: '',
};

const ModalBulkInvoiceSerialNumbers: React.FC<Props> = ({
  show,
  onClose,
  onSubmit,
  master,
}) => {
  const dropdownRangesQuery = useDropdownSerialRanges({
    includeDeleted: false,
  });
  const [rows, setRows] = useState<InvoiceSerialNumberForm[]>([
    { ...initialRow },
  ]);
  const [isLoading, setIsLoading] = useState(false);

  const addRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const removeRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));
  const change = <K extends keyof InvoiceSerialNumberForm>(
    idx: number,
    key: K,
    val: InvoiceSerialNumberForm[K],
  ) =>
    setRows(prev => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));

  type RangeLike = { id: string; start_serial: string; end_serial: string };
  const withinRange = (
    range: InvoiceSerialRange | RangeLike | undefined,
    serial: string,
  ) => {
    if (!range) return false;

    // If range uses dotted numeric format (010.25.00000001) -> existing validation
    if (range.start_serial.includes('.') && range.end_serial.includes('.')) {
      if (!SERIAL_RE.test(serial)) return false;
      if (getPrefix3yy(serial) !== getPrefix3yy(range.start_serial))
        return false;
      const v = last8(serial);
      return v >= last8(range.start_serial) && v <= last8(range.end_serial);
    }

    // Otherwise try to parse numeric suffix
    const numericSuffixLength = (a: string, b: string) => {
      let i = a.length - 1;
      let j = b.length - 1;
      let c = 0;
      while (i >= 0 && j >= 0 && /\d/.test(a[i]) && /\d/.test(b[j])) {
        c++;
        i--;
        j--;
      }
      return c;
    };

    const suffixLen = numericSuffixLength(range.start_serial, range.end_serial);
    if (suffixLen === 0)
      return serial >= range.start_serial && serial <= range.end_serial;
    if (serial.length < suffixLen) return false;
    const prefixStart = range.start_serial.slice(
      0,
      range.start_serial.length - suffixLen,
    );
    const prefixSerial = serial.slice(0, serial.length - suffixLen);
    const stripDigits = (s: string) => s.replace(/\d/g, '');
    if (stripDigits(prefixSerial) !== stripDigits(prefixStart)) return false;
    const numSerial = Number(serial.slice(serial.length - suffixLen));
    const numStart = Number(
      range.start_serial.slice(range.start_serial.length - suffixLen),
    );
    const numEnd = Number(
      range.end_serial.slice(range.end_serial.length - suffixLen),
    );
    if (
      Number.isNaN(numSerial) ||
      Number.isNaN(numStart) ||
      Number.isNaN(numEnd)
    )
      return false;
    return numSerial >= numStart && numSerial <= numEnd;
  };

  const validateRow = (r: InvoiceSerialNumberForm) => {
    if (!r.range_id || !r.serial_number || !r.status) return false;
    const availableRanges = dropdownRangesQuery.data?.data
      ? (
          dropdownRangesQuery.data.data as {
            id: string;
            start_serial: string;
            end_serial: string;
          }[]
        ).map(rr => ({
          id: rr.id,
          start_serial: rr.start_serial,
          end_serial: rr.end_serial,
        }))
      : master.ranges.map(rg => ({
          id: rg.id,
          start_serial: rg.start_serial,
          end_serial: rg.end_serial,
        }));
    const range = availableRanges.find(x => x.id === r.range_id);
    if (!withinRange(range, r.serial_number)) return false;
    if (r.status === 'USED' && !r.used_at) return false;
    if (r.status === 'RESERVED' && !r.reserved_at) return false;
    return true;
  };

  const handleSubmit = async () => {
    if (!rows.every(validateRow)) {
      Swal.fire(
        'Error',
        'Cek kembali: range/serial/status/tanggal wajib (dan serial harus sesuai rentang).',
        'error',
      );
      return;
    }
    setIsLoading(true);
    try {
      onSubmit(rows);
      setRows([{ ...initialRow }]);
      onClose();
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .filter(l => !l.startsWith('#'));
    if (!lines.length) return;
    const items: InvoiceSerialNumberForm[] = [];
    for (let i = 0; i < lines.length; i++) {
      // Format: range_id,serial_number,status,reserved_at,used_at,invoice_id,notes
      const [rg, sn, statStr, res, use, inv, ...rest] = lines[i]
        .split(',')
        .map(s => s.trim());
      const notes = rest?.join(',') || '';
      const status = (statStr as SerialStatus) || 'AVAILABLE';
      items.push({
        range_id: rg || '',
        serial_number: sn || '',
        status: status,
        reserved_at: res || null,
        used_at: use || null,
        invoice_id: inv || null,
        notes,
      });
    }
    if (!items.length) return;
    setRows(prev => [...prev, ...items]);
    e.preventDefault();
  };

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as='div' open={show} onClose={onClose}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Bulk Insert — Invoice Serial Numbers
                </h5>
                <button
                  onClick={onClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>

              <div className='p-5 space-y-4'>
                <div>
                  <label className='block text-sm font-medium mb-1'>
                    Paste from CSV/Excel (optional)
                  </label>
                  <textarea
                    className='form-textarea w-full font-mono text-xs'
                    rows={4}
                    placeholder='range_id,serial_number,AVAILABLE|RESERVED|USED|VOID,YYYY-MM-DD,YYYY-MM-DD,invoice_id,notes'
                    onPaste={handlePaste}
                  />
                  <p className='text-xs text-slate-500 mt-1'>
                    Contoh:{' '}
                    <code>
                      SR-ALP-202501-001,010.25.00000020,RESERVED,2025-02-10,,INV-ALP-2025-00017,Proyek
                      K
                    </code>
                  </p>
                </div>

                <div className='overflow-x-auto'>
                  <table className='min-w-full text-sm'>
                    <thead className='bg-slate-100'>
                      <tr>
                        <th className='p-2 text-left'>Range*</th>
                        <th className='p-2 text-left'>Serial*</th>
                        <th className='p-2 text-left'>Status*</th>
                        <th className='p-2 text-left'>Reserved At</th>
                        <th className='p-2 text-left'>Used At</th>
                        <th className='p-2 text-left'>Invoice</th>
                        <th className='p-2 text-left'>Notes</th>
                        <th className='p-2'></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, idx) => (
                        <tr key={idx} className='border-t'>
                          <td className='p-2'>
                            <DropdownApiSearch<SerialRangeDropdownItem>
                              label=''
                              value={r.range_id}
                              dropdownMenuWidth={620}
                              onChange={item =>
                                change(
                                  idx,
                                  'range_id',
                                  (typeof item === 'string'
                                    ? item
                                    : item?.id) || '',
                                )
                              }
                              placeholder='Choose range...'
                              useApiHook={() => ({
                                data: dropdownRangesQuery.data,
                                isLoading: dropdownRangesQuery.isLoading,
                                error: dropdownRangesQuery.error,
                              })}
                              getOptions={(d: unknown) => {
                                if (d && typeof d === 'object' && 'data' in d) {
                                  const maybe = (d as { data?: unknown }).data;
                                  if (Array.isArray(maybe))
                                    return maybe as SerialRangeDropdownItem[];
                                }
                                if (Array.isArray(d))
                                  return d as SerialRangeDropdownItem[];
                                return [] as SerialRangeDropdownItem[];
                              }}
                              getLabel={it =>
                                `${it.id} — ${it.start_serial} → ${it.end_serial}`
                              }
                              getValue={it => it.id}
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-40'
                              value={r.serial_number}
                              onChange={e =>
                                change(idx, 'serial_number', e.target.value)
                              }
                              placeholder='010.25.00000001'
                            />
                          </td>
                          <td className='p-2'>
                            <select
                              className='form-select w-36'
                              value={r.status}
                              onChange={e =>
                                change(
                                  idx,
                                  'status',
                                  e.target.value as SerialStatus,
                                )
                              }
                            >
                              {(
                                [
                                  'AVAILABLE',
                                  'RESERVED',
                                  'USED',
                                  'VOID',
                                ] as SerialStatus[]
                              ).map(s => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
                          </td>
                          <td className='p-2'>
                            <input
                              type='date'
                              className='form-input w-36'
                              value={r.reserved_at || ''}
                              onChange={e =>
                                change(
                                  idx,
                                  'reserved_at',
                                  e.target.value || null,
                                )
                              }
                              placeholder={today}
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              type='date'
                              className='form-input w-36'
                              value={r.used_at || ''}
                              onChange={e =>
                                change(idx, 'used_at', e.target.value || null)
                              }
                              placeholder={today}
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-40'
                              value={r.invoice_id || ''}
                              onChange={e =>
                                change(
                                  idx,
                                  'invoice_id',
                                  e.target.value || null,
                                )
                              }
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-60'
                              value={r.notes ?? ''}
                              onChange={e =>
                                change(idx, 'notes', e.target.value)
                              }
                            />
                          </td>
                          <td className='p-2'>
                            {rows.length > 1 && (
                              <button
                                className='btn btn-outline-danger btn-sm'
                                onClick={() => removeRow(idx)}
                              >
                                Remove
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className='flex items-center justify-end gap-2'>
                  <button
                    className='btn btn-outline-primary btn-sm'
                    onClick={addRow}
                  >
                    + Add Row
                  </button>
                  <div className='flex-1' />
                  <button
                    className='btn btn-outline-secondary'
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button
                    className='btn btn-primary'
                    onClick={handleSubmit}
                    disabled={isLoading}
                  >
                    {isLoading ? 'Saving...' : `Create ${rows.length} Serial`}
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

export default ModalBulkInvoiceSerialNumbers;
