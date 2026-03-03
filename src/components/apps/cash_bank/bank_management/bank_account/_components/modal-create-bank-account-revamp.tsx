import { Dialog, Transition } from '@headlessui/react';
import { X } from 'lucide-react';
import React, { Fragment, useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import Swal from 'sweetalert2';

import { getTranslation } from '@/lib/lang/i18n';
import { cn } from '@/lib/utils';
import { useCreateBankAccount } from '@/hooks/cash_bank/bank_account/useCreateBankAccount';
import { useGetAllBankAccountType } from '@/hooks/cash_bank/bank_account/useGetAllBankAccountType';
import { useGetBankAccountByPkid } from '@/hooks/cash_bank/bank_account/useGetBankAccountByPkid';
import { useUpdateBankAccount } from '@/hooks/cash_bank/bank_account/useUpdateBankAccount';
import { useGetAllListBank } from '@/hooks/cash_bank/list_bank/useGetAllListBank';

import { BankCombobox } from '@/components/apps/cash_bank/list_bank/BankCombobox';
import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import PriceInput from '@/components/commons/price-input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { IRootState } from '@/store';

import { Bank } from '@/helpers/utils/cash_bank/bank';
import {
  bankAccountInitialState,
  statusBankAccount,
} from '@/helpers/utils/cash_bank/bank_account';

interface IModalRegisterBankAccountProps {
  modal: boolean;
  modalEdit: boolean;
  setModal: (value: boolean) => void;
  setModalEdit: (value: boolean) => void;
  refetch: () => void;
}
const ModalCreateBankAccount = ({
  modal,
  modalEdit,
  setModal,
  setModalEdit,
  refetch,
}: IModalRegisterBankAccountProps) => {
  const { t } = getTranslation();

  const { data: listBank } = useGetAllListBank();
  const { data: listBankAccountTypes } = useGetAllBankAccountType();
  const { mutateAsync: createBankAccount } = useCreateBankAccount();
  const { mutateAsync: updateBankAccount } = useUpdateBankAccount();

  const pkid = useSelector((state: IRootState) => state.themeConfig.pkid);

  const [form, setForm] = useState(bankAccountInitialState);
  const [emptyField, setEmptyField] = useState([] as string[]);
  const [enabled, setEnabled] = useState(false);
  const [selectedBankInfo, setSelectedBankInfo] = useState<Partial<Bank>>({});
  const [descriptionLength, setDescriptionLength] = useState<number>(0);

  const {
    data: bankAccountDetail,
    isLoading,
    refetch: refetchDetail,
  } = useGetBankAccountByPkid(pkid, enabled);

  useEffect(() => {
    if (pkid && modalEdit && !isLoading) {
      setEnabled(true);
      refetchDetail();
    }
  }, [pkid, modalEdit, isLoading, refetchDetail]);

  useEffect(() => {
    if (bankAccountDetail && modalEdit) {
      setForm(bankAccountDetail);
    }
  }, [bankAccountDetail, modalEdit]);

  useEffect(() => {
    if (form.bank_name) {
      setSelectedBankInfo(
        listBank?.find((bank: Bank) => bank.bank_name === form.bank_name) ?? {},
      );
    }
  }, [form.bank_name, listBank]);

  const mandatoryValidation = () => {
    const temp = { ...form };
    const requiredField = [] as string[];
    const excludeItemField = [
      'created_by',
      'created_date',
      'created_host',
      'updated_by',
      'updated_date',
      'updated_host',
      'is_deleted',
      'deleted_by',
      'deleted_date',
      'deleted_host',
      'received_date',
      'description',
      'tenant_id',
      'gl_journal_number',
      'gl_journal_status',
    ] as string[];

    const requiredData = Object.keys(temp).filter(
      data => !excludeItemField.includes(data),
    );
    requiredData.forEach(field => {
      if (
        temp[field as keyof typeof temp] === null ||
        temp[field as keyof typeof temp] === '' ||
        temp[field as keyof typeof temp] === undefined
      ) {
        requiredField.push(field);
      }
    });

    if (requiredField.length > 0) {
      setEmptyField(requiredField);
      return false;
    }
    return true;
  };
  const sanitizeInput = (input: string) => {
    const pattern = /[*'";{}()<>[\]]/g;
    return input.replace(pattern, '');
  };
  const handleOnChange = (
    value: string | number | boolean | null,
    name: string,
  ) => {
    if (name === 'balance' && typeof value === 'string') {
      const parsedValue = parseInt(value.replace(/\D/g, ''), 10) || 0;
      setForm(prev => ({
        ...prev,
        [name]: parsedValue,
      }));
    } else if (
      name === 'account_name' ||
      name === 'branch_name' ||
      name === 'account_number' ||
      name === 'description'
    ) {
      const sanitizedValue = sanitizeInput(value as string);
      setForm({ ...form, [name]: sanitizedValue });
      if (name === 'description') {
        setDescriptionLength(sanitizedValue.length);
      }
    } else {
      setForm({ ...form, [name]: value });
    }
  };

  const handleCancel = () => {
    if (JSON.stringify(form) === JSON.stringify(bankAccountInitialState)) {
      if (modalEdit) {
        setModalEdit(false);
      }
      if (modal) {
        setModal(false);
      }
      setForm(bankAccountInitialState);
      setEmptyField([]);
    } else {
      Swal.fire({
        title: 'Are you sure?',
        text: 'Your data will not be saved!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Discard it!',
        cancelButtonText: 'No, cancel!',
      }).then(async result => {
        if (result.isConfirmed) {
          try {
            if (modalEdit) {
              setModalEdit(false);
            }
            if (modal) {
              setModal(false);
            }
            setForm(bankAccountInitialState);
            setEmptyField([]);
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };

  const handleSubmit = async () => {
    const isMandatoryEmpty = mandatoryValidation();

    if (!isMandatoryEmpty) {
      Swal.fire({
        title: 'Some Field is Empty',
        text: 'Please fill all mandatory field',
        icon: 'error',
        confirmButtonText: 'Close',
      });
    } else {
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
            if (modalEdit) {
              await updateBankAccount({
                pkid: pkid,
                data: form,
              });
              setModalEdit(false);
            }
            if (modal) {
              await createBankAccount(form);
              setModal(false);
            }
            setForm(bankAccountInitialState);
            setEmptyField([]);
            Swal.fire(
              'Saved!',
              'Your category has been saved.',
              'success',
            ).then(() => {
              refetch();
            });
          } catch {
            Swal.fire('Error!', 'Something went wrong', 'error');
          }
        }
      });
    }
  };
  const handleClose = useCallback(() => {
    if (modalEdit) {
      setModalEdit(false);
      setForm(bankAccountInitialState);
    }
    if (modal) {
      setModal(false);
    }
  }, [modal, modalEdit, setModal, setModalEdit]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        handleClose();
      }
    };

    if (modal || modalEdit) {
      document.addEventListener('keydown', handleKeyDown);
    }

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [modal, modalEdit, handleClose]);

  return (
    <Transition appear show={modal || modalEdit} as={Fragment}>
      <Dialog as='div' open={modal || modalEdit} onClose={() => {}}>
        <Transition.Child
          as={Fragment}
          enter='ease-out duration-300'
          enterFrom='opacity-0'
          enterTo='opacity-100'
          leave='ease-in duration-200'
          leaveFrom='opacity-100'
          leaveTo='opacity-0'
        >
          <div className='fixed inset-0 z-[998] bg-black/50 backdrop-blur-sm' />
        </Transition.Child>
        <div
          id='slideIn_down_modal'
          className='fixed inset-0 z-[999] overflow-y-auto'
          onClick={e => {
            if (e.target === e.currentTarget) {
              handleClose();
            }
          }}
        >
          <div className='flex min-h-screen items-start justify-center px-4'>
            <Dialog.Panel className='panel animate__animated animate__slideInDown dark:text-white-dark my-8 w-full max-w-6xl overflow-hidden rounded-lg border-0 p-0 text-black'>
              <div className='flex items-center justify-between bg-[#fbfbfb] px-5 py-3 dark:bg-[#121c2c]'>
                <h5 className='text-lg font-bold'>
                  {modal ? t('add') : t('edit')} {t('bank_account')}
                </h5>
                <button
                  onClick={handleClose}
                  type='button'
                  className='text-white-dark hover:text-dark'
                >
                  <X />
                </button>
              </div>
              <div className='p-5'>
                <div className='space-y-5'>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='currency_code'>
                        {t('form_cb_bank_account_currency_code')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <CurrencyCombobox
                        value={form.currency_code || null}
                        onChange={val => handleOnChange(val, 'currency_code')}
                        className='!mt-0'
                        valueType='code'
                        disabled={modalEdit}
                        error={emptyField.includes('currency_code')}
                        popoverClassName='z-[9999]'
                        modal={false}
                      />
                    </div>
                    <div>
                      <label htmlFor='coa_pkid'>
                        {t('form_cb_bank_account_coa')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <CoaDropdown
                        value={Number(form.coa_pkid) || null}
                        onChange={val => handleOnChange(val, 'coa_pkid')}
                        disabled={modalEdit}
                        accountTypeId='CASH_BANK'
                        modal={false}
                        className={cn(
                          'max-w-full',
                          emptyField.includes('coa_pkid') &&
                            'border-red-500 focus-visible:ring-red-500',
                        )}
                      />
                    </div>
                  </div>
                  <div className='grid grid-cols-2 gap-4'>
                    <div>
                      <label htmlFor='bank_name'>
                        {t('form_cb_bank_account_bank_name')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <BankCombobox
                        value={form.bank_name || null}
                        onChange={val => handleOnChange(val, 'bank_name')}
                        modal={false}
                        disabled={modalEdit}
                        error={emptyField.includes('bank_name')}
                      />
                    </div>
                    <div>
                      <label htmlFor='branch_name'>
                        {t('form_cb_bank_account_branch_name')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='branch_name'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'branch_name')
                        }
                        readOnly={modalEdit}
                        value={form.branch_name?.toString() || ''}
                        placeholder='Example: Surabaya Branch'
                        style={{
                          borderColor: emptyField.includes('branch_name')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                  </div>
                  {selectedBankInfo.bank_code && (
                    <div className='grid grid-cols-3 gap-4'>
                      <div>
                        <label htmlFor='bank_code'>
                          {t('form_cb_bank_account_bank_code')}
                        </label>
                        <input
                          id='bank_code'
                          type='text'
                          className='form-input'
                          value={selectedBankInfo.bank_code || ''}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='bank_country'>
                          {t('form_cb_bank_account_bank_country')}
                        </label>
                        <input
                          id='bank_country'
                          type='text'
                          className='form-input'
                          value={selectedBankInfo.country || ''}
                          readOnly
                        />
                      </div>
                      <div>
                        <label htmlFor='bank_short_name'>
                          {t('form_cb_bank_account_bank_short_name')}
                        </label>
                        <input
                          id='bank_short_name'
                          type='text'
                          className='form-input'
                          value={selectedBankInfo.bank_short_name || ''}
                          readOnly
                        />
                      </div>
                    </div>
                  )}
                  <div className='grid grid-cols-3 gap-4'>
                    <div>
                      <label htmlFor='account_number'>
                        {t('form_cb_bank_account_account_number')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='account_number'
                        type='text'
                        readOnly={modalEdit}
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'account_number')
                        }
                        value={form.account_number?.toString() || ''}
                        placeholder='Example: 1231231230'
                        style={{
                          borderColor: emptyField.includes('account_number')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='account_name'>
                        {t('form_cb_bank_account_account_name')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <input
                        id='account_name'
                        type='text'
                        className='form-input'
                        onChange={e =>
                          handleOnChange(e.target.value, 'account_name')
                        }
                        value={form.account_name?.toString() || ''}
                        placeholder='Example: Primary Account'
                        style={{
                          borderColor: emptyField.includes('account_name')
                            ? 'red'
                            : '',
                        }}
                      />
                    </div>
                    <div>
                      <label htmlFor='account_type'>
                        {t('form_cb_bank_account_account_type')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <Select
                        onValueChange={val =>
                          handleOnChange(val, 'account_type')
                        }
                        value={form.account_type || undefined}
                        disabled={modalEdit}
                        modal={false}
                      >
                        <SelectTrigger
                          className={cn(
                            'w-full',
                            emptyField.includes('account_type') &&
                              'border-red-500 focus-visible:ring-red-500',
                          )}
                        >
                          <SelectValue placeholder='Select Account Type' />
                        </SelectTrigger>
                        <SelectContent className='z-[9999]'>
                          {listBankAccountTypes?.map(
                            (item: { name: string }, index: number) => (
                              <SelectItem key={index} value={item.name}>
                                {item.name}
                              </SelectItem>
                            ),
                          )}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className={`${modalEdit && 'grid grid-cols-2 gap-4'}`}>
                    <div>
                      <label htmlFor='balance'>
                        {t('form_cb_bank_account_balance')}
                        <span className='text-red-500'>*</span>
                      </label>
                      <PriceInput
                        currencyCode={form.currency_code ?? 'IDR'}
                        placeholder='Balance'
                        value={form.balance?.toString() ?? ''}
                        isDisabled={modalEdit ? true : false}
                        isError={emptyField.includes('balance')}
                        onChange={e =>
                          handleOnChange(e.target.value, 'balance')
                        }
                      />
                    </div>
                    {modalEdit && (
                      <div>
                        <label htmlFor='status'>
                          {t('form_cb_bank_account_status')}
                          <span className='text-red-500'>*</span>
                        </label>
                        <Select
                          onValueChange={val => handleOnChange(val, 'status')}
                          value={form.status || undefined}
                          modal={false}
                        >
                          <SelectTrigger
                            className={cn(
                              'w-full',
                              emptyField.includes('status') &&
                                'border-red-500 focus-visible:ring-red-500',
                            )}
                          >
                            <SelectValue placeholder='Choose Bank Account Status' />
                          </SelectTrigger>
                          <SelectContent className='z-[9999]'>
                            {statusBankAccount.map(item => (
                              <SelectItem key={item.value} value={item.value}>
                                {item.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    )}
                  </div>
                  <div className='mt-4'>
                    <div className='col-span-3'>
                      <label htmlFor='description'>
                        {t('form_cb_bank_account_description')}
                      </label>
                      <textarea
                        id='description'
                        className='form-textarea mt-1 block w-full'
                        rows={3}
                        maxLength={255}
                        onChange={e =>
                          handleOnChange(e.target.value, 'description')
                        }
                        value={form.description || ''}
                      />
                      <div className='text-right text-sm text-gray-500'>
                        {descriptionLength}/255
                      </div>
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

export default ModalCreateBankAccount;
