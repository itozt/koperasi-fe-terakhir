import React, { useEffect, useMemo } from 'react';
import Select from 'react-select';

import { useGetAllBankAccount } from '@/hooks/cash_bank/bank_account/useGetAllBankAccount';
import { useGetAllCashAccount } from '@/hooks/cash_bank/cash_account/useGetAllCashAccount';

type Option = { value: number; label: string };

export type PaymentMethodState = {
  type: 'bank' | 'cash';
  bank_account_pkid?: number;
  cash_account_pkid?: number;
  payment_ref?: string | null;
  payment_date?: Date | null;
};

type Props = {
  value: PaymentMethodState;
  onChange: (next: PaymentMethodState) => void;
  disabled?: boolean;
};

const PaymentMethodSelector: React.FC<Props> = ({
  value,
  onChange,
  disabled,
}) => {
  const {
    data: bankAccounts,
    isFetching: isFetchingBank,
    refetch: refetchBank,
  } = useGetAllBankAccount();
  const {
    data: cashAccounts,
    isFetching: isFetchingCash,
    refetch: refetchCash,
  } = useGetAllCashAccount();

  type BankAccount = {
    pkid: number;
    code?: string;
    bank_name?: string;
    account_number?: string;
    account_name?: string;
    display_name?: string;
  };

  const bankOptions: Option[] = useMemo(
    () =>
      (bankAccounts ?? []).map((b: BankAccount) => ({
        value: b.pkid,
        label: `${b.code ?? b.pkid} • ${b.bank_name ?? b.display_name ?? ''} ${
          b.account_number ? `(${b.account_number})` : ''
        } ${b.account_name ? `- ${b.account_name}` : ''}`.trim(),
      })),
    [bankAccounts],
  );

  type CashAccount = {
    pkid: number;
    code?: string;
    cash_name?: string;
    account_name?: string;
    display_name?: string;
  };

  const cashOptions: Option[] = useMemo(
    () =>
      (cashAccounts ?? []).map((c: CashAccount) => ({
        value: c.pkid,
        label: `${c.code ?? c.pkid} • ${c.cash_name ?? c.display_name ?? ''} ${
          c.account_name ? `- ${c.account_name}` : ''
        }`.trim(),
      })),
    [cashAccounts],
  );

  // Ensure when the payment method changes we load the relevant list and
  // clear the counterpart selection so UI updates immediately.
  useEffect(() => {
    if (value.type === 'bank') {
      // Always refetch to ensure latest data when switching method
      refetchBank?.();
      // clear cash account selection
      if (value.cash_account_pkid)
        onChange({ ...value, cash_account_pkid: undefined });
    } else if (value.type === 'cash') {
      refetchCash?.();
      if (value.bank_account_pkid)
        onChange({ ...value, bank_account_pkid: undefined });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value.type]);

  return (
    <div className='flex flex-col md:flex-row gap-4'>
      <div className='w-full md:w-1/3'>
        <label className='block font-medium text-gray-700'>
          Payment Method<span className='text-red-500'>*</span>
        </label>
        <div className='mt-2 flex items-center gap-4'>
          <label className='inline-flex items-center gap-2'>
            <input
              type='radio'
              className='form-radio'
              name='payment_method_type'
              disabled={disabled}
              checked={value.type === 'bank'}
              onChange={() =>
                onChange({
                  ...value,
                  type: 'bank',
                  cash_account_pkid: undefined,
                })
              }
            />
            <span>Bank</span>
          </label>
          <label className='inline-flex items-center gap-2'>
            <input
              type='radio'
              className='form-radio'
              name='payment_method_type'
              disabled={disabled}
              checked={value.type === 'cash'}
              onChange={() =>
                onChange({
                  ...value,
                  type: 'cash',
                  bank_account_pkid: undefined,
                })
              }
            />
            <span>Cash</span>
          </label>
        </div>
      </div>

      {value.type === 'bank' && (
        <div className='w-full md:w-2/3'>
          <label className='block font-medium text-gray-700'>
            Bank Account<span className='text-red-500'>*</span>
          </label>
          <Select
            isDisabled={disabled}
            options={bankOptions}
            className='basic-single'
            onChange={opt =>
              onChange({
                ...value,
                bank_account_pkid: opt?.value as number | undefined,
              })
            }
            value={
              bankOptions.find(o => o.value === value.bank_account_pkid) ?? null
            }
            placeholder={
              isFetchingBank
                ? 'Loading bank accounts...'
                : bankOptions.length
                  ? 'Select Bank Account'
                  : 'No Bank Accounts'
            }
            menuPlacement='auto'
            menuPortalTarget={
              typeof document !== 'undefined' ? document.body : undefined
            }
            styles={{
              menuPortal: base => ({ ...base, zIndex: 999999 }),
              menuList: provided => ({
                ...provided,
                maxHeight: 220,
                overflowY: 'auto',
              }),
            }}
          />
          {/* Debug info */}
          <div className='text-xs text-gray-500 mt-1'>
            {isFetchingBank
              ? 'Fetching bank accounts...'
              : `Bank options: ${bankOptions.length}`}
          </div>
        </div>
      )}

      {value.type === 'cash' && (
        <div className='w-full md:w-2/3'>
          <label className='block font-medium text-gray-700'>
            Cash Account<span className='text-red-500'>*</span>
          </label>
          <Select
            isDisabled={disabled}
            options={cashOptions}
            className='basic-single'
            onChange={opt =>
              onChange({
                ...value,
                cash_account_pkid: opt?.value as number | undefined,
              })
            }
            value={
              cashOptions.find(o => o.value === value.cash_account_pkid) ?? null
            }
            placeholder={
              isFetchingCash
                ? 'Loading cash accounts...'
                : cashOptions.length
                  ? 'Select Cash Account'
                  : 'No Cash Accounts'
            }
            menuPlacement='auto'
            menuPortalTarget={
              typeof document !== 'undefined' ? document.body : undefined
            }
            styles={{
              menuPortal: base => ({ ...base, zIndex: 999999 }),
              menuList: provided => ({
                ...provided,
                maxHeight: 220,
                overflowY: 'auto',
              }),
            }}
          />
          {/* Debug info */}
          <div className='text-xs text-gray-500 mt-1'>
            {isFetchingCash
              ? 'Fetching cash accounts...'
              : `Cash options: ${cashOptions.length}`}
          </div>
        </div>
      )}
    </div>
  );
};

export default PaymentMethodSelector;
