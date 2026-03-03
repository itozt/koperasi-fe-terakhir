'use client';

import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment } from 'react';

type FormState = {
  id?: string;
  invoice_number: string;
  invoice_date?: string | null;
  supplier_name?: string | null;
  dpp?: string;
  vat?: string;
  grand?: string;
  autoVat?: boolean;
  description?: string;
};

interface Props {
  show: boolean;
  form: FormState;
  setForm: React.Dispatch<React.SetStateAction<FormState>>;
  onClose: () => void;
  onSave: () => void;
  pct11: (dpp: number) => number;
}

const ModalEntry: React.FC<Props> = ({
  show,
  form,
  setForm,
  onClose,
  onSave,
  pct11,
}) => {
  return (
    <Transition appear show={show} as={Fragment}>
      <Dialog open={show} onClose={onClose} as='div'>
        <div className='fixed inset-0 z-[998] bg-[black]/60 overflow-y-auto'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-3xl overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {form.id ? 'Edit Entry' : 'Create Entry'}
                </h5>
                <button
                  onClick={onClose}
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>

              <div className='p-5 space-y-4 text-sm'>
                <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                  <div>
                    <label className='text-xs block mb-1'>Invoice Number</label>
                    <input
                      className='form-input w-full'
                      value={form.invoice_number ?? ''}
                      onChange={e =>
                        setForm(s => ({ ...s, invoice_number: e.target.value }))
                      }
                    />
                  </div>

                  <div>
                    <label className='text-xs block mb-1'>Invoice Date</label>
                    <input
                      className='form-input w-full'
                      type='date'
                      value={form.invoice_date ?? ''}
                      onChange={e =>
                        setForm(s => ({ ...s, invoice_date: e.target.value }))
                      }
                    />
                  </div>

                  <div className='md:col-span-2'>
                    <label className='text-xs block mb-1'>Supplier</label>
                    <input
                      className='form-input w-full'
                      value={form.supplier_name ?? ''}
                      onChange={e =>
                        setForm(s => ({ ...s, supplier_name: e.target.value }))
                      }
                      placeholder='Nama supplier'
                    />
                  </div>
                </div>

                <div className='grid grid-cols-1 sm:grid-cols-3 gap-3'>
                  <div>
                    <label className='text-xs block mb-1'>DPP</label>
                    <input
                      className='form-input w-full'
                      type='number'
                      min={0}
                      value={form.dpp ?? ''}
                      onChange={e => {
                        const dpp = e.target.value;
                        if (form.autoVat) {
                          const v = String(pct11(Number(dpp || 0)));
                          const g = String(Number(dpp || 0) + Number(v));
                          setForm(s => ({ ...s, dpp, vat: v, grand: g }));
                        } else setForm(s => ({ ...s, dpp }));
                      }}
                    />
                  </div>

                  <div>
                    <label className='text-xs block mb-1'>VAT</label>
                    <input
                      className='form-input w-full'
                      type='number'
                      min={0}
                      value={form.vat ?? ''}
                      onChange={e => {
                        const vat = e.target.value;
                        if (form.autoVat) {
                          setForm(s => ({ ...s, vat }));
                          const g = String(Number(form.dpp || 0) + Number(vat));
                          setForm(s => ({ ...s, vat, grand: g }));
                        } else {
                          const g = String(
                            Number(form.dpp || 0) + Number(vat || 0),
                          );
                          setForm(s => ({ ...s, vat, grand: g }));
                        }
                      }}
                    />

                    <label className='inline-flex items-center gap-2 text-[11px] mt-1'>
                      <input
                        type='checkbox'
                        className='form-checkbox'
                        checked={!!form.autoVat}
                        onChange={e => {
                          const auto = e.target.checked;
                          if (auto) {
                            const d = Number(form.dpp || 0);
                            const v = pct11(d);
                            setForm(s => ({
                              ...s,
                              autoVat: true,
                              vat: String(v),
                              grand: String(d + v),
                            }));
                          } else {
                            setForm(s => ({ ...s, autoVat: false }));
                          }
                        }}
                      />
                      Hitung otomatis 11%
                    </label>
                  </div>

                  <div>
                    <label className='text-xs block mb-1'>Grand</label>
                    <input
                      className='form-input w-full'
                      type='number'
                      min={0}
                      value={form.grand ?? ''}
                      onChange={e =>
                        setForm(s => ({ ...s, grand: e.target.value }))
                      }
                    />
                  </div>
                </div>

                <div>
                  <label className='text-xs block mb-1'>Notes</label>
                  <input
                    className='form-input w-full'
                    value={form.description ?? ''}
                    onChange={e =>
                      setForm(s => ({ ...s, description: e.target.value }))
                    }
                    placeholder='Keterangan (opsional)'
                  />
                </div>

                <div className='flex justify-end gap-2'>
                  <button
                    className='btn btn-outline-secondary'
                    onClick={onClose}
                  >
                    Cancel
                  </button>
                  <button className='btn btn-primary' onClick={onSave}>
                    {form.id ? 'Save' : 'Create'}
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

export default ModalEntry;
