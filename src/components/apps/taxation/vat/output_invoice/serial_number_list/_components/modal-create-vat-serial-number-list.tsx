'use client';
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { useCreateInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useCreateVatSerialNumberList';
import type { SerialRangeDropdownItem } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useDropdownSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRanges';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

import type {
  InvoiceSerialNumberForm,
  InvoiceSerialRange,
} from '../component-vat-serial-number-list';

type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID';

interface IModalCreateInvoiceSerialNumberProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  onSubmit: (payload: InvoiceSerialNumberForm) => void;
  master: { ranges: InvoiceSerialRange[] };
}

const SERIAL_RE = /^\d{3}\.\d{2}\.\d{8}$/;
const getPrefix3yy = (serial: string) =>
  serial.split('.').slice(0, 2).join('.');
const last8 = (s: string) => Number(s.split('.').pop() || '0');

const initialForm: InvoiceSerialNumberForm = {
  range_id: '',
  serial_number: '',
  status: 'AVAILABLE',
  reserved_at: null,
  used_at: null,
  invoice_id: null,
  notes: '',
};

const ModalCreateInvoiceSerialNumber = ({
  modal,
  setModal,
  onSubmit,
  master,
}: IModalCreateInvoiceSerialNumberProps) => {
  const [form, setForm] = useState<InvoiceSerialNumberForm>(initialForm);
  const dropdownRangesQuery = useDropdownSerialRanges({
    includeDeleted: false,
  });
  const [errors, setErrors] = useState<string[]>([]);
  const { mutate } = useCreateInvoiceSerialNumber({
    onError409: (msg: string) => {
      Swal.fire({
        icon: 'error',
        title: 'Conflict',
        text: msg,
        toast: true,
        position: 'top-end',
        timer: 4000,
        showConfirmButton: false,
      });
    },
  });

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setErrors([]);
    }
  }, [modal]);

  const withinRange = (serial: string) => {
    type RangeLike = { id: string; start_serial: string; end_serial: string };
    const dropdownItems = dropdownRangesQuery.data?.data as
      | SerialRangeDropdownItem[]
      | undefined;
    const availableRanges: RangeLike[] = dropdownItems
      ? dropdownItems.map(d => ({
          id: d.id,
          start_serial: d.start_serial,
          end_serial: d.end_serial,
        }))
      : master.ranges.map(r => ({
          id: r.id,
          start_serial: r.start_serial,
          end_serial: r.end_serial,
        }));
    const range = availableRanges.find(x => x.id === form.range_id);
    if (!range) return false;
    // If range uses dotted numeric format (010.25.00000001) -> existing validation
    if (range.start_serial.includes('.') && range.end_serial.includes('.')) {
      if (!SERIAL_RE.test(serial)) return false;
      if (getPrefix3yy(serial) !== getPrefix3yy(range.start_serial))
        return false;
      const v = last8(serial);
      return v >= last8(range.start_serial) && v <= last8(range.end_serial);
    }

    // Fallback: handle alphanumeric serials with numeric suffix, e.g., TST32025000081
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
    if (suffixLen === 0) {
      // no numeric suffix — compare lexicographically as fallback
      return serial >= range.start_serial && serial <= range.end_serial;
    }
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

  const validate = () => {
    const e: string[] = [];
    if (!form.range_id) e.push('range_id');
    if (!form.serial_number) e.push('serial_number');
    if (!form.status) e.push('status');

    if (form.serial_number && !withinRange(form.serial_number))
      e.push('serial_mismatch');
    if (form.status === 'USED' && !form.used_at) e.push('used_at');
    if (form.status === 'RESERVED' && !form.reserved_at) e.push('reserved_at');
    setErrors(e);
    return e; // return array for precise handling in submit
  };

  const submit = () => {
    const errs = validate();
    if (errs.length > 0) {
      const msg = errs.includes('serial_mismatch')
        ? 'Serial tidak sesuai dengan rentang.'
        : 'Lengkapi field wajib.';
      Swal.fire('Error', msg, 'error');
      return;
    }
    // adapt form keys to API shape (send `status`)
    const payload: InvoiceSerialNumberForm = {
      range_id: form.range_id,
      serial_number: form.serial_number,
      status: form.status,
      reserved_at: form.reserved_at,
      used_at: form.used_at,
      invoice_id: form.invoice_id,
      notes: form.notes,
    };

    mutate(payload, {
      onSuccess: () => {
        onSubmit(form);
        setModal(false);
        Swal.fire('Created', 'Serial berhasil dibuat.', 'success');
      },
    });
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Create Invoice Serial Number
                </h5>
                <button
                  onClick={() => setModal(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5'>
                <div>
                  <label className='text-xs'>Range *</label>
                  <DropdownApiSearch<SerialRangeDropdownItem>
                    label=''
                    value={form.range_id}
                    dropdownMenuWidth={620}
                    onChange={item =>
                      setForm(f => ({
                        ...f,
                        range_id:
                          (typeof item === 'string' ? item : item?.id) || '',
                      }))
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
                  {errors.includes('range_id') && (
                    <div className='text-red-500 text-xs mt-1'>Required</div>
                  )}
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Serial *</label>
                    <input
                      className='form-input w-full'
                      value={form.serial_number}
                      onChange={e =>
                        setForm(f => ({ ...f, serial_number: e.target.value }))
                      }
                      placeholder='010.25.00000001'
                    />
                    {errors.includes('serial_number') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
                    {errors.includes('serial_mismatch') && (
                      <div className='text-red-500 text-xs mt-1'>
                        Serial tidak sesuai range
                      </div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>Status *</label>
                    <select
                      className='form-select w-full'
                      value={form.status}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          status:
                            (e.target.value as SerialStatus) || 'AVAILABLE',
                        }))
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
                    {errors.includes('status') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
                  </div>
                </div>

                <div className='grid grid-cols-3 gap-4'>
                  <div>
                    <label className='text-xs'>Reserved At</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={form.reserved_at || ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          reserved_at: e.target.value || null,
                        }))
                      }
                    />
                    {errors.includes('reserved_at') && (
                      <div className='text-red-500 text-xs mt-1'>
                        Required for RESERVED
                      </div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>Used At</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={form.used_at || ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          used_at: e.target.value || null,
                        }))
                      }
                    />
                    {errors.includes('used_at') && (
                      <div className='text-red-500 text-xs mt-1'>
                        Required for USED
                      </div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>Invoice</label>
                    <input
                      className='form-input w-full'
                      value={form.invoice_id || ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          invoice_id: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className='text-xs'>Notes</label>
                  <input
                    className='form-input w-full'
                    value={form.notes ?? ''}
                    onChange={e =>
                      setForm(f => ({ ...f, notes: e.target.value }))
                    }
                  />
                </div>

                <div className='flex items-center justify-end gap-2 pt-2'>
                  <button
                    className='btn btn-outline-secondary'
                    onClick={() => setModal(false)}
                  >
                    Cancel
                  </button>
                  <button className='btn btn-primary' onClick={submit}>
                    Create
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

export default ModalCreateInvoiceSerialNumber;
