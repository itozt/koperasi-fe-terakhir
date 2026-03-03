import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type { LookupValueDropdownItem } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  TaxDocument,
  TaxDocumentForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/types';
import { useUpdateTaxDocument } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/useUpdateTaxDocument';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxDocumentProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
  currentData?: TaxDocument;
}

const initialForm: TaxDocumentForm = {
  taxpayer_id: '',
  branch_id: '',
  document_type_id: '',
  document_number: '',
  document_name: '',
  issue_date: '',
  expiry_date: '',
  issued_by: '',
  description: '',
  status_id: '',
};

const ModalUpdateTaxDocument = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxDocumentProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxDocumentForm>(initialForm);
  const [file, setFile] = useState<File | null>(null);

  const { mutateAsync: updateItem } = useUpdateTaxDocument();
  const { data: documentTypeLookup } =
    useGetDropdownLookupValue('document_type');
  const { data: statusLookup } = useGetDropdownLookupValue('document_status');

  useEffect(() => {
    if (!modalEdit) return;
    if (currentData && currentData.id) {
      setForm({
        taxpayer_id: currentData.taxpayer_id || '',
        branch_id: currentData.branch_id || '',
        document_type_id: currentData.document_type_id || '',
        document_number: currentData.document_number || '',
        document_name: currentData.document_name || '',
        issue_date: currentData.issue_date || '',
        expiry_date: currentData.expiry_date || '',
        issued_by: currentData.issued_by || '',
        description: currentData.description || '',
        status_id: currentData.status_id || '',
      });
      setFile(null);
    } else {
      setForm(initialForm);
      setModalEdit(false);
      Swal.fire('Error', 'No data to edit', 'error');
    }
  }, [modalEdit, currentData, setModalEdit]);

  const setField = <K extends keyof TaxDocumentForm>(
    key: K,
    value: TaxDocumentForm[K],
  ) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleClose = () => {
    setModalEdit(false);
    setForm(initialForm);
    setFile(null);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error', 'No data to update', 'error');
      return;
    }
    // Build changed fields
    const changed: Partial<TaxDocumentForm & { file?: File | null }> = {};
    const currentRecord: Record<string, unknown> =
      currentData as unknown as Record<string, unknown>;
    (Object.keys(form) as (keyof TaxDocumentForm)[]).forEach(k => {
      const oldVal = currentRecord[k as string];
      const newVal = form[k];
      if (String(oldVal ?? '') !== String(newVal ?? '')) {
        changed[k] = newVal as unknown as string; // values are primitives in form
      }
    });
    if (file) changed.file = file;
    if (Object.keys(changed).length === 0) {
      Swal.fire('No Changes', 'No fields have been changed.', 'info');
      return;
    }
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, save it!',
    }).then(async r => {
      if (r.isConfirmed) {
        try {
          await updateItem({ id: String(currentData.id), payload: changed });
          Swal.fire('Saved!', 'Document updated.', 'success').then(() =>
            refetch(),
          );
          setModalEdit(false);
        } catch {
          Swal.fire('Error', 'Update failed', 'error');
        }
      }
    });
  };

  function getIdOrCode(
    item: string | LookupValueDropdownItem | null | undefined,
  ) {
    if (item && typeof item === 'object') {
      if ('id' in item && item.id) return String(item.id);
      if ('code' in item && item.code) return String(item.code);
    }
    if (typeof item === 'string') return item;
    return '';
  }

  return (
    <Transition appear show={modalEdit} as={Fragment}>
      <Dialog as='div' open={modalEdit} onClose={handleClose}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[998] overflow-y-auto bg-[black]/60'
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-2xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {t('edit')} {t('tax_document') || 'Tax Document'}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5 space-y-6'>
                <div className='grid grid-cols-2 gap-4'>
                  <div className='col-span-2'>
                    <label className='font-medium'>
                      {t('document_name') || 'Document Name'}
                    </label>
                    <input
                      className='form-input'
                      value={form.document_name}
                      onChange={e => setField('document_name', e.target.value)}
                    />
                  </div>
                  <div>
                    <label>{t('document_type') || 'Document Type'}</label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      width='w-full'
                      label=''
                      value={String(form.document_type_id || '')}
                      onChange={item =>
                        setField(
                          'document_type_id',
                          getIdOrCode(item as LookupValueDropdownItem),
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: documentTypeLookup?.data || [],
                        isLoading: false,
                      })}
                      getOptions={d =>
                        Array.isArray(d) ? (d as LookupValueDropdownItem[]) : []
                      }
                      getLabel={i =>
                        i.code && i.description
                          ? `${i.code} - ${i.description}`
                          : i.code || i.description || ''
                      }
                      getValue={i => i.id}
                      searchFilter={(i, s) =>
                        (i.code || '')
                          .toLowerCase()
                          .includes(s.toLowerCase()) ||
                        (i.description || '')
                          .toLowerCase()
                          .includes(s.toLowerCase())
                      }
                    />
                  </div>
                  <div>
                    <label>{t('status') || 'Status'}</label>
                    <DropdownApiSearch<LookupValueDropdownItem>
                      width='w-full'
                      label=''
                      value={String(form.status_id || '')}
                      onChange={item =>
                        setField(
                          'status_id',
                          getIdOrCode(item as LookupValueDropdownItem),
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={() => ({
                        data: statusLookup?.data || [],
                        isLoading: false,
                      })}
                      getOptions={d =>
                        Array.isArray(d) ? (d as LookupValueDropdownItem[]) : []
                      }
                      getLabel={i =>
                        i.code && i.description
                          ? `${i.code} - ${i.description}`
                          : i.code || i.description || ''
                      }
                      getValue={i => i.id}
                      searchFilter={(i, s) =>
                        (i.code || '')
                          .toLowerCase()
                          .includes(s.toLowerCase()) ||
                        (i.description || '')
                          .toLowerCase()
                          .includes(s.toLowerCase())
                      }
                    />
                  </div>
                  <div>
                    <label>{t('taxpayer') || 'Taxpayer'}</label>
                    <DropdownApiSearch<TaxpayerDropdown>
                      width='w-full'
                      label=''
                      value={String(form.taxpayer_id || '')}
                      onChange={item =>
                        setField(
                          'taxpayer_id',
                          item && typeof item === 'object' && 'id' in item
                            ? String(item.id)
                            : String(item || ''),
                        )
                      }
                      placeholder={t('choose_option')}
                      useApiHook={useGetDropdownTaxpayer}
                      getOptions={d => (Array.isArray(d) ? d : [])}
                      getLabel={i =>
                        i.tax_number && i.company_name
                          ? `${i.tax_number} - ${i.company_name}`
                          : i.tax_number || i.company_name || ''
                      }
                      getValue={i => i.id}
                      searchFilter={(i, s) =>
                        (i.tax_number || '')
                          .toLowerCase()
                          .includes(s.toLowerCase()) ||
                        (i.company_name || '')
                          .toLowerCase()
                          .includes(s.toLowerCase())
                      }
                    />
                  </div>
                  <div>
                    <label>{t('document_number') || 'Document Number'}</label>
                    <input
                      className='form-input'
                      value={form.document_number || ''}
                      onChange={e =>
                        setField('document_number', e.target.value)
                      }
                    />
                  </div>
                  <div>
                    <label>{t('issued_by') || 'Issued By'}</label>
                    <input
                      className='form-input'
                      value={form.issued_by || ''}
                      onChange={e => setField('issued_by', e.target.value)}
                    />
                  </div>
                  <div>
                    <label>{t('issue_date') || 'Issue Date'}</label>
                    <input
                      type='date'
                      className='form-input'
                      value={form.issue_date || ''}
                      onChange={e => setField('issue_date', e.target.value)}
                    />
                  </div>
                  <div>
                    <label>{t('expiry_date') || 'Expiry Date'}</label>
                    <input
                      type='date'
                      className='form-input'
                      value={form.expiry_date || ''}
                      onChange={e => setField('expiry_date', e.target.value)}
                    />
                  </div>
                  <div className='col-span-2'>
                    <label>{t('description') || 'Description'}</label>
                    <textarea
                      className='form-textarea'
                      value={form.description || ''}
                      onChange={e => setField('description', e.target.value)}
                    />
                  </div>
                  <div className='col-span-2'>
                    <label>
                      {t('document_file') || 'Replace File'} (optional)
                    </label>
                    <input
                      type='file'
                      className='form-input'
                      onChange={e =>
                        setFile(e.target.files ? e.target.files[0] : null)
                      }
                    />
                    {currentData?.file_url && (
                      <a
                        href={currentData.file_url}
                        target='_blank'
                        rel='noreferrer'
                        className='text-primary text-xs mt-1 inline-block'
                      >
                        Existing file
                      </a>
                    )}
                  </div>
                </div>
                <div className='flex items-center justify-end gap-3 pt-4'>
                  <button
                    type='button'
                    className='btn btn-outline-danger'
                    onClick={handleClose}
                  >
                    Discard
                  </button>
                  <button
                    type='button'
                    className='btn btn-primary'
                    onClick={handleSubmit}
                  >
                    Save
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

export default ModalUpdateTaxDocument;
