import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import type {
  SerialRangeInput,
  SerialRangeStatus,
} from '@/hooks/taxation/vat/output_invoice/serial_ranges/types';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

type SerialRangeInputWithEffective = SerialRangeInput & {
  effective_from?: string | null;
  effective_to?: string | null;
};
import { useCreateSerialRange } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useCreateSerialRequestRange';
import { useDropdownSerialRequestIds } from '@/hooks/taxation/vat/output_invoice/serial_ranges/useDropdownSerialRequestIds';

import { compareDottedSerial, isValidDottedSerial } from './utils';

interface Props {
  modal: boolean;
  setModal: (v: boolean) => void;
  onSubmitted?: () => void;
}

const initialForm: SerialRangeInputWithEffective = {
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

const ModalCreateInvoiceSerialRange: React.FC<Props> = ({
  modal,
  setModal,
  onSubmitted,
}) => {
  const [form, setForm] = useState<SerialRangeInputWithEffective>(initialForm);
  const [errors, setErrors] = useState<string[]>([]);
  const [inlineErrors, setInlineErrors] = useState<Record<string, string>>({});

  const { data: reqDropdown } = useDropdownSerialRequestIds();
  const requestOptions = useMemo(
    () =>
      reqDropdown?.data?.map(it => ({
        id: it.request_id,
        label: `${it.request_id} (${it.count})`,
      })) ?? [],
    [reqDropdown],
  );
  const { mutateAsync: createMutate, isPending } = useCreateSerialRange();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setErrors([]);
    }
  }, [modal]);

  const validate = () => {
    const e: string[] = [];
    const ie: Record<string, string> = {};
    if (!form.request_id) e.push('request_id');
    if (!form.start_serial) e.push('start_serial');
    if (!form.end_serial) e.push('end_serial');
    if (!form.status) e.push('status');

    if (form.start_serial && !isValidDottedSerial(form.start_serial)) {
      ie['start_serial'] = 'Format harus NNN.NN.NNNNNNNN';
    }
    if (form.end_serial && !isValidDottedSerial(form.end_serial)) {
      ie['end_serial'] = 'Format harus NNN.NN.NNNNNNNN';
    }
    if (
      form.start_serial &&
      form.end_serial &&
      compareDottedSerial(form.start_serial, form.end_serial) > 0
    ) {
      ie['end_serial'] = 'End harus >= Start';
    }

    const count = (() => {
      // derive count from dotted serials if valid
      const s = form.start_serial.replace(/\D/g, '');
      const e2 = form.end_serial.replace(/\D/g, '');
      if (s.length === 12 && e2.length === 12) {
        const sv = Number(s);
        const ev = Number(e2);
        if (!Number.isNaN(sv) && !Number.isNaN(ev) && ev >= sv) {
          return ev - sv + 1;
        }
      }
      return 0;
    })();
    if (count <= 0) ie['count'] = 'Count tidak valid (periksa start/end)';
    // update derived count in-form for submission
    form.count = count;

    setErrors(e);
    setInlineErrors(ie);
    return e.length === 0 && Object.keys(ie).length === 0;
  };

  const submit = async () => {
    if (!validate()) {
      Swal.fire('Error', 'Periksa kembali input yang tidak valid.', 'error');
      return;
    }
    try {
      const payload: SerialRangeInputWithEffective = {
        request_id: form.request_id,
        prefix: form.prefix || undefined,
        start_serial: form.start_serial,
        end_serial: form.end_serial,
        count: form.count,
        status: form.status as SerialRangeStatus,
        effective_from: form.effective_from || undefined,
        effective_to: form.effective_to || undefined,
        notes: form.notes || undefined,
      };
      await createMutate(payload);
      Swal.fire('Created', 'Serial range berhasil dibuat.', 'success');
      setModal(false);
      onSubmitted?.();
    } catch (err) {
      const message =
        err && typeof err === 'object' && 'message' in err
          ? String(
              (err as { message?: unknown }).message ?? 'Gagal membuat data',
            )
          : 'Gagal membuat data';
      Swal.fire('Error', message, 'error');
    }
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={() => {}}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Create Serial Range</h5>
                <button
                  aria-label='Close modal'
                  title='Close'
                  onClick={() => setModal(false)}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5'>
                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Request ID *</label>
                    <DropdownApiSearch<{ id: string; label: string }>
                      label=''
                      value={form.request_id}
                      dropdownMenuWidth={560}
                      onChange={item =>
                        setForm(f => ({
                          ...f,
                          request_id:
                            (typeof item === 'string' ? item : item?.id) || '',
                        }))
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
                    {errors.includes('request_id') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>Prefix</label>
                    <input
                      className='form-input w-full'
                      value={form.prefix || ''}
                      onChange={e =>
                        setForm(f => ({ ...f, prefix: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Start Serial *</label>
                    <input
                      className={`form-input w-full ${
                        inlineErrors['start_serial'] ? 'border-rose-400' : ''
                      }`}
                      aria-invalid={!!inlineErrors['start_serial']}
                      aria-describedby={
                        inlineErrors['start_serial']
                          ? 'err-start-serial'
                          : undefined
                      }
                      value={form.start_serial}
                      onChange={e =>
                        setForm(f => ({ ...f, start_serial: e.target.value }))
                      }
                    />
                    {inlineErrors['start_serial'] && (
                      <div
                        id='err-start-serial'
                        className='text-rose-500 text-xs mt-1'
                      >
                        {inlineErrors['start_serial']}
                      </div>
                    )}
                    {errors.includes('start_serial') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>End Serial *</label>
                    <input
                      className={`form-input w-full ${
                        inlineErrors['end_serial'] ? 'border-rose-400' : ''
                      }`}
                      aria-invalid={!!inlineErrors['end_serial']}
                      aria-describedby={
                        inlineErrors['end_serial']
                          ? 'err-end-serial'
                          : undefined
                      }
                      value={form.end_serial}
                      onChange={e =>
                        setForm(f => ({ ...f, end_serial: e.target.value }))
                      }
                    />
                    {inlineErrors['end_serial'] && (
                      <div
                        id='err-end-serial'
                        className='text-rose-500 text-xs mt-1'
                      >
                        {inlineErrors['end_serial']}
                      </div>
                    )}
                    {errors.includes('end_serial') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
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

                <div className='grid grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs'>Status *</label>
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
                    {errors.includes('status') && (
                      <div className='text-red-500 text-xs mt-1'>Required</div>
                    )}
                  </div>
                  <div>
                    <label className='text-xs'>Count (derived)</label>
                    <input
                      className={`form-input w-full ${
                        inlineErrors['count'] ? 'border-rose-400' : ''
                      }`}
                      value={form.count ?? 0}
                      readOnly
                      aria-invalid={!!inlineErrors['count']}
                    />
                    {inlineErrors['count'] && (
                      <div className='text-rose-500 text-xs mt-1'>
                        {inlineErrors['count']}
                      </div>
                    )}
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
                  <button
                    className='btn btn-primary'
                    onClick={submit}
                    disabled={isPending}
                  >
                    {isPending ? 'Creating...' : 'Create'}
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

export default ModalCreateInvoiceSerialRange;
