'use client';
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
// LookupValueDropdownItem import removed - using lightweight statusLookup.data entries directly
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { OutputTaxInvoiceForm } from '@/hooks/taxation/vat/output_invoice/draft/types';
import { useCreateOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useCreateOutputInvoice';
import {
  type ARInvoiceDropdownItem,
  useDropdownARInvoices,
} from '@/hooks/taxation/vat/output_invoice/draft/useDropdownARInvoices';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalCreateOutputTaxInvoiceProps {
  modal: boolean;
  setModal: (value: boolean) => void;
  refetch: () => void;
}

const initialForm: OutputTaxInvoiceForm = {
  invoice_number: '',
  upload_status: 'DRAFT',
  notes: '',
  source_system: 'ERP-UI',
  source_entity_type: 'MANUAL_UI',
  source_entity_id: '',
};
const mandatory: (keyof OutputTaxInvoiceForm)[] = [
  'invoice_number',
  'upload_status',
];

const ModalCreateOutputTaxInvoice = ({
  modal,
  setModal,
  refetch,
}: IModalCreateOutputTaxInvoiceProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<OutputTaxInvoiceForm>(initialForm);
  const [missing, setMissing] = useState<string[]>([]);
  // Lookup values for upload status (VAT_UPLOAD_STATUS)
  const statusLookup = useGetDropdownLookupValue('VAT_UPLOAD_STATUS');
  const { mutateAsync: createItem } = useCreateOutputInvoice();
  // Preload AR invoice dropdown items
  const arDropdown = useDropdownARInvoices();

  useEffect(() => {
    if (modal) {
      setForm(initialForm);
      setMissing([]);
    }
  }, [modal]);

  const onChange = <K extends keyof OutputTaxInvoiceForm>(
    val: OutputTaxInvoiceForm[K],
    key: K,
  ) => setForm(p => ({ ...p, [key]: val }));

  const validate = () => {
    const m = mandatory.filter(f => !String(form[f] || '').trim());
    setMissing(m as string[]);
    return m.length === 0;
  };

  const handleCancel = () => {
    setModal(false);
    setForm(initialForm);
    setMissing([]);
  };

  const handleSubmit = async () => {
    if (!validate()) {
      Swal.fire('Empty', 'Invoice number & status wajib', 'error');
      return;
    }
    const payload: OutputTaxInvoiceForm = {
      ...form,
      source_entity_id: form.source_entity_id || form.invoice_number,
    };
    Swal.fire({
      title: 'Save?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then(async r => {
      if (r.isConfirmed) {
        try {
          await createItem(payload);
          setModal(false);
          setForm(initialForm);
          Swal.fire('Saved', 'Draft dibuat', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error', 'Create gagal', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modal} as={Fragment}>
      <Dialog as='div' open={modal} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('add')} {t('output_tax_invoice') || 'Output Tax Invoice'}
                </h5>
                <button
                  onClick={handleCancel}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-5'>
                {/* Top grid: Invoice number & Status */}
                <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
                  <div className='space-y-1'>
                    <DropdownApiSearch<ARInvoiceDropdownItem>
                      label='Invoice Number'
                      value={form.invoice_number}
                      dropdownMenuWidth={460}
                      useApiHook={() => ({
                        data: arDropdown.data
                          ? { data: arDropdown.data.items }
                          : undefined,
                        isLoading: arDropdown.isLoading,
                        error: arDropdown.error,
                      })}
                      getOptions={resp =>
                        resp && typeof resp === 'object' && 'data' in resp
                          ? (resp as { data: ARInvoiceDropdownItem[] }).data ||
                            []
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
                          setForm(p => ({
                            ...p,
                            invoice_number: it.invoice_number,
                            source_entity_type: it.source_type,
                            source_entity_id: it.id,
                          }));
                        } else if (typeof sel === 'string') {
                          setForm(p => ({
                            ...p,
                            invoice_number: sel,
                            source_entity_type: 'MANUAL_UI',
                            source_entity_id: sel,
                          }));
                        } else if (sel === null) {
                          setForm(p => ({
                            ...p,
                            invoice_number: '',
                            source_entity_type: 'MANUAL_UI',
                            source_entity_id: '',
                          }));
                        }
                      }}
                      placeholder='Cari / ketik invoice number'
                      className={
                        missing.includes('invoice_number')
                          ? 'border-rose-400'
                          : ''
                      }
                    />
                    {missing.includes('invoice_number') && (
                      <div className='text-[10px] text-rose-500 mt-0.5'>
                        Wajib
                      </div>
                    )}
                  </div>
                  <div className='space-y-1'>
                    <label className='block text-sm font-medium'>Status</label>
                    {/* Always use a dropdown. Prefer lookup data; fall back to a small default list */}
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
                          className={`form-select w-full ${
                            missing.includes('upload_status')
                              ? 'border-rose-400'
                              : ''
                          }`}
                          value={form.upload_status ?? ''}
                          onChange={e =>
                            onChange(
                              e.target.value || undefined,
                              'upload_status',
                            )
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
                    {missing.includes('upload_status') && (
                      <div className='text-[10px] text-rose-500 mt-0.5'>
                        Wajib
                      </div>
                    )}
                  </div>
                </div>
                <div className='space-y-1'>
                  <label className='text-xs font-medium'>Notes</label>
                  <textarea
                    className='form-textarea w-full'
                    rows={3}
                    value={form.notes || ''}
                    onChange={e => onChange(e.target.value, 'notes')}
                    placeholder='Catatan tambahan (opsional)'
                  />
                </div>
                <div className='flex items-center justify-end gap-2 pt-2'>
                  <button
                    className='btn btn-outline-secondary'
                    onClick={handleCancel}
                  >
                    Cancel
                  </button>
                  <button className='btn btn-primary' onClick={handleSubmit}>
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

export default ModalCreateOutputTaxInvoice;
