'use client';
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { useUpdateInvoiceSerialNumber } from '@/hooks/taxation/vat/output_invoice/serial_number_list/useUpdateVatSerialNumberList';
import type { SerialRangeDropdownItem } from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';
import { useDropdownSerialRanges } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRanges';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

import type {
  InvoiceSerialNumber,
  InvoiceSerialNumberForm,
  InvoiceSerialRange,
} from '../component-vat-serial-number-list';

type SerialStatus = 'AVAILABLE' | 'RESERVED' | 'USED' | 'VOID';

interface Props {
  modalEdit: boolean;
  setModalEdit: (v: boolean) => void;
  currentData?: InvoiceSerialNumber;
  onSubmit: (changed: Partial<InvoiceSerialNumberForm>) => void;
  master: { ranges: InvoiceSerialRange[] };
}

const SERIAL_RE = /^\d{3}\.\d{2}\.\d{8}$/;
const getPrefix3yy = (serial: string) =>
  serial.split('.').slice(0, 2).join('.');
const last8 = (s: string) => Number(s.split('.').pop() || '0');

const emptyForm: InvoiceSerialNumberForm = {
  range_id: '',
  serial_number: '',
  status: 'AVAILABLE',
  reserved_at: null,
  used_at: null,
  invoice_id: null,
  notes: '',
};

const ModalUpdateInvoiceSerialNumber: React.FC<Props> = ({
  modalEdit,
  setModalEdit,
  currentData,
  onSubmit,
  master,
}) => {
  const [form, setForm] = useState<InvoiceSerialNumberForm>(emptyForm);
  // call the shared dropdown hook at component top-level
  const dropdownRangesQuery = useDropdownSerialRanges({
    includeDeleted: false,
  });
  const { mutate } = useUpdateInvoiceSerialNumber({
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
    if (modalEdit && currentData) {
      const init: InvoiceSerialNumberForm = {
        range_id: currentData.range_id,
        serial_number: currentData.serial_number,
        status: currentData.status,
        reserved_at: currentData.reserved_at || null,
        used_at: currentData.used_at || null,
        invoice_id: currentData.invoice_id || null,
        notes: currentData.notes || '',
      };
      setForm(init);
    }
    if (!modalEdit) setForm(emptyForm);
  }, [modalEdit, currentData]);

  const changedFields = useMemo(() => {
    if (!currentData) return {};
    const diff: Partial<InvoiceSerialNumberForm> = {};
    (Object.keys(form) as (keyof InvoiceSerialNumberForm)[]).forEach(k => {
      const oldVal = currentData[k as keyof InvoiceSerialNumberForm] as unknown;
      const newVal = form[k];
      const oldEmpty = oldVal === null || oldVal === undefined || oldVal === '';
      const newEmpty = newVal === null || newVal === undefined || newVal === '';
      const equal =
        oldEmpty && newEmpty
          ? true
          : String(oldVal ?? '') === String(newVal ?? '');
      if (!equal) diff[k] = newVal as never;
    });
    return diff;
  }, [form, currentData]);

  const withinRange = (rangeId: string, serial: string) => {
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
    const range = availableRanges.find(r => r.id === rangeId);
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
    // Relax prefix matching: compare only non-digit characters (e.g., 'TST3' vs 'TST0003')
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

  const save = () => {
    if (!currentData) return;
    // Use the currently edited form values for validation (trim inputs)
    const newRangeId = (
      (form.range_id || currentData.range_id) as string
    ).trim();
    const newSerial = (
      (form.serial_number || currentData.serial_number) as string
    ).trim();

    // Debug info to help diagnose why validation fails
    try {
      const dropdownItems = dropdownRangesQuery.data?.data as
        | SerialRangeDropdownItem[]
        | undefined;
      const availableRanges = dropdownItems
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
      const rangeFound = availableRanges.find(r => r.id === newRangeId);
      /* eslint-disable no-console */
      console.log('[ModalUpdate] validating serial update', {
        newRangeId,
        newSerial,
        rangeFound,
        availableRangesCount: availableRanges.length,
        dropdownLoaded: !!dropdownItems,
      });
      if (!withinRange(newRangeId, newSerial)) {
        console.log('[ModalUpdate] withinRange check failed', {
          regexTest: SERIAL_RE.test(newSerial),
          prefixSerial: getPrefix3yy(newSerial),
          prefixRangeStart: rangeFound
            ? getPrefix3yy(rangeFound.start_serial)
            : null,
          last8Serial: last8(newSerial),
          last8RangeStart: rangeFound ? last8(rangeFound.start_serial) : null,
          last8RangeEnd: rangeFound ? last8(rangeFound.end_serial) : null,
        });
        Swal.fire(
          'Error',
          'Serial tidak sesuai dengan rentang yang dipilih.',
          'error',
        );
        return;
      }
    } catch (err) {
      console.error('[ModalUpdate] validation error', err);
      /* eslint-enable no-console */
      Swal.fire('Error', 'Terjadi kesalahan saat validasi serial.', 'error');
      return;
    }
    if (
      (form.status || currentData.status) === 'USED' &&
      !(form.used_at || currentData.used_at)
    ) {
      Swal.fire('Error', 'Status USED wajib memiliki Used At.', 'error');
      return;
    }
    if (
      (form.status || currentData.status) === 'RESERVED' &&
      !(form.reserved_at || currentData.reserved_at)
    ) {
      Swal.fire(
        'Error',
        'Status RESERVED wajib memiliki Reserved At.',
        'error',
      );
      return;
    }
    if (Object.keys(changedFields).length === 0) {
      Swal.fire('No Changes', 'Tidak ada perubahan.', 'info');
      return;
    }
    mutate(
      { id: currentData.id, payload: changedFields },
      {
        onSuccess: () => {
          onSubmit(changedFields);
          setModalEdit(false);
          Swal.fire('Updated', 'Serial berhasil diupdate.', 'success');
        },
      },
    );
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={() => setModalEdit(false)}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Edit Invoice Serial Number
                </h5>
                <button
                  onClick={() => setModalEdit(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5'>
                <div>
                  <label className='text-xs'>Range</label>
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
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Serial</label>
                    <input
                      className='form-input w-full'
                      value={form.serial_number}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          serial_number: e.target.value.trim(),
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className='text-xs'>Status</label>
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
                  </div>
                  <div>
                    <label className='text-xs'>Invoice</label>
                    <input
                      className='form-input w-full'
                      value={form.invoice_id || ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          invoice_id: e.target.value.trim() || null,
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
                    onClick={() => setModalEdit(false)}
                  >
                    Cancel
                  </button>
                  <button className='btn btn-primary' onClick={save}>
                    Save Changes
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

export default ModalUpdateInvoiceSerialNumber;
