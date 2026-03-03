'use client';
import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
// LookupValueDropdownItem import removed - using statusLookup.data entries directly
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type {
  OutputTaxInvoiceEditForm,
  OutputTaxInvoiceEntity,
  OutputTaxInvoiceForm,
} from '@/hooks/taxation/vat/output_invoice/draft/types';
import {
  type ARInvoiceDropdownItem,
  useDropdownARInvoices,
} from '@/hooks/taxation/vat/output_invoice/draft/useDropdownARInvoices';
import { useUpdateOutputInvoice } from '@/hooks/taxation/vat/output_invoice/draft/useUpdateOutputInvoice';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateOutputTaxInvoiceProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: OutputTaxInvoiceForm) => void;
  refetch: () => void;
  currentData?: OutputTaxInvoiceEntity;
}

const initialForm: OutputTaxInvoiceForm = {
  invoice_number: '',
  upload_status: 'DRAFT',
  notes: '',
  source_system: 'ERP-UI',
  source_entity_type: 'MANUAL_UI',
  source_entity_id: '',
};

const normalize = (src?: OutputTaxInvoiceEntity): OutputTaxInvoiceForm => {
  if (!src) return { ...initialForm };
  const code = src.upload_status_info?.code || src.upload_status || 'DRAFT';
  return {
    invoice_number: src.invoice_number,
    upload_status: code,
    notes: src.notes || '',
    source_system: src.source_system,
    source_entity_type: src.source_entity_type,
    source_entity_id: src.source_entity_id || src.id,
  };
};

const ModalUpdateOutputTaxInvoice: React.FC<
  IModalUpdateOutputTaxInvoiceProps
> = ({ modalEdit, setModalEdit, refetch, currentData }) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<OutputTaxInvoiceForm>(initialForm);
  const statusLookup = useGetDropdownLookupValue('VAT_UPLOAD_STATUS');
  const { mutateAsync: updateItem } = useUpdateOutputInvoice();
  const arDropdown = useDropdownARInvoices();

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.id) {
        setForm(normalize(currentData));
      } else {
        setModalEdit(false, undefined);
        Swal.fire('Error', 'No data to edit', 'error');
      }
    }
  }, [modalEdit, currentData, setModalEdit]);

  const onChange = <K extends keyof OutputTaxInvoiceForm>(
    val: OutputTaxInvoiceForm[K],
    key: K,
  ) => setForm(p => ({ ...p, [key]: val }));

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const diff = (): OutputTaxInvoiceEditForm | null => {
    if (!currentData) return null;
    const base = normalize(currentData);
    const changed: Partial<OutputTaxInvoiceForm> = {};
    (Object.keys(form) as (keyof OutputTaxInvoiceForm)[]).forEach(k => {
      const prevVal = base[k];
      const nextRaw = form[k];
      const nextVal = (
        nextRaw === null ? undefined : nextRaw
      ) as OutputTaxInvoiceForm[typeof k];
      if (String(prevVal ?? '') !== String(nextVal ?? '')) {
        // Cast to allow assignment where some fields are strictly string and others (notes) can be undefined
        (changed as Record<keyof OutputTaxInvoiceForm, unknown>)[k] = nextVal;
      }
    });
    if (Object.keys(changed).length === 0) return null;
    return { id: currentData.id, ...changed } as OutputTaxInvoiceEditForm;
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error', 'No data', 'error');
      return;
    }
    const payload = diff();
    if (!payload) {
      Swal.fire('No Changes', 'Tidak ada perubahan', 'info');
      return;
    }
    Swal.fire({
      title: 'Save changes?',
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes',
    }).then(async r => {
      if (r.isConfirmed) {
        try {
          await updateItem(payload);
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire('Saved', 'Updated', 'success').then(() => refetch());
        } catch {
          Swal.fire('Error', 'Update gagal', 'error');
        }
      }
    });
  };

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={handleCancel}>
        <div className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'>
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel my-8 w-full max-w-md overflow-hidden rounded-lg border-0 p-0 text-black dark:text-white-dark'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('edit')} {t('output_tax_invoice') || 'Output Tax Invoice'}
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
                    />
                  </div>
                  <div className='space-y-1'>
                    <label className='block text-sm font-medium'>Status</label>
                    {/* Always render dropdown; fallback to defaults if lookup not available */}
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
                  </div>
                </div>
                <div className='space-y-1'>
                  <label className='text-xs font-medium'>Notes</label>
                  <textarea
                    className='form-textarea w-full'
                    rows={3}
                    value={form.notes || ''}
                    onChange={e => onChange(e.target.value, 'notes')}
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

export default ModalUpdateOutputTaxInvoice;
