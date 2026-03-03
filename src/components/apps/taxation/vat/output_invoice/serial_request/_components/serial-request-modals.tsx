'use client';
import { Dialog, Transition } from '@headlessui/react';
import { Trash2 as IconTrashLines, X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import {
  ApproveSerialRequestForm,
  CancelSerialRequestForm,
  CreateSerialRequestForm,
  RejectSerialRequestForm,
  SerialRequestEntity,
} from './serial-request-types';
import { fmtNum, generateRangesForRequest, ymd } from './serial-request-utils';

// Modal debug helper (centralized to make it easy to change logging policy)
const modalDebug = (tag: string, payload?: unknown) => {
  // eslint-disable-next-line no-console
  console.debug(`[Modal:${tag}]`, payload ?? {});
};

const handleGenerateModalHeaderClose = (onClose: () => void) => {
  modalDebug('GenerateRangesModal.headerClose');
  onClose();
};

/* ================== Preview ================== */
export const PreviewModal: React.FC<{
  data: { row: SerialRequestEntity } | null;
  onClose: () => void;
}> = ({ data, onClose }) => {
  const r = data?.row;
  const sampleSerials = useMemo(() => {
    if (!r?.ranges?.data || !r.ranges.data.length) return [] as string[];
    const first = r.ranges.data[0];
    const s = String(first.start_serial || '');
    const m = s.match(/^(\d{2})\.(\d{2})\.(\d{2})\.(\d+)$/);
    if (!m) return [] as string[];
    const prefix = `${m[1]}.${m[2]}.${m[3]}.`;
    let seq = m[4];
    const incrementNumericString = (numStr: string) => {
      let carry = 1;
      const res: string[] = [];
      for (let i = numStr.length - 1; i >= 0; i--) {
        const d = parseInt(numStr[i], 10);
        if (Number.isNaN(d)) throw new Error('invalid numeric sequence');
        const sum = d + carry;
        res.push(String(sum % 10));
        carry = sum >= 10 ? 1 : 0;
      }
      if (carry) res.push('1');
      return res.reverse().join('');
    };
    const out: string[] = [];
    try {
      for (let i = 0; i < 3; i++) {
        const cur = i === 0 ? seq : (seq = incrementNumericString(seq));
        out.push(prefix + String(cur).padStart(11, '0'));
      }
    } catch {
      return [] as string[];
    }
    return out;
  }, [r]);
  return (
    <Transition appear show={!!data} as={Fragment}>
      <Dialog open={!!data} onClose={onClose} as='div'>
        {/* Backdrop overlay — clicks explicitly close and won't bubble */}
        <div
          className='fixed inset-0 z-[998] bg-[black]/60'
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onClose();
          }}
        />
        <div className='fixed inset-0 z-[998] overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-4xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Serial Request — Detail</h5>
                <button
                  type='button'
                  onClick={onClose}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5 text-sm'>
                {r ? (
                  <>
                    <section className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                      <div className='rounded bg-slate-50 p-3'>
                        <div className='font-semibold mb-1'>General</div>
                        <div className='space-y-0.5 text-[12px]'>
                          <div>Code: {r.request_code}</div>
                          <div>Date: {r.request_date}</div>
                          <div>Year: {r.year}</div>
                          <div>Strategy: {r.strategy}</div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-3'>
                        <div className='font-semibold mb-1'>Quantity</div>
                        <div className='space-y-0.5 text-[12px]'>
                          <div>Requested: {fmtNum(r.quantity_requested)}</div>
                          <div>
                            Approved: {fmtNum(r.quantity_approved || 0)}
                          </div>
                          <div>Status: {r.status}</div>
                        </div>
                      </div>
                      <div className='rounded bg-slate-50 p-3'>
                        <div className='font-semibold mb-1'>Meta</div>
                        <div className='space-y-0.5 text-[12px]'>
                          <div>Created: {r.created_date}</div>
                          <div>Updated: {r.updated_date || '—'}</div>
                        </div>
                      </div>
                    </section>

                    <div className='rounded border p-3 bg-slate-50 dark:bg-slate-900 text-sm'>
                      <div className='font-semibold mb-1'>
                        Coretax Serial Format
                      </div>
                      <div className='text-xs text-slate-600 mb-2'>
                        Format:{' '}
                        <code className='font-mono'>AA.BB.CC.XXXXXXXXXXX</code>—
                        AA: transaction type, BB: status, CC: year (2 digits),
                        sequence: 11 digits.
                      </div>
                      {sampleSerials.length ? (
                        <div className='text-xs'>
                          <div className='text-slate-500 mb-1'>
                            Sample serials (from first range start):
                          </div>
                          <div className='flex gap-2 flex-wrap'>
                            {sampleSerials.map(s => (
                              <div
                                key={s}
                                className='px-2 py-1 bg-white border rounded text-xs font-mono'
                              >
                                {s}
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <div className='text-xs text-slate-500'>
                          No sample available for this request.
                        </div>
                      )}
                    </div>

                    {!!r.ranges?.data?.length && (
                      <section className='space-y-2'>
                        <div className='font-semibold'>Ranges</div>
                        <div className='grid grid-cols-1 md:grid-cols-12 gap-4'>
                          <table className='min-w-full text-[12px] border'>
                            <thead className='bg-slate-100'>
                              <tr>
                                <th className='p-2 text-left'>#</th>
                                <th className='p-2 text-left'>Start</th>
                                <th className='p-2 text-left'>End</th>
                                <th className='p-2 text-right'>Count</th>
                                <th className='p-2 text-left'>Status</th>
                              </tr>
                            </thead>
                            <tbody>
                              {r.ranges.data.map((g, i) => (
                                <tr key={g.id} className='border-t'>
                                  <td className='p-2'>{i + 1}</td>

                                  <td className='p-2'>{g.start_serial}</td>
                                  <td className='p-2'>{g.end_serial}</td>
                                  <td className='p-2 text-right'>
                                    {fmtNum(g.count)}
                                  </td>
                                  <td className='p-2'>{g.status}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </section>
                    )}

                    {!!r.status_history?.data?.length && (
                      <section className='space-y-2'>
                        <div className='font-semibold'>Status Timeline</div>
                        <ol className='text-[12px] space-y-1'>
                          {r.status_history.data.map((h, i) => (
                            <li key={i}>
                              <span className='font-medium'>{h.at}</span> —{' '}
                              {h.from || '∅'} → {h.to}
                              {h.reason ? ` • ${h.reason}` : ''}
                            </li>
                          ))}
                        </ol>
                      </section>
                    )}
                  </>
                ) : null}
              </div>
              <div className='px-5 pb-5 flex justify-end'>
                <button className='btn btn-primary' onClick={onClose}>
                  Close
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

/* ================== Create ================== */
export const CreateModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: CreateSerialRequestForm;
  setForm: (
    _u: (_prev: CreateSerialRequestForm) => CreateSerialRequestForm,
  ) => void;
  onSubmit: () => void;
}> = ({ open, onClose, form, setForm, onSubmit }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Create Serial Request</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='text-xs block mb-1'>Request Date</label>
                  <input
                    type='date'
                    className='form-input w-full'
                    value={form.request_date}
                    onChange={e =>
                      setForm(f => ({ ...f, request_date: e.target.value }))
                    }
                  />
                </div>
                <div>
                  <label className='text-xs block mb-1'>Year</label>
                  <input
                    type='number'
                    min={2014}
                    className='form-input w-full'
                    value={form.year}
                    onChange={e =>
                      setForm(f => ({ ...f, year: Number(e.target.value) }))
                    }
                  />
                </div>
                <div>
                  <label className='text-xs block mb-1'>Qty</label>
                  <input
                    type='number'
                    min={1}
                    className='form-input w-full'
                    value={form.quantity_requested}
                    onChange={e =>
                      setForm(f => ({
                        ...f,
                        quantity_requested: Number(e.target.value),
                      }))
                    }
                  />
                </div>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='text-xs block mb-1'>Strategy</label>
                  <select
                    className='form-select w-full'
                    value={form.strategy}
                    onChange={e =>
                      setForm(f => ({
                        ...f,
                        strategy: e.target.value as
                          | 'AUTO_GENERATE'
                          | 'EXTERNAL_SYNC',
                      }))
                    }
                  >
                    <option value='AUTO_GENERATE'>AUTO_GENERATE</option>
                    <option value='EXTERNAL_SYNC'>EXTERNAL_SYNC</option>
                  </select>
                </div>
                {/* prefix removed from Create form — backend will ignore/send null */}
              </div>
              <div>
                <label className='text-xs block mb-1'>Notes</label>
                <textarea
                  className='form-textarea w-full'
                  rows={3}
                  value={form.notes || ''}
                  onChange={e =>
                    setForm(f => ({ ...f, notes: e.target.value || null }))
                  }
                  placeholder='Catatan tambahan (opsional)'
                />
              </div>
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={onSubmit}
              >
                Create
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Submit ================== */
export const SubmitModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  target?: SerialRequestEntity;
}> = ({ open, onClose, onConfirm, target }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      {/* Use Dialog.Overlay so clicks on the backdrop are handled explicitly and won't bubble into other handlers */}
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          // Prevent any click from bubbling further; just close the modal.
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel
            className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'
            onKeyDown={e => {
              // Prevent Enter key from triggering default form submit behavior
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
          >
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Submit Request</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 text-sm'>
              <p>
                Kirim request{' '}
                <span className='font-medium'>{target?.request_code}</span>{' '}
                menjadi <span className='font-semibold'>SUBMITTED</span>?
              </p>
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={onConfirm}
              >
                Submit
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Approve ================== */
export const ApproveModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: ApproveSerialRequestForm;
  setForm: (
    _u: (_prev: ApproveSerialRequestForm) => ApproveSerialRequestForm,
  ) => void;
  request?: SerialRequestEntity;
  onConfirm: () => void;
}> = ({ open, onClose, form, setForm, request, onConfirm }) => {
  const previewRanges = useMemo(() => {
    if (!request) return [];
    return generateRangesForRequest(
      request,
      form.quantity_approved,
      form.chunk_size,
    );
  }, [request, form.quantity_approved, form.chunk_size]);

  useEffect(() => {
    if (!open) return;
    if (request && request.strategy === 'EXTERNAL_SYNC') {
      // default generate_now off
      setForm(f => ({ ...f, generate_now: false }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog open={open} onClose={onClose} as='div'>
        <div
          className='fixed inset-0 z-[999] bg-[black]/60'
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            onClose();
          }}
        />
        <div className='fixed inset-0 z-[999] overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Approve Request</h5>
                <button
                  type='button'
                  onClick={onClose}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-4'>
                <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
                  <div className='md:col-span-2'>
                    <label className='text-xs block mb-1'>
                      Quantity Approved
                    </label>
                    <input
                      type='number'
                      min={1}
                      className='form-input w-full'
                      value={form.quantity_approved}
                      onChange={e =>
                        setForm(f => ({
                          ...f,
                          quantity_approved: Number(e.target.value),
                        }))
                      }
                    />
                    <div className='text-[11px] text-slate-500 mt-1'>
                      Maksimal {fmtNum(request?.quantity_requested || 0)}.
                    </div>
                  </div>
                  <div className='md:col-span-2'>
                    <label className='text-xs block mb-1'>
                      Generate Ranges Now?
                    </label>
                    <div className='flex items-center gap-3'>
                      <label className='inline-flex items-center gap-1 text-xs'>
                        <input
                          type='checkbox'
                          className='form-checkbox'
                          checked={!!form.generate_now}
                          onChange={e =>
                            setForm(f => ({
                              ...f,
                              generate_now: e.target.checked,
                            }))
                          }
                        />
                        Generate now (offline)
                      </label>
                    </div>
                    <div className='mt-2'>
                      <label className='text-xs block mb-1'>
                        Chunk Size (optional)
                      </label>
                      <input
                        type='number'
                        min={1}
                        className='form-input w-full'
                        value={form.chunk_size || ''}
                        onChange={e =>
                          setForm(f => ({
                            ...f,
                            chunk_size: e.target.value
                              ? Number(e.target.value)
                              : null,
                          }))
                        }
                        placeholder='Contoh: 100'
                        disabled={!form.generate_now}
                      />
                    </div>
                  </div>
                </div>

                {/* Effective dates for approved generation */}
                {form.generate_now && (
                  <div className='grid grid-cols-2 gap-3'>
                    <div>
                      <label className='text-xs block mb-1'>
                        Effective From
                      </label>
                      <input
                        type='date'
                        className='form-input w-full'
                        value={(form.effective_from as string) ?? ''}
                        onChange={e =>
                          setForm(f => ({
                            ...f,
                            effective_from: e.target.value || null,
                          }))
                        }
                      />
                    </div>
                    <div>
                      <label className='text-xs block mb-1'>Effective To</label>
                      <input
                        type='date'
                        className='form-input w-full'
                        value={(form.effective_to as string) ?? ''}
                        onChange={e =>
                          setForm(f => ({
                            ...f,
                            effective_to: e.target.value || null,
                          }))
                        }
                      />
                    </div>
                  </div>
                )}

                {form.generate_now && !!request && (
                  <div className='rounded border p-3'>
                    <div className='font-semibold mb-2'>Preview Ranges</div>
                    <div className='text-[12px] text-slate-600 mb-2'>
                      Akan dibuat{' '}
                      <span className='font-semibold'>
                        {previewRanges.length}
                      </span>{' '}
                      range.
                    </div>
                    <div className='overflow-x-auto'>
                      <table className='min-w-full text-[12px] border'>
                        <thead className='bg-slate-100'>
                          <tr>
                            <th className='p-2 text-left'>#</th>
                            <th className='p-2 text-left'>Start</th>
                            <th className='p-2 text-left'>End</th>
                            <th className='p-2 text-right'>Count</th>
                          </tr>
                        </thead>
                        <tbody>
                          {previewRanges.slice(0, 10).map((g, i) => (
                            <tr key={g.id} className='border-t'>
                              <td className='p-2'>{i + 1}</td>
                              <td className='p-2'>{g.start_serial}</td>
                              <td className='p-2'>{g.end_serial}</td>
                              <td className='p-2 text-right'>
                                {fmtNum(g.count)}
                              </td>
                            </tr>
                          ))}
                          {previewRanges.length > 10 && (
                            <tr className='border-t'>
                              <td className='p-2' colSpan={4}>
                                …and {previewRanges.length - 10} more ranges
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
              <div className='px-5 pb-5 flex justify-end gap-2'>
                <button
                  type='button'
                  className='btn btn-outline-secondary'
                  onClick={onClose}
                >
                  Cancel
                </button>
                <button
                  type='button'
                  className='btn btn-primary'
                  onClick={onConfirm}
                >
                  Approve
                </button>
              </div>
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

/* ================== Reject ================== */
export const RejectModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: RejectSerialRequestForm;
  setForm: (
    _u: (_prev: RejectSerialRequestForm) => RejectSerialRequestForm,
  ) => void;
  onConfirm: () => void;
}> = ({ open, onClose, form, setForm, onConfirm }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Reject Request</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 space-y-2'>
              <label className='text-xs block mb-1'>Reason (required)</label>
              <input
                className='form-input w-full'
                value={form.reason}
                onChange={e => setForm(f => ({ ...f, reason: e.target.value }))}
                placeholder='Alasan penolakan'
              />
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={onConfirm}
                disabled={!form.reason.trim()}
              >
                Reject
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Cancel ================== */
export const CancelModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: CancelSerialRequestForm;
  setForm: (
    _u: (_prev: CancelSerialRequestForm) => CancelSerialRequestForm,
  ) => void;
  onConfirm: () => void;
}> = ({ open, onClose, form, setForm, onConfirm }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Cancel Request</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 space-y-2'>
              <label className='text-xs block mb-1'>Reason (optional)</label>
              <input
                className='form-input w-full'
                value={form.reason || ''}
                onChange={e =>
                  setForm(f => ({ ...f, reason: e.target.value || null }))
                }
                placeholder='Keterangan pembatalan'
              />
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Close
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={onConfirm}
              >
                Confirm Cancel
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Bulk Create ================== */
export const BulkModal: React.FC<{
  open: boolean;
  onClose: () => void;
  text: string; // kept for backward compatibility; will be rebuilt from rows
  setText: (_v: string) => void;
  onSubmit: () => void; // parent will parse text -> api.bulkCreateFromText
}> = ({ open, onClose, text, setText, onSubmit }) => {
  interface Row {
    request_date: string;
    year: string; // keep as string for easier editing
    qty: string;
    strategy: 'AUTO_GENERATE' | 'EXTERNAL_SYNC';
    notes: string;
  }
  const today = ymd(new Date());
  const defaultYear = String(new Date().getFullYear());
  const blank: Row = {
    request_date: today,
    year: defaultYear,
    qty: '',
    strategy: 'AUTO_GENERATE',
    notes: '',
  };

  const [rows, setRows] = useState<Row[]>([blank]);
  const [isLoading, setIsLoading] = useState(false);

  // Parse incoming text (if any) when modal opened
  useEffect(() => {
    if (!open) return;
    if (!text) {
      setRows([blank]);
      return;
    }
    const lines = text
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(l => l && !l.startsWith('#'));
    if (!lines.length) {
      setRows([blank]);
      return;
    }
    const parsed: Row[] = [];
    for (const line of lines) {
      let parts = line.split('\t');
      if (parts.length < 2) parts = line.split(',');
      const [request_date, year, qty, strategy, ...noteRest] = parts.map(p =>
        p.trim(),
      );
      if (!request_date || !year || !qty) continue;
      parsed.push({
        request_date,
        year,
        qty,
        strategy: (strategy as Row['strategy']) || 'AUTO_GENERATE',
        notes: (noteRest || []).join(',') || '',
      });
    }
    setRows(parsed.length ? parsed : [blank]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const rebuildText = (rs: Row[]) => {
    const header =
      '# Format: request_date(YYYY-MM-DD),year,qty,strategy(optional: AUTO_GENERATE|EXTERNAL_SYNC),notes';
    const body = rs
      .filter(r => r.request_date && r.year && r.qty)
      .map(r =>
        [r.request_date, r.year, r.qty, r.strategy || '', r.notes || ''].join(
          ',',
        ),
      )
      .join('\n');
    setText(`${header}\n${body}`);
  };

  const addRow = () => {
    setRows(p => {
      const next = [...p, { ...blank }];
      rebuildText(next);
      return next;
    });
  };
  const removeRow = (i: number) => {
    setRows(p => {
      const next = p.filter((_, idx) => idx !== i);
      rebuildText(next);
      return next.length ? next : [blank];
    });
  };
  const change = <K extends keyof Row>(i: number, k: K, v: Row[K]) => {
    setRows(p => {
      const next = p.map((r, idx) => (idx === i ? { ...r, [k]: v } : r));
      // auto-sync year when request_date changes and year empty or mismatch
      if (k === 'request_date') {
        const yr = String((v as string).slice(0, 4));
        next[i].year = yr;
      }
      rebuildText(next);
      return next;
    });
  };

  const handlePaste: React.ClipboardEventHandler<HTMLTextAreaElement> = e => {
    const txt = e.clipboardData.getData('text');
    if (!txt) return;
    const lines = txt
      .split(/\r?\n/)
      .map(l => l.trim())
      .filter(Boolean);
    if (!lines.length) return;
    const items: Row[] = [];
    for (const line of lines) {
      let parts = line.split('\t');
      if (parts.length < 2) parts = line.split(',');
      const [request_date, year, qty, strategy, ...noteRest] = parts.map(p =>
        p.trim(),
      );
      if (!request_date || !year || !qty) continue;
      items.push({
        request_date,
        year,
        qty,
        strategy: (strategy as Row['strategy']) || 'AUTO_GENERATE',
        notes: (noteRest || []).join(',') || '',
      });
    }
    if (items.length) {
      setRows(p => {
        const next = [...p, ...items];
        rebuildText(next);
        return next;
      });
    }
  };

  const valid = (r: Row) => !!r.request_date && !!r.year && !!r.qty;
  const allValid = rows.every(valid);

  const handleSubmit = async () => {
    if (!allValid) return;
    try {
      setIsLoading(true);
      rebuildText(rows); // ensure latest
      await onSubmit();
      setRows([blank]);
    } finally {
      setIsLoading(false);
    }
  };

  const headerText =
    '# Format: request_date(YYYY-MM-DD),year,qty,strategy(optional: AUTO_GENERATE|EXTERNAL_SYNC),notes';

  const reset = () => {
    setRows([blank]);
    setText(headerText + '\n');
  };
  const handleClose = () => {
    reset();
    onClose();
  };

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog open={open} onClose={handleClose} as='div'>
        <div className='fixed inset-0 z-[999] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-5xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  Bulk Insert — Serial Requests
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
                    Paste from CSV/Excel (optional)
                  </label>
                  <div className='text-xs text-slate-500 mb-1'>
                    {headerText}
                  </div>
                  <textarea
                    className='form-textarea w-full font-mono text-xs'
                    rows={3}
                    placeholder='2025-04-01,2025,100,AUTO_GENERATE,010,Stok awal'
                    onPaste={handlePaste}
                  />
                </div>
                <div className='overflow-x-auto'>
                  <table className='min-w-full text-xs border border-slate-200 dark:border-slate-700'>
                    <thead className='bg-slate-100 dark:bg-slate-800'>
                      <tr>
                        <th className='p-2 text-left'>#</th>
                        <th className='p-2 text-left'>Request Date</th>
                        <th className='p-2 text-left'>Year</th>
                        <th className='p-2 text-left'>Qty</th>
                        <th className='p-2 text-left'>Strategy</th>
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
                          <td className='p-1 align-top w-[140px]'>
                            <input
                              type='date'
                              className='form-input form-input-sm w-full'
                              value={r.request_date}
                              onChange={e =>
                                change(i, 'request_date', e.target.value)
                              }
                            />
                          </td>
                          <td className='p-1 align-top w-[120px]'>
                            <input
                              type='number'
                              className='form-input form-input-sm w-full'
                              value={r.year}
                              onChange={e => change(i, 'year', e.target.value)}
                              min={2014}
                            />
                          </td>
                          <td className='p-1 align-top w-[120px]'>
                            <input
                              type='number'
                              className='form-input form-input-sm w-full'
                              value={r.qty}
                              onChange={e => change(i, 'qty', e.target.value)}
                              min={1}
                            />
                          </td>
                          <td className='p-1 align-top w-[200px]'>
                            <select
                              className='form-select form-select-sm w-full'
                              value={r.strategy}
                              onChange={e =>
                                change(
                                  i,
                                  'strategy',
                                  e.target.value as Row['strategy'],
                                )
                              }
                            >
                              <option value='AUTO_GENERATE'>
                                AUTO_GENERATE
                              </option>
                              <option value='EXTERNAL_SYNC'>
                                EXTERNAL_SYNC
                              </option>
                            </select>
                          </td>
                          <td className='p-1 align-top'>
                            <input
                              className='form-input form-input-sm w-full'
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
                                type='button'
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
                    type='button'
                    onClick={addRow}
                  >
                    + Row
                  </button>
                  <div className='flex items-center gap-2'>
                    <button
                      className='btn btn-outline-secondary'
                      type='button'
                      onClick={handleClose}
                    >
                      Cancel
                    </button>
                    <button
                      className='btn btn-primary'
                      type='button'
                      onClick={handleSubmit}
                      disabled={!allValid || isLoading}
                    >
                      {isLoading
                        ? 'Saving...'
                        : `Create ${rows.length} Request`}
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

/* ================== Mass Update (DRAFT) ================== */
export const UpdateModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: {
    year?: number;
    quantity_requested?: number;
    strategy?: SerialRequestEntity['strategy'];
    notes?: string | null;
  };
  setForm: (
    _u: (_prev: {
      year?: number;
      quantity_requested?: number;
      strategy?: SerialRequestEntity['strategy'];
      notes?: string | null;
    }) => {
      year?: number;
      quantity_requested?: number;
      strategy?: SerialRequestEntity['strategy'];
      notes?: string | null;
    },
  ) => void;
  onSubmit: () => void;
  disabled: boolean;
  selectedCount: number;
}> = ({ open, onClose, form, setForm, onSubmit, disabled, selectedCount }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Mass Update DRAFT</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 space-y-4'>
              <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                <div>
                  <label className='text-xs block mb-1'>Year</label>
                  <input
                    type='number'
                    min={2014}
                    className='form-input w-full'
                    value={form.year ?? ''}
                    onChange={e =>
                      setForm(_f => ({
                        ..._f,
                        year: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className='text-xs block mb-1'>Qty</label>
                  <input
                    type='number'
                    min={1}
                    className='form-input w-full'
                    value={form.quantity_requested ?? ''}
                    onChange={e =>
                      setForm(_f => ({
                        ..._f,
                        quantity_requested: e.target.value
                          ? Number(e.target.value)
                          : undefined,
                      }))
                    }
                  />
                </div>
                <div>
                  <label className='text-xs block mb-1'>Strategy</label>
                  <select
                    className='form-select w-full'
                    value={form.strategy || ''}
                    onChange={e =>
                      setForm(_f => ({
                        ..._f,
                        strategy: (e.target.value || undefined) as
                          | 'AUTO_GENERATE'
                          | 'EXTERNAL_SYNC'
                          | undefined,
                      }))
                    }
                  >
                    <option value=''>— Keep —</option>
                    <option value='AUTO_GENERATE'>AUTO_GENERATE</option>
                    <option value='EXTERNAL_SYNC'>EXTERNAL_SYNC</option>
                  </select>
                </div>
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='text-xs block mb-1'>Notes</label>
                  <input
                    className='form-input w-full'
                    value={form.notes ?? ''}
                    onChange={e =>
                      setForm(_f => ({ ..._f, notes: e.target.value }))
                    }
                  />
                </div>
              </div>
              <div className='text-xs text-slate-600'>
                Hanya baris berstatus{' '}
                <span className='font-semibold'>DRAFT</span> yang akan diupdate.
              </div>
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={onSubmit}
                disabled={disabled}
              >
                Apply to {selectedCount} Selected
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Bulk Generate Ranges ================== */
export const GenerateRangesBulkModalInner: React.FC<{
  form: {
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  };
  setForm: (
    _u: (_prev: {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    }) => {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ) => void;
  onClose: () => void;
  onConfirm: (_opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => Promise<void> | void;
  selectedCount: number;
}> = ({ form, setForm, onClose, onConfirm, selectedCount }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [confirmTriggered, setConfirmTriggered] = useState(false);
  const [localFrom, setLocalFrom] = useState<string | null>(
    form.effective_from ?? null,
  );
  const [localTo, setLocalTo] = useState<string | null>(
    form.effective_to ?? null,
  );

  useEffect(() => {
    modalDebug('GenerateRangesBulkModalInner.mount', { selectedCount, form });
    return () => {
      modalDebug('GenerateRangesBulkModalInner.unmount');
    };
  }, [selectedCount, form]);

  const handleConfirm = async () => {
    if (confirmTriggered) return;
    setConfirmTriggered(true);
    setIsLoading(true);
    try {
      modalDebug('GenerateRangesBulkModalInner.handleConfirm.start', {
        selectedCount,
        form,
        localFrom,
        localTo,
      });

      // persist dates into outer form state so caller can read them
      setForm(_prev => ({
        ..._prev,
        effective_from: localFrom,
        effective_to: localTo,
      }));

      const opts = {
        chunk_size: form.chunk_size ?? undefined,
        effective_from: localFrom ?? undefined,
        effective_to: localTo ?? undefined,
      } as {
        chunk_size?: number | null;
        effective_from?: string | null;
        effective_to?: string | null;
      };

      modalDebug('GenerateRangesBulkModalInner.calling.onConfirm', opts);

      await Promise.resolve(onConfirm(opts));

      modalDebug('GenerateRangesBulkModalInner.onConfirm.resolved', opts);

      onClose();
    } catch (err) {
      modalDebug('GenerateRangesBulkModalInner.handleConfirm.error', err);
      const e = err as { message?: string };
      Swal.fire('Error', e?.message || 'Failed to generate ranges', 'error');
    } finally {
      setIsLoading(false);
      setConfirmTriggered(false);
    }
  };

  return (
    <>
      <div className='p-5 space-y-3'>
        <div className='text-sm text-slate-600'>
          Akan melakukan generate ranges untuk{' '}
          <span className='font-semibold'>{selectedCount}</span> request
          terpilih.
        </div>
        <div className='grid grid-cols-2 gap-3'>
          <div>
            <label className='block text-xs text-gray-600 mb-1'>
              Effective From
            </label>
            <input
              type='date'
              className='input w-full'
              value={localFrom ?? ''}
              onChange={e => setLocalFrom(e.target.value || null)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            />
          </div>
          <div>
            <label className='block text-xs text-gray-600 mb-1'>
              Effective To
            </label>
            <input
              type='date'
              className='input w-full'
              value={localTo ?? ''}
              onChange={e => setLocalTo(e.target.value || null)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            />
          </div>
        </div>
        <div>
          <label className='text-xs block mb-1'>Chunk Size (opsional)</label>
          <input
            type='number'
            min={1}
            className='form-input w-full'
            value={form.chunk_size ?? ''}
            onChange={e =>
              setForm(_prev => ({
                chunk_size: e.target.value
                  ? Math.max(1, Number(e.target.value))
                  : null,
              }))
            }
            placeholder='Contoh: 100'
          />
          <div className='text-[11px] text-slate-500 mt-1'>
            Kosongkan untuk default (100).
          </div>
        </div>
      </div>
      <div className='px-5 pb-5 flex justify-end gap-2'>
        <button
          type='button'
          className='btn btn-outline-secondary'
          onClick={() => {
            modalDebug('GenerateRangesBulkModalInner.cancelClick', {
              selectedCount,
              form,
              localFrom,
              localTo,
            });
            onClose();
          }}
          disabled={isLoading}
        >
          Cancel
        </button>
        <button
          type='button'
          className='btn btn-primary'
          onClick={() => void handleConfirm()}
          disabled={isLoading}
        >
          {isLoading ? (
            <span className='inline-flex items-center gap-2'>
              <svg
                className='animate-spin'
                width='14'
                height='14'
                viewBox='0 0 24 24'
                fill='none'
                xmlns='http://www.w3.org/2000/svg'
              >
                <circle
                  cx='12'
                  cy='12'
                  r='10'
                  stroke='currentColor'
                  strokeWidth='4'
                  strokeOpacity='0.25'
                />
                <path
                  d='M22 12a10 10 0 00-10-10'
                  stroke='currentColor'
                  strokeWidth='4'
                  strokeLinecap='round'
                />
              </svg>
              Generating...
            </span>
          ) : (
            'Generate'
          )}
        </button>
      </div>
    </>
  );
};

export const GenerateRangesBulkModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: {
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  };
  setForm: (
    _u: (_prev: {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    }) => {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ) => void;
  onConfirm: (_opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => Promise<void> | void;
  selectedCount: number;
}> = ({ open, onClose, form, setForm, onConfirm, selectedCount }) => (
  <GenerateRangesBulkModalWrapper
    open={open}
    onClose={onClose}
    form={form}
    setForm={setForm}
    onConfirm={onConfirm}
    selectedCount={selectedCount}
  />
);

const GenerateRangesBulkModalWrapper: React.FC<{
  open: boolean;
  onClose: () => void;
  form: {
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  };
  setForm: (
    _u: (_prev: {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    }) => {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ) => void;
  onConfirm: () => Promise<void> | void;
  selectedCount: number;
}> = ({ open, onClose, form, setForm, onConfirm, selectedCount }) => {
  const handleHeaderClose = () => {
    modalDebug('GenerateRangesBulkModal.headerClose', { selectedCount, form });
    onClose();
  };

  return (
    <Transition appear show={open} as={Fragment}>
      <Dialog open={open} onClose={onClose} as='div'>
        {/* Backdrop overlay — clicks explicitly close and won't bubble */}
        <div
          className='fixed inset-0 z-[999] bg-[black]/60'
          onClick={(e: React.MouseEvent) => {
            e.stopPropagation();
            modalDebug('GenerateRangesBulkModal.overlayClick', {
              selectedCount,
              form,
            });
            onClose();
          }}
        />
        <div className='fixed inset-0 z-[999] overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel
              className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  e.stopPropagation();
                }
              }}
            >
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>Generate Ranges (Bulk)</h5>
                <button
                  type='button'
                  onClick={handleHeaderClose}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <GenerateRangesBulkModalInner
                form={form}
                setForm={setForm}
                onClose={onClose}
                onConfirm={onConfirm}
                selectedCount={selectedCount}
              />
            </Dialog.Panel>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
};

/* ================== Generate Ranges (single item) ================== */
export const GenerateRangesModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: {
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  };
  setForm: (
    _u: (_prev: {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    }) => {
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ) => void;
  onConfirm: () => Promise<void> | void;
  target?: SerialRequestEntity | null;
}> = ({ open, onClose, form, setForm, onConfirm, target }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 z-[999] bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          // eslint-disable-next-line no-console
          console.debug('[GenerateRangesModal] overlay click -> onClose');
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel
            className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault();
                e.stopPropagation();
              }
            }}
          >
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>
                Generate Ranges{target ? ` — ${target.request_code}` : ''}
              </h5>
              <button
                type='button'
                onClick={() => {
                  handleGenerateModalHeaderClose(onClose);
                }}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <GenerateRangesBulkModalInner
              form={form}
              setForm={setForm}
              onClose={onClose}
              onConfirm={onConfirm}
              selectedCount={target ? 1 : 0}
            />
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);

/* ================== Approve (Bulk) ================== */
export const ApproveBulkModal: React.FC<{
  open: boolean;
  onClose: () => void;
  form: {
    quantity_approved: number;
    generate_now: boolean;
    chunk_size: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  };
  setForm: (
    _u: (_prev: {
      quantity_approved: number;
      generate_now: boolean;
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    }) => {
      quantity_approved: number;
      generate_now: boolean;
      chunk_size: number | null;
      effective_from?: string | null;
      effective_to?: string | null;
    },
  ) => void;
  onConfirm: (_opts?: {
    chunk_size?: number | null;
    effective_from?: string | null;
    effective_to?: string | null;
  }) => Promise<void> | void;
  selectedCount: number;
}> = ({ open, onClose, form, setForm, onConfirm, selectedCount }) => (
  <Transition appear show={open} as={Fragment}>
    <Dialog open={open} onClose={onClose} as='div'>
      <div
        className='fixed inset-0 bg-[black]/60'
        onClick={(e: React.MouseEvent) => {
          e.stopPropagation();
          onClose();
        }}
      />
      <div className='fixed inset-0 z-[999] overflow-y-auto'>
        <div className='flex min-h-screen items-start justify-center px-4'>
          <Dialog.Panel className='panel my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
            <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
              <h5 className='text-lg font-bold'>Approve (Bulk)</h5>
              <button
                type='button'
                onClick={onClose}
                className='text-white-dark hover:text-dark'
              >
                <IconX />
              </button>
            </div>
            <div className='p-5 space-y-4'>
              <div className='text-sm text-slate-600'>
                Menyetujui{' '}
                <span className='font-semibold'>{selectedCount}</span> request
                berstatus SUBMITTED.
              </div>
              <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                <div>
                  <label className='text-xs block mb-1'>
                    Quantity Approved (uniform)
                  </label>
                  <input
                    type='number'
                    min={1}
                    className='form-input w-full'
                    value={form.quantity_approved}
                    onChange={e =>
                      setForm(p => ({
                        ...p,
                        quantity_approved: Math.max(
                          1,
                          Number(e.target.value || 0),
                        ),
                      }))
                    }
                    placeholder='Contoh: 100'
                  />
                  <div className='text-[11px] text-slate-500 mt-1'>
                    Akan diterapkan ke semua item (dibatasi maksimal permintaan
                    tiap item).
                  </div>
                </div>
                <div>
                  <label className='text-xs block mb-1'>
                    Generate Ranges Now?
                  </label>
                  <label className='inline-flex items-center gap-2 text-xs'>
                    <input
                      type='checkbox'
                      className='form-checkbox'
                      checked={!!form.generate_now}
                      onChange={e =>
                        setForm(p => ({ ...p, generate_now: e.target.checked }))
                      }
                    />
                    Generate sekarang (offline)
                  </label>
                  <div className='mt-2'>
                    <label className='text-xs block mb-1'>
                      Chunk Size (opsional)
                    </label>
                    <input
                      type='number'
                      min={1}
                      className='form-input w-full'
                      value={form.chunk_size ?? ''}
                      onChange={e =>
                        setForm(p => ({
                          ...p,
                          chunk_size: e.target.value
                            ? Math.max(1, Number(e.target.value))
                            : null,
                        }))
                      }
                      placeholder='Contoh: 100'
                      disabled={!form.generate_now}
                    />
                  </div>
                </div>
              </div>
              {form.generate_now && (
                <div className='grid grid-cols-2 gap-3'>
                  <div>
                    <label className='text-xs block mb-1'>Effective From</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={(form.effective_from as string) ?? ''}
                      onChange={e =>
                        setForm(p => ({
                          ...p,
                          effective_from: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                  <div>
                    <label className='text-xs block mb-1'>Effective To</label>
                    <input
                      type='date'
                      className='form-input w-full'
                      value={(form.effective_to as string) ?? ''}
                      onChange={e =>
                        setForm(p => ({
                          ...p,
                          effective_to: e.target.value || null,
                        }))
                      }
                    />
                  </div>
                </div>
              )}
            </div>
            <div className='px-5 pb-5 flex justify-end gap-2'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={onClose}
              >
                Cancel
              </button>
              <button
                type='button'
                className='btn btn-primary'
                onClick={() =>
                  void onConfirm({
                    chunk_size: form.chunk_size ?? undefined,
                    effective_from: form.effective_from ?? undefined,
                    effective_to: form.effective_to ?? undefined,
                  })
                }
              >
                Approve
              </button>
            </div>
          </Dialog.Panel>
        </div>
      </div>
    </Dialog>
  </Transition>
);
