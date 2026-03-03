import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import type {
  SerialRangeInput,
  SerialRangeStatus,
} from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useBulkCreateInvoiceSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useBulkCreateVatSerialRanges';
import { useDropdownSerialRequestIds } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRequestIds';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

import { isValidDottedSerial, parseDottedSerial } from './utils';

interface Props {
  show: boolean;
  onClose: () => void;
  onSubmitted?: () => void;
}

const initialRow: SerialRangeInput = {
  request_id: '',
  prefix: '',
  start_serial: '',
  end_serial: '',
  count: 0,
  status: 'AVAILABLE',
  effective_from: undefined,
  effective_to: undefined,
  notes: '',
};

const ModalBulkInvoiceSerialRanges: React.FC<Props> = ({
  show,
  onClose,
  onSubmitted,
}) => {
  const [rows, setRows] = useState<SerialRangeInput[]>([{ ...initialRow }]);
  const [modalEffectiveFrom, setModalEffectiveFrom] = useState<
    string | undefined
  >(undefined);
  const [modalEffectiveTo, setModalEffectiveTo] = useState<string | undefined>(
    undefined,
  );
  const [isLoading, setIsLoading] = useState(false);
  const { data: reqDropdown } = useDropdownSerialRequestIds();
  const requestOptions = useMemo(
    () =>
      reqDropdown?.data?.map(it => ({
        id: it.request_id,
        label: `${it.request_id} (${it.count})`,
      })) ?? [],
    [reqDropdown],
  );
  const { mutateAsync: bulkCreateMutate } = useBulkCreateInvoiceSerialRanges();
  const addRow = () => setRows(prev => [...prev, { ...initialRow }]);
  const removeRow = (idx: number) =>
    setRows(prev => prev.filter((_, i) => i !== idx));
  const change = <K extends keyof SerialRangeInput>(
    idx: number,
    key: K,
    val: SerialRangeInput[K],
  ) =>
    setRows(prev => prev.map((r, i) => (i === idx ? { ...r, [key]: val } : r)));

  const validateRow = (r: SerialRangeInput) => {
    if (!r.request_id || !r.start_serial || !r.end_serial || !r.status)
      return false;
    if (
      !isValidDottedSerial(r.start_serial) ||
      !isValidDottedSerial(r.end_serial)
    )
      return false;
    const s = parseDottedSerial(r.start_serial);
    const e = parseDottedSerial(r.end_serial);
    if (s == null || e == null) return false;
    const sNum = Number(s);
    const eNum = Number(e);
    if (Number.isNaN(sNum) || Number.isNaN(eNum) || sNum > eNum) return false;
    // derive count
    r.count = eNum - sNum + 1;
    if (r.count <= 0) return false;
    return true;
  };

  const handleSubmit = async () => {
    const invalidIdx: number[] = [];
    rows.forEach((r, i) => {
      if (!validateRow({ ...r })) invalidIdx.push(i + 1);
    });
    if (invalidIdx.length) {
      await Swal.fire(
        'Invalid rows',
        `Periksa baris: ${invalidIdx.join(
          ', ',
        )}. Pastikan kolom terisi benar: request_id, prefix (opsional), start & end serial (format NNN.NN.NNNNNNNN) dan start <= end.`,
        'error',
      );
      return;
    }
    setIsLoading(true);
    try {
      // Ensure rows include effective period if provided at modal-level
      await bulkCreateMutate(
        rows.map(r => ({
          ...r,
          effective_from: r.effective_from ?? modalEffectiveFrom ?? undefined,
          effective_to: r.effective_to ?? modalEffectiveTo ?? undefined,
        })),
      );
      setRows([{ ...initialRow }]);
      onClose();
      onSubmitted?.();
    } finally {
      setIsLoading(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const text = e.clipboardData.getData('text');
    const lines = text
      .split('\n')
      .map(l => l.trim())
      .filter(Boolean)
      .filter(l => !l.startsWith('#'));
    if (!lines.length) return;
    const items: SerialRangeInput[] = [];
    let skipped = 0;
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const delim = line.includes('\t') ? '\t' : ',';
      const parts = line.split(delim).map(s => s.trim());
      // Expected: request_id, prefix, start, end, status, notes
      const [reqId, prefix, start, end, stat, ...rest] = parts;
      const notes = rest?.join(delim === '\t' ? '\t' : ',') || '';
      if (!reqId || !start || !end) {
        skipped++;
        continue;
      }
      const item: SerialRangeInput = {
        request_id: reqId,
        prefix: prefix || '',
        start_serial: start,
        end_serial: end,
        count: 0, // derived in validateRow
        status: (stat as SerialRangeStatus) || 'AVAILABLE',
        notes,
      };
      // Minimal validation to avoid adding obviously broken rows
      if (!validateRow(item)) {
        skipped++;
        continue;
      }
      items.push(item);
    }
    if (items.length) setRows(prev => [...prev, ...items]);
    e.preventDefault();
    if (skipped > 0) {
      await Swal.fire(
        'Paste summary',
        `${items.length} baris ditambahkan, ${skipped} baris dilewati (invalid).`,
        'info',
      );
    }
  };

  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog as='div' open={show} onClose={onClose}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Bulk Insert — Serial Ranges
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
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>
                      Effective From (apply to all)
                    </label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={modalEffectiveFrom ?? ''}
                      onChange={e =>
                        setModalEffectiveFrom(e.target.value || undefined)
                      }
                    />
                  </div>
                  <div>
                    <label className='text-xs'>
                      Effective To (apply to all)
                    </label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={modalEffectiveTo ?? ''}
                      onChange={e =>
                        setModalEffectiveTo(e.target.value || undefined)
                      }
                    />
                  </div>
                </div>
                <div className='flex gap-2'>
                  <button
                    className='btn btn-outline-primary btn-sm'
                    onClick={() =>
                      setRows(prev =>
                        prev.map(r => ({
                          ...r,
                          effective_from: modalEffectiveFrom,
                          effective_to: modalEffectiveTo,
                        })),
                      )
                    }
                  >
                    Apply to all rows
                  </button>
                  <div className='flex-1' />
                </div>
                <div>
                  <label className='block text-sm font-medium mb-1'>
                    Paste from CSV/Excel (optional)
                  </label>
                  <textarea
                    className='form-textarea w-full font-mono text-xs'
                    rows={4}
                    placeholder='request_id,prefix,START,END,AVAILABLE|PARTIALLY_USED|EXHAUSTED,notes (comma or tab separated)'
                    onPaste={handlePaste}
                  />
                  <p className='text-xs text-slate-500 mt-1'>
                    Contoh:{' '}
                    <code>
                      REQ-2025-001,010,010.25.00000101,010.25.00000200,AVAILABLE,Alokasi
                      tambahan
                    </code>
                  </p>
                </div>

                <div className='overflow-x-auto'>
                  <table className='min-w-full text-sm'>
                    <thead className='bg-slate-100'>
                      <tr>
                        <th className='p-2 text-left'>Request ID*</th>
                        <th className='p-2 text-left'>Prefix</th>
                        <th className='p-2 text-left'>Start Serial*</th>
                        <th className='p-2 text-left'>End Serial*</th>
                        <th className='p-2 text-left'>Status*</th>
                        <th className='p-2 text-left'>Notes</th>
                        <th className='p-2'></th>
                      </tr>
                    </thead>
                    <tbody>
                      {rows.map((r, idx) => (
                        <tr key={idx} className='border-t'>
                          <td className='p-2'>
                            <DropdownApiSearch<{ id: string; label: string }>
                              label=''
                              value={r.request_id}
                              dropdownMenuWidth={560}
                              onChange={item =>
                                change(
                                  idx,
                                  'request_id',
                                  (typeof item === 'string'
                                    ? item
                                    : item?.id) || '',
                                )
                              }
                              placeholder='Choose...'
                              useApiHook={() => ({
                                data: requestOptions,
                                isLoading: false,
                                error: undefined,
                              })}
                              getOptions={d => (Array.isArray(d) ? d : [])}
                              getLabel={it => it.label}
                              getValue={it => it.id}
                              searchFilter={(it, s) =>
                                it.label.toLowerCase().includes(s.toLowerCase())
                              }
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-28'
                              value={r.prefix || ''}
                              onChange={e =>
                                change(idx, 'prefix', e.target.value)
                              }
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-40'
                              value={r.start_serial}
                              onChange={e =>
                                change(idx, 'start_serial', e.target.value)
                              }
                            />
                          </td>
                          <td className='p-2'>
                            <input
                              className='form-input w-40'
                              value={r.end_serial}
                              onChange={e =>
                                change(idx, 'end_serial', e.target.value)
                              }
                            />
                          </td>
                          <td className='p-2'>
                            <select
                              className='form-select w-40'
                              value={r.status}
                              onChange={e =>
                                change(
                                  idx,
                                  'status',
                                  (e.target.value as SerialRangeStatus) ||
                                    'AVAILABLE',
                                )
                              }
                            >
                              {(
                                [
                                  'AVAILABLE',
                                  'PARTIALLY_USED',
                                  'EXHAUSTED',
                                ] as SerialRangeStatus[]
                              ).map(s => (
                                <option key={s} value={s}>
                                  {s}
                                </option>
                              ))}
                            </select>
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
                    {isLoading ? 'Saving...' : `Create ${rows.length} Range`}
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

export default ModalBulkInvoiceSerialRanges;
