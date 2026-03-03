import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import type {
  InvoiceSerialRange,
  InvoiceSerialRangeForm,
  SerialRangeStatus,
} from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';

type InvoiceSerialRangeFormWithEffective = InvoiceSerialRangeForm & {
  effective_from?: string | null;
  effective_to?: string | null;
};
import useUpdateSerialRange from '@/hooks/taxation/vat/output_invoice/serial_ranges/useUpdateSerialRange';

import { isValidSerialFlexible, parseDottedSerial } from './utils';

interface Props {
  modalEdit: boolean;
  setModalEdit: (v: boolean) => void;
  currentData?: InvoiceSerialRange;
}

const emptyForm: InvoiceSerialRangeFormWithEffective = {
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

const ModalUpdateInvoiceSerialRange: React.FC<Props> = ({
  modalEdit,
  setModalEdit,
  currentData,
}) => {
  const [form, setForm] =
    useState<InvoiceSerialRangeFormWithEffective>(emptyForm);
  // inlineErrors removed, validation now only triggers Swal
  const updateMutation = useUpdateSerialRange();

  useEffect(() => {
    if (modalEdit && currentData) {
      const init: InvoiceSerialRangeForm = {
        request_id: currentData.request_id,
        prefix: currentData.prefix || '',
        start_serial: currentData.start_serial || '',
        end_serial: currentData.end_serial || '',
        count: currentData.count ?? 0,
        status: currentData.status as SerialRangeStatus,
        effective_from: currentData.effective_from ?? undefined,
        effective_to: currentData.effective_to ?? undefined,
        notes: currentData.notes || '',
      };
      setForm(init);
    }
    if (!modalEdit) setForm(emptyForm);
  }, [modalEdit, currentData]);

  const changedFields = useMemo(() => {
    if (!currentData) return {};
    const diff: Partial<InvoiceSerialRangeForm> = {};
    (Object.keys(form) as (keyof InvoiceSerialRangeForm)[]).forEach(k => {
      // currentData conforms to SerialRange; form conforms to SerialRangeInput (alias types)
      const oldVal = (currentData as unknown as Record<string, unknown>)[
        k as string
      ];
      const newVal = (form as unknown as Record<string, unknown>)[k as string];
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

  const save = async () => {
    if (!currentData) return;
    const ie: Record<string, string> = {};
    // Validate serials (flexible)
    if (form.start_serial && !isValidSerialFlexible(form.start_serial)) {
      ie['start_serial'] = 'Format serial tidak valid.';
    }
    if (form.end_serial && !isValidSerialFlexible(form.end_serial)) {
      ie['end_serial'] = 'Format serial tidak valid.';
    }
    // If both dotted, ensure start <= end and auto-calc count
    const sN = parseDottedSerial(form.start_serial);
    const eN = parseDottedSerial(form.end_serial);
    let computedCount: number | null = null;
    if (sN != null && eN != null) {
      const sNum = Number(sN);
      const eNum = Number(eN);
      if (Number.isNaN(sNum) || Number.isNaN(eNum)) {
        ie['start_serial'] = 'Format serial tidak valid.';
        ie['end_serial'] = 'Format serial tidak valid.';
      } else if (sNum > eNum) {
        ie['end_serial'] = 'End harus >= Start';
      } else {
        computedCount = eNum - sNum + 1;
      }
    }
    // Count must be positive if provided
    if (typeof form.count === 'number' && form.count <= 0) {
      ie['count'] = 'Count harus > 0';
    }
    if (Object.keys(ie).length > 0) {
      Swal.fire('Error', 'Periksa kembali input yang tidak valid.', 'error');
      return;
    }
    if (Object.keys(changedFields).length === 0) {
      Swal.fire('No Changes', 'Tidak ada perubahan.', 'info');
      return;
    }
    const payload: Partial<InvoiceSerialRangeForm> = { ...changedFields };
    if (
      computedCount != null &&
      (changedFields.start_serial || changedFields.end_serial)
    ) {
      payload.count = computedCount;
    }
    try {
      await updateMutation.mutateAsync({ id: currentData.id, payload });
      Swal.fire('Success', 'Serial range updated.', 'success');
      setModalEdit(false);
    } catch (err: unknown) {
      let msg = 'Gagal update serial range.';
      if (err && typeof err === 'object' && 'response' in err) {
        const response = (err as { response?: { data?: { message?: string } } })
          .response;
        if (response?.data?.message) msg = response.data.message;
      }
      Swal.fire('Error', msg, 'error');
    }
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={() => setModalEdit(false)}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Edit Invoice Serial Range</h5>
                <button
                  aria-label='Close modal'
                  title='Close'
                  onClick={() => setModalEdit(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5'>
                {/* Core fields per new SerialRange model */}

                <div className='grid grid-cols-3 gap-4'>
                  <div>
                    <label className='text-xs'>Request ID</label>
                    <input
                      className='form-input w-full bg-slate-50 dark:bg-slate-900'
                      value={form.request_id}
                      disabled
                    />
                  </div>
                  <div>
                    <label className='text-xs'>Prefix</label>
                    <input
                      className='form-input w-full'
                      value={form.prefix ?? ''}
                      onChange={e =>
                        setForm(f => ({ ...f, prefix: e.target.value }))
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
                            (e.target.value as SerialRangeStatus) ||
                            'AVAILABLE',
                        }))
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
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Start Serial</label>
                    <input
                      className='form-input w-full'
                      value={form.start_serial}
                      onChange={e =>
                        setForm(f => ({ ...f, start_serial: e.target.value }))
                      }
                      placeholder='010.25.00000001 atau PRF62025005201'
                    />
                  </div>
                  <div>
                    <label className='text-xs'>End Serial</label>
                    <input
                      className='form-input w-full'
                      value={form.end_serial}
                      onChange={e =>
                        setForm(f => ({ ...f, end_serial: e.target.value }))
                      }
                      placeholder='010.25.00000100 atau PRF62025005300'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-3 gap-4'>
                  <div>
                    <label className='text-xs'>Count</label>
                    <input
                      type='number'
                      className='form-input w-full'
                      value={form.count ?? 0}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          count: Number(e.target.value || 0),
                        }))
                      }
                    />
                  </div>
                  <div className='col-span-2'>
                    <label className='text-xs'>Notes</label>
                    <input
                      className='form-input w-full'
                      value={form.notes ?? ''}
                      onChange={e =>
                        setForm(f => ({ ...f, notes: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Effective From</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={form.effective_from ?? ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          effective_from: e.target.value || undefined,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className='text-xs'>Effective To</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={form.effective_to ?? ''}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          effective_to: e.target.value || undefined,
                        }))
                      }
                    />
                  </div>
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

export default ModalUpdateInvoiceSerialRange;
