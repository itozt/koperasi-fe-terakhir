import { Dialog, Transition } from '@headlessui/react';
import { X as IconX } from 'lucide-react';
import React, { Fragment, useEffect, useMemo, useState } from 'react';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import type {
  LookupValueDropdownItem,
  LookupValueDropdownResponse,
} from '@/hooks/taxation/master_data/tax_references/lookup_value/types';
import { useGetDropdownLookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/useGetDropdownLookupValue';
import type {
  TaxOfficeDropdownItem,
  TaxOfficeDropdownResponse,
} from '@/hooks/taxation/master_data/tax_references/tax_office/types';
import { useGetDropdownTaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/useGetDropdownTaxOffice';
import type { TaxpayerDropdown } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';
import { useGetDropdownTaxpayer } from '@/hooks/taxation/master_data/taxpayer_profile/company/useGetDropdownTaxPayer';
import type {
  TaxpayerBranch,
  TaxpayerBranchDropdownItem,
  TaxpayerBranchDropdownResponse,
  TaxpayerBranchForm,
} from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';
import { useGetDropdownTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useGetDropdownTaxPayerBranch';
import { useUpdateTaxpayerBranch } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/useUpdateTaxPayerBranch';

import DropdownApiSearch from '@/components/apps/taxation/dropdown-api-search';

interface IModalUpdateTaxpayerBranchProps {
  modalEdit: boolean;
  setModalEdit: (value: boolean, data?: TaxpayerBranchForm) => void;
  refetch: () => void;
  currentData?: TaxpayerBranch;
}

const initialForm: TaxpayerBranchForm = {
  taxpayer_id: '',
  parent_branch_id: '',
  branch_code: '',
  branch_tax_id: '',
  npwp_branch_number: '',
  npwp_valid_date: '',
  branch_name: '',
  address: '',
  city: '',
  state_province: '',
  postal_code: '',
  tax_office_code: '',
  branch_status_id: '',
  phone: '',
  email: '',
  is_pkp: false,
  vat_number: '',
  can_issue_tax_invoices: false,
  reports_through_hq: false,
  certificate_serial_number: '',
  certificate_valid_from: '',
  certificate_valid_to: '',
  efin_code: '',
};

function setChangedField<K extends keyof TaxpayerBranchForm>(
  obj: Partial<TaxpayerBranchForm>,
  key: K,
  value: TaxpayerBranchForm[K],
) {
  obj[key] = value;
}

function normalizeForm(source: TaxpayerBranch | undefined): TaxpayerBranchForm {
  if (!source) return { ...initialForm };
  const {
    taxpayer_id,
    parent_branch_id,
    branch_code,
    branch_tax_id,
    npwp_branch_number,
    npwp_valid_date,
    branch_name,
    address,
    city,
    state_province,
    postal_code,
    tax_office_code,
    branch_status_id,
    phone,
    email,
    is_pkp,
    vat_number,
    can_issue_tax_invoices,
    reports_through_hq,
    certificate_serial_number,
    certificate_valid_from,
    certificate_valid_to,
    efin_code,
  } = source;
  return {
    taxpayer_id: taxpayer_id || '',
    parent_branch_id: parent_branch_id || '',
    branch_code: branch_code || '',
    branch_tax_id: branch_tax_id || '',
    npwp_branch_number: npwp_branch_number || '',
    npwp_valid_date: npwp_valid_date || '',
    branch_name: branch_name || '',
    address: address || '',
    city: city || '',
    state_province: state_province || '',
    postal_code: postal_code || '',
    tax_office_code: tax_office_code || '',
    branch_status_id: branch_status_id || '',
    phone: phone || '',
    email: email || '',
    is_pkp: !!is_pkp,
    vat_number: vat_number || '',
    can_issue_tax_invoices: !!can_issue_tax_invoices,
    reports_through_hq: !!reports_through_hq,
    certificate_serial_number: certificate_serial_number || '',
    certificate_valid_from: certificate_valid_from || '',
    certificate_valid_to: certificate_valid_to || '',
    efin_code: efin_code || '',
  };
}

function isDifferent(oldVal: unknown, newVal: unknown): boolean {
  if (typeof oldVal === 'boolean' || typeof newVal === 'boolean') {
    return oldVal !== newVal;
  }
  if (
    (oldVal === null || oldVal === undefined || oldVal === '') &&
    (newVal === null || newVal === undefined || newVal === '')
  ) {
    return false;
  }
  return String(oldVal ?? '') !== String(newVal ?? '');
}

const ModalUpdateTaxpayerBranch = ({
  modalEdit,
  setModalEdit,
  refetch,
  currentData,
}: IModalUpdateTaxpayerBranchProps) => {
  const { t } = getTranslation();
  const [form, setForm] = useState<TaxpayerBranchForm>(initialForm);

  const { mutateAsync: updateBranch } = useUpdateTaxpayerBranch();

  // Prefetch parent branch options based on selected taxpayer
  const branchDropdownQuery = useGetDropdownTaxpayerBranch(
    form.taxpayer_id ? { taxpayerId: form.taxpayer_id } : undefined,
  );
  const parentBranchOptions = useMemo<TaxpayerBranchDropdownItem[]>(() => {
    const res = branchDropdownQuery.data as
      | TaxpayerBranchDropdownResponse
      | undefined;
    return res?.data ?? [];
  }, [branchDropdownQuery.data]);

  // Taxpayer dropdown
  const taxpayerQuery = useGetDropdownTaxpayer();
  const taxpayerOptions = useMemo<TaxpayerDropdown[]>(() => {
    const res = taxpayerQuery.data as TaxpayerDropdown[] | undefined;
    return res ?? [];
  }, [taxpayerQuery.data]);

  // Tax office dropdown
  const taxOfficeQuery = useGetDropdownTaxOffice();
  const taxOfficeOptions = useMemo<TaxOfficeDropdownItem[]>(() => {
    const res = taxOfficeQuery.data as TaxOfficeDropdownResponse | undefined;
    return res?.data ?? [];
  }, [taxOfficeQuery.data]);

  // Branch status dropdown (lookup: TAXBRANCH)
  const branchStatusQuery = useGetDropdownLookupValue('TAXBRANCH');
  const branchStatusOptions = useMemo<LookupValueDropdownItem[]>(() => {
    const res = branchStatusQuery.data as
      | LookupValueDropdownResponse
      | undefined;
    return res?.data ?? [];
  }, [branchStatusQuery.data]);

  useEffect(() => {
    if (modalEdit) {
      if (currentData && currentData.id) {
        setForm(normalizeForm(currentData));
      } else {
        setForm(initialForm);
        setModalEdit(false, undefined);
        Swal.fire('Error!', 'No data to edit!', 'error');
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [modalEdit, currentData]);

  const handleOnChange = <K extends keyof TaxpayerBranchForm>(
    value: TaxpayerBranchForm[K],
    key: K,
  ) => {
    setForm((prevForm: TaxpayerBranchForm) => {
      // If taxpayer changes, reset dependent parent_branch_id
      if (key === 'taxpayer_id') {
        return {
          ...prevForm,
          taxpayer_id: String(value || ''),
          parent_branch_id: '',
        };
      }
      return {
        ...prevForm,
        [key]: value,
      };
    });
  };

  const handleCancel = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

  const handleSubmit = async () => {
    if (!currentData || !currentData.id) {
      Swal.fire('Error!', 'No data to update!', 'error');
      setModalEdit(false, undefined);
      setForm(initialForm);
      return;
    }

    const changedFields: Partial<TaxpayerBranchForm> = {};
    (Object.keys(form) as (keyof TaxpayerBranchForm)[]).forEach(key => {
      if (isDifferent(currentData[key], form[key])) {
        setChangedField(changedFields, key, form[key]);
      }
    });

    if (Object.keys(changedFields).length === 0) {
      Swal.fire('No Changes', 'No fields have been changed.', 'info');
      return;
    }

    Swal.fire({
      title: 'Are you sure?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Save it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          await updateBranch({
            id: String(currentData.id),
            payload: changedFields,
          });
          setModalEdit(false, undefined);
          setForm(initialForm);
          Swal.fire('Saved!', 'Updated.', 'success').then(() => {
            refetch();
          });
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const handleClose = () => {
    setModalEdit(false, undefined);
    setForm(initialForm);
  };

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
                  {t('edit')} {t('branch')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <IconX />
                </button>
              </div>
              <div className='p-5'>
                {/* General section */}
                <div className='space-y-6'>
                  <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
                    <div>
                      <DropdownApiSearch<TaxpayerDropdown>
                        label={t('taxpayer')}
                        value={form.taxpayer_id}
                        onChange={val =>
                          handleOnChange(
                            (typeof val === 'string'
                              ? val
                              : (val as TaxpayerDropdown)?.id) ?? '',
                            'taxpayer_id',
                          )
                        }
                        placeholder={t('search') + '...'}
                        width='w-full'
                        useApiHook={() => ({
                          data: taxpayerOptions,
                          isLoading: taxpayerQuery.isLoading,
                          error: taxpayerQuery.error,
                        })}
                        getOptions={resp =>
                          Array.isArray(resp)
                            ? (resp as TaxpayerDropdown[])
                            : []
                        }
                        getLabel={(item: TaxpayerDropdown) =>
                          `${item.tax_number} - ${item.company_name}`
                        }
                        getValue={(item: TaxpayerDropdown) => item.id}
                        allowCustomInput={true}
                      />
                    </div>
                    <div>
                      <DropdownApiSearch<TaxpayerBranchDropdownItem>
                        label={t('parent_branch_id') || 'Parent Branch'}
                        value={form.parent_branch_id ?? ''}
                        onChange={val =>
                          handleOnChange(
                            typeof val === 'string'
                              ? val
                              : ((val as TaxpayerBranchDropdownItem)?.id ?? ''),
                            'parent_branch_id',
                          )
                        }
                        placeholder={t('choose_option')}
                        width='w-full'
                        useApiHook={() => ({
                          data: parentBranchOptions,
                          isLoading: branchDropdownQuery.isLoading,
                          error: branchDropdownQuery.error,
                        })}
                        getOptions={resp =>
                          Array.isArray(resp)
                            ? (resp as TaxpayerBranchDropdownItem[])
                            : []
                        }
                        getLabel={(item: TaxpayerBranchDropdownItem) =>
                          `${item.branch_code} - ${item.branch_name}`
                        }
                        getValue={(item: TaxpayerBranchDropdownItem) => item.id}
                        allowCustomInput={true}
                      />
                    </div>
                  </div>

                  {/* Basic Info */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='branch_code' className='mb-1 block'>
                        {t('branch_code')}
                      </label>
                      <input
                        id='branch_code'
                        name='branch_code'
                        type='text'
                        className='form-input'
                        placeholder={t('branch_code')}
                        value={form.branch_code}
                        onChange={e =>
                          handleOnChange(e.target.value, 'branch_code')
                        }
                        disabled
                      />
                    </div>
                    <div>
                      <label htmlFor='branch_name' className='mb-1 block'>
                        {t('branch_name')}
                      </label>
                      <input
                        id='branch_name'
                        name='branch_name'
                        type='text'
                        className='form-input'
                        placeholder={t('branch_name')}
                        value={form.branch_name}
                        onChange={e =>
                          handleOnChange(e.target.value, 'branch_name')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='branch_tax_id' className='mb-1 block'>
                        {t('branch_tax_id')}
                      </label>
                      <input
                        id='branch_tax_id'
                        name='branch_tax_id'
                        type='text'
                        className='form-input'
                        placeholder={t('branch_tax_id')}
                        value={form.branch_tax_id}
                        onChange={e =>
                          handleOnChange(e.target.value, 'branch_tax_id')
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor='npwp_branch_number'
                        className='mb-1 block'
                      >
                        {t('npwp_branch_number')}
                      </label>
                      <input
                        id='npwp_branch_number'
                        name='npwp_branch_number'
                        type='text'
                        className='form-input'
                        placeholder={t('npwp_branch_number')}
                        value={form.npwp_branch_number}
                        onChange={e =>
                          handleOnChange(e.target.value, 'npwp_branch_number')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='npwp_valid_date' className='mb-1 block'>
                        {t('npwp_valid_date')}
                      </label>
                      <input
                        id='npwp_valid_date'
                        name='npwp_valid_date'
                        type='date'
                        className='form-input'
                        placeholder={t('npwp_valid_date')}
                        value={form.npwp_valid_date}
                        onChange={e =>
                          handleOnChange(e.target.value, 'npwp_valid_date')
                        }
                      />
                    </div>
                  </div>

                  {/* Contact */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='phone' className='mb-1 block'>
                        {t('phone')}
                      </label>
                      <input
                        id='phone'
                        name='phone'
                        type='text'
                        className='form-input'
                        placeholder={t('phone')}
                        value={form.phone}
                        onChange={e => handleOnChange(e.target.value, 'phone')}
                      />
                    </div>
                    <div>
                      <label htmlFor='email' className='mb-1 block'>
                        {t('email')}
                      </label>
                      <input
                        id='email'
                        name='email'
                        type='email'
                        className='form-input'
                        placeholder={t('email')}
                        value={form.email}
                        onChange={e => handleOnChange(e.target.value, 'email')}
                      />
                    </div>
                  </div>

                  {/* VAT & Certificate */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='vat_number' className='mb-1 block'>
                        {t('vat_number')}
                      </label>
                      <input
                        id='vat_number'
                        name='vat_number'
                        type='text'
                        className='form-input'
                        placeholder={t('vat_number')}
                        value={form.vat_number}
                        onChange={e =>
                          handleOnChange(e.target.value, 'vat_number')
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor='certificate_serial_number'
                        className='mb-1 block'
                      >
                        {t('certificate_serial_number')}
                      </label>
                      <input
                        id='certificate_serial_number'
                        name='certificate_serial_number'
                        type='text'
                        className='form-input'
                        placeholder={t('certificate_serial_number')}
                        value={form.certificate_serial_number}
                        onChange={e =>
                          handleOnChange(
                            e.target.value,
                            'certificate_serial_number',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor='certificate_valid_from'
                        className='mb-1 block'
                      >
                        {t('certificate_valid_from')}
                      </label>
                      <input
                        id='certificate_valid_from'
                        name='certificate_valid_from'
                        type='date'
                        className='form-input'
                        placeholder={t('certificate_valid_from')}
                        value={form.certificate_valid_from}
                        onChange={e =>
                          handleOnChange(
                            e.target.value,
                            'certificate_valid_from',
                          )
                        }
                      />
                    </div>
                    <div>
                      <label
                        htmlFor='certificate_valid_to'
                        className='mb-1 block'
                      >
                        {t('certificate_valid_to')}
                      </label>
                      <input
                        id='certificate_valid_to'
                        name='certificate_valid_to'
                        type='date'
                        className='form-input'
                        placeholder={t('certificate_valid_to')}
                        value={form.certificate_valid_to}
                        onChange={e =>
                          handleOnChange(e.target.value, 'certificate_valid_to')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='efin_code' className='mb-1 block'>
                        {t('efin_code')}
                      </label>
                      <input
                        id='efin_code'
                        name='efin_code'
                        type='text'
                        className='form-input'
                        placeholder={t('efin_code')}
                        value={form.efin_code}
                        onChange={e =>
                          handleOnChange(e.target.value, 'efin_code')
                        }
                      />
                    </div>
                  </div>

                  {/* Address */}
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div className='sm:col-span-2'>
                      <label htmlFor='address' className='mb-1 block'>
                        {t('address')} <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='address'
                        name='address'
                        type='text'
                        className='form-input'
                        placeholder={t('address')}
                        value={form.address}
                        onChange={e =>
                          handleOnChange(e.target.value, 'address')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='city' className='mb-1 block'>
                        {t('city')} <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='city'
                        name='city'
                        type='text'
                        className='form-input'
                        placeholder={t('city')}
                        value={form.city}
                        onChange={e => handleOnChange(e.target.value, 'city')}
                      />
                    </div>
                    <div className='sm:col-span-2'>
                      <label htmlFor='state_province' className='mb-1 block'>
                        {t('state_province')}{' '}
                        <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='state_province'
                        name='state_province'
                        type='text'
                        className='form-input'
                        placeholder={t('state_province')}
                        value={form.state_province}
                        onChange={e =>
                          handleOnChange(e.target.value, 'state_province')
                        }
                      />
                    </div>
                    <div>
                      <label htmlFor='postal_code' className='mb-1 block'>
                        {t('postal_code')}{' '}
                        <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='postal_code'
                        name='postal_code'
                        type='text'
                        className='form-input'
                        placeholder={t('postal_code')}
                        value={form.postal_code}
                        onChange={e =>
                          handleOnChange(e.target.value, 'postal_code')
                        }
                      />
                    </div>
                  </div>

                  {/* Tax & Status */}
                  <div className='grid grid-cols-1 md:grid-cols-2 gap-4'>
                    <div>
                      <DropdownApiSearch<TaxOfficeDropdownItem>
                        label={t('tax_office')}
                        value={form.tax_office_code}
                        onChange={val =>
                          handleOnChange(
                            (typeof val === 'string'
                              ? val
                              : (val as TaxOfficeDropdownItem)?.code) ?? '',
                            'tax_office_code',
                          )
                        }
                        placeholder={t('tax_office')}
                        width='w-full'
                        useApiHook={() => ({
                          data: taxOfficeOptions,
                          isLoading: taxOfficeQuery.isLoading,
                          error: taxOfficeQuery.error,
                        })}
                        getOptions={resp =>
                          Array.isArray(resp)
                            ? (resp as TaxOfficeDropdownItem[])
                            : []
                        }
                        getLabel={(item: TaxOfficeDropdownItem) =>
                          `${item.code} - ${item.name}`
                        }
                        getValue={(item: TaxOfficeDropdownItem) => item.code}
                        allowCustomInput={true}
                      />
                    </div>
                    <div>
                      <DropdownApiSearch<LookupValueDropdownItem>
                        label={t('status')}
                        value={form.branch_status_id ?? ''}
                        onChange={val =>
                          handleOnChange(
                            (typeof val === 'string'
                              ? val
                              : (val as LookupValueDropdownItem)?.id) ?? '',
                            'branch_status_id',
                          )
                        }
                        placeholder={t('status')}
                        width='w-full'
                        useApiHook={() => ({
                          data: branchStatusOptions,
                          isLoading: branchStatusQuery.isLoading,
                          error: branchStatusQuery.error,
                        })}
                        getOptions={resp =>
                          Array.isArray(resp)
                            ? (resp as LookupValueDropdownItem[])
                            : []
                        }
                        getLabel={(item: LookupValueDropdownItem) =>
                          `${item.code} - ${item.description}`
                        }
                        getValue={(item: LookupValueDropdownItem) => item.id}
                        allowCustomInput={true}
                      />
                    </div>
                    <div />
                  </div>

                  {/* Flags */}
                  <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='is_pkp' className='mb-1 block'>
                        {t('is_pkp')}
                      </label>
                      <select
                        id='is_pkp'
                        className='form-input'
                        value={form.is_pkp ? 'true' : 'false'}
                        onChange={e =>
                          handleOnChange(e.target.value === 'true', 'is_pkp')
                        }
                      >
                        <option value='false'>{t('no')}</option>
                        <option value='true'>{t('yes')}</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor='can_issue_tax_invoices'
                        className='mb-1 block'
                      >
                        {t('can_issue_tax_invoices')}
                      </label>
                      <select
                        id='can_issue_tax_invoices'
                        className='form-input'
                        value={form.can_issue_tax_invoices ? 'true' : 'false'}
                        onChange={e =>
                          handleOnChange(
                            e.target.value === 'true',
                            'can_issue_tax_invoices',
                          )
                        }
                      >
                        <option value='false'>{t('no')}</option>
                        <option value='true'>{t('yes')}</option>
                      </select>
                    </div>
                    <div>
                      <label
                        htmlFor='reports_through_hq'
                        className='mb-1 block'
                      >
                        {t('reports_through_hq')}
                      </label>
                      <select
                        id='reports_through_hq'
                        className='form-input'
                        value={form.reports_through_hq ? 'true' : 'false'}
                        onChange={e =>
                          handleOnChange(
                            e.target.value === 'true',
                            'reports_through_hq',
                          )
                        }
                      >
                        <option value='false'>{t('no')}</option>
                        <option value='true'>{t('yes')}</option>
                      </select>
                    </div>
                  </div>
                </div>
                <div className='mt-8 flex items-center justify-end'>
                  <button
                    onClick={handleCancel}
                    type='button'
                    className='btn btn-outline-danger'
                  >
                    Discard
                  </button>
                  <button
                    onClick={handleSubmit}
                    type='button'
                    className='btn btn-primary ltr:ml-4 rtl:mr-4'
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

export default ModalUpdateTaxpayerBranch;
