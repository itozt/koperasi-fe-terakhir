import { Plus, Trash } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import CoaDropdown from '@/components/apps/general_ledger/coa/coa-dropdown';
import { CurrencyCombobox } from '@/components/apps/general_ledger/currency/currencyCombobox';
import { SubsidiaryCombobox } from '@/components/apps/general_ledger/journal_management/modals/SubsidiaryCombobox';
import { Button } from '@/components/ui/button';
import { CurrencyInput } from '@/components/ui/currency-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import type { JournalDetailProperty } from '@/helpers/utils/general_ledger/journalDetail';
import { journalDetailInitialState } from '@/helpers/utils/general_ledger/journalDetail';

interface JournalLineInputProps {
  details: JournalDetailProperty[];
  onChange: (details: JournalDetailProperty[]) => void;
  showCurrency?: boolean; // Optional: show currency fields for multi-currency
}

const JournalLineInput: React.FC<JournalLineInputProps> = ({
  details,
  onChange,
  showCurrency = false,
}) => {
  const { t } = useTranslation();

  const updateLine = (
    index: number,
    field: keyof JournalDetailProperty,
    value: JournalDetailProperty[keyof JournalDetailProperty],
  ) => {
    const newDetails = [...details];
    newDetails[index] = { ...newDetails[index], [field]: value };

    // Synchronize legacy and new fields
    if (field === 'debit') {
      const val = Number(value) || 0;
      newDetails[index].debit = val;
      newDetails[index].debit_amount = val.toString();

      if (val > 0) {
        newDetails[index].credit = 0;
        newDetails[index].credit_amount = '0';
        newDetails[index].credit_curr = 0;
        // Calculate foreign currency amount based on rate
        const rate = Number(newDetails[index].rate) || 1;
        newDetails[index].debit_curr = val * rate;
      }
    } else if (field === 'credit') {
      const val = Number(value) || 0;
      newDetails[index].credit = val;
      newDetails[index].credit_amount = val.toString();

      if (val > 0) {
        newDetails[index].debit = 0;
        newDetails[index].debit_amount = '0';
        newDetails[index].debit_curr = 0;
        // Calculate foreign currency amount based on rate
        const rate = Number(newDetails[index].rate) || 1;
        newDetails[index].credit_curr = val * rate;
      }
    } else if (field === 'rate') {
      // Recalculate currency amounts when rate changes
      const rate = Number(value) || 1;
      const debitVal = Number(newDetails[index].debit) || 0;
      const creditVal = Number(newDetails[index].credit) || 0;

      if (debitVal > 0) {
        newDetails[index].debit_curr = debitVal * rate;
      }
      if (creditVal > 0) {
        newDetails[index].credit_curr = creditVal * rate;
      }
    } else if (field === 'subsidiary_type') {
      // Reset ID if type changes
      newDetails[index].subsidiary_id = null;
    }

    onChange(newDetails);
  };

  const handleAccountSelect = (
    index: number,
    accountId: number | null,
    accountData?: { account_type_id: string },
  ) => {
    if (accountId === null) return;

    const newDetails = [...details];
    let defaultSubsidiaryType: 'CUSTOMER' | 'SUPPLIER' | 'EMPLOYEE' | null =
      null;

    if (accountData?.account_type_id === 'ACCOUNT_RECEIVABLE') {
      defaultSubsidiaryType = 'CUSTOMER';
    } else if (accountData?.account_type_id === 'ACCOUNT_PAYABLE') {
      defaultSubsidiaryType = 'SUPPLIER';
    }

    newDetails[index] = {
      ...newDetails[index],
      coa_id: accountId,
      account_id: accountId, // Map to new field
      coa_account_type: accountData?.account_type_id,
      subsidiary_type: defaultSubsidiaryType,
      subsidiary_id: null,
    };

    onChange(newDetails);
  };

  const removeLine = (index: number) => {
    if (details.length > 2) {
      onChange(details.filter((_, i) => i !== index));
    }
  };

  const addLine = () => {
    // Calculate balance
    const balance = totalDebit - totalCredit;
    const newSequence = details.length + 1;

    onChange([
      ...details,
      {
        ...journalDetailInitialState,
        sequence: newSequence,
        debit: balance < 0 ? Math.abs(balance) : 0,
        credit: balance > 0 ? balance : 0,
        debit_amount: (balance < 0 ? Math.abs(balance) : 0).toString(),
        credit_amount: (balance > 0 ? balance : 0).toString(),
      },
    ]);
  };

  const totalDebit = details.reduce((sum, item) => sum + Number(item.debit), 0);
  const totalCredit = details.reduce(
    (sum, item) => sum + Number(item.credit),
    0,
  );
  const isBalanced = Math.abs(totalDebit - totalCredit) <= 0.01;

  return (
    <div className='flex flex-col gap-4'>
      {/* Desktop View (Refactored from Table to Flexible Rows) */}
      <div className='hidden lg:flex flex-col gap-2'>
        {/* Header Row */}
        <div className='flex items-center gap-4 px-4 py-2 bg-stone-100 dark:bg-stone-900 rounded-md border border-stone-200 dark:border-stone-800 font-bold text-xs text-stone-600 dark:text-stone-400 uppercase tracking-wider'>
          <div className='w-8 text-center'>#</div>
          <div className='flex-1'>
            {t('account')} / {t('description')}
          </div>
          <div className='w-[180px] text-right'>{t('debit')}</div>
          <div className='w-[180px] text-right'>{t('credit')}</div>
          {showCurrency && (
            <>
              <div className='w-[120px]'>{t('currency')}</div>
              <div className='w-[100px] text-right'>{t('rate')}</div>
            </>
          )}
          <div className='w-10'></div>
        </div>

        {/* Rows */}
        <div className='space-y-3'>
          {details.map((row, index) => {
            const isSubsidiaryRequired =
              row.coa_account_type === 'ACCOUNT_RECEIVABLE' ||
              row.coa_account_type === 'ACCOUNT_PAYABLE';

            return (
              <div
                key={index}
                className='group relative flex flex-col gap-3 rounded-lg border-2 border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 p-4 shadow-sm hover:border-orange-300 dark:hover:border-orange-800/50 transition-all'
              >
                {/* Primary Row: Account & Amounts */}
                <div className='flex items-start gap-4'>
                  <div className='flex h-10 w-8 items-center justify-center pt-1'>
                    <span className='flex h-6 w-6 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-500 dark:bg-stone-800 dark:text-stone-400'>
                      {index + 1}
                    </span>
                  </div>

                  {/* Account Selection */}
                  <div className='flex-1'>
                    <CoaDropdown
                      value={row.coa_id ?? null}
                      onChange={(
                        val: number | null,
                        data?: { account_type_id: string },
                      ) => {
                        if (val !== null) {
                          handleAccountSelect(index, val, data);
                        }
                      }}
                      className='h-10 w-full bg-white dark:bg-stone-950 border-stone-300 dark:border-stone-700 font-medium text-stone-900 dark:text-stone-100 shadow-sm'
                      placeholder={t('select_account')}
                    />
                  </div>

                  {/* Debit */}
                  <div className='w-[180px]'>
                    <CurrencyInput
                      value={Number(row.debit || 0)}
                      onChange={val => updateLine(index, 'debit', val)}
                      disabled={Number(row.credit) > 0}
                      className='h-10 text-base font-semibold text-stone-900 dark:text-stone-100 disabled:opacity-40 disabled:bg-stone-50 dark:disabled:bg-stone-900'
                      placeholder='0'
                    />
                  </div>

                  {/* Credit */}
                  <div className='w-[180px]'>
                    <CurrencyInput
                      value={Number(row.credit || 0)}
                      onChange={val => updateLine(index, 'credit', val)}
                      disabled={Number(row.debit) > 0}
                      className='h-10 text-base font-semibold text-stone-900 dark:text-stone-100 disabled:opacity-40 disabled:bg-stone-50 dark:disabled:bg-stone-900'
                      placeholder='0'
                    />
                  </div>

                  {/* Currency Fields (if enabled) */}
                  {showCurrency && (
                    <>
                      <div className='w-[120px]'>
                        <CurrencyCombobox
                          value={row.currency_id || null}
                          onChange={val =>
                            updateLine(index, 'currency_id', val)
                          }
                          className='h-10 w-full font-medium shadow-sm'
                        />
                      </div>
                      <div className='w-[100px]'>
                        <Input
                          type='number'
                          min={0}
                          step='0.0001'
                          value={row.rate || 1}
                          onChange={e =>
                            updateLine(index, 'rate', e.target.value)
                          }
                          className='h-10 text-right font-medium text-base'
                        />
                      </div>
                    </>
                  )}

                  {/* Remove Button */}
                  <div className='w-10 flex justify-end'>
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      disabled={details.length <= 2}
                      onClick={() => removeLine(index)}
                      className='h-10 w-10 text-stone-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-30'
                    >
                      <Trash className='h-4 w-4' />
                    </Button>
                  </div>
                </div>

                {/* Secondary Row: Description & Subsidiary */}
                <div className='flex items-center gap-2 pl-12'>
                  <div className='flex-1 relative'>
                    <Input
                      value={row.description || ''}
                      onChange={e =>
                        updateLine(index, 'description', e.target.value)
                      }
                      placeholder={t('line_description')}
                      className='h-10 bg-white dark:bg-stone-950 border-stone-300 dark:border-stone-700 font-medium text-stone-900 dark:text-stone-100 shadow-sm'
                    />
                  </div>

                  {/* Subsidiary Controls (Only if required by COA) */}
                  {isSubsidiaryRequired && (
                    <div className='flex-none'>
                      <div className='flex items-center gap-2 animate-in fade-in slide-in-from-left-2 duration-200 bg-stone-50 dark:bg-stone-900/50 p-1 rounded-md border border-stone-200 dark:border-stone-800'>
                        {/* Subsidiary Type Selector */}
                        <div className='w-[130px]'>
                          <Select
                            value={row.subsidiary_type || undefined}
                            onValueChange={val =>
                              updateLine(index, 'subsidiary_type', val)
                            }
                          >
                            <SelectTrigger className='h-9 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-950 text-xs font-bold uppercase'>
                              <SelectValue placeholder={t('type')} />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value='CUSTOMER' className='text-xs'>
                                {t('customer')}
                              </SelectItem>
                              <SelectItem value='SUPPLIER' className='text-xs'>
                                {t('supplier')}
                              </SelectItem>
                              <SelectItem value='EMPLOYEE' className='text-xs'>
                                {t('employee')}
                              </SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* Subsidiary Combobox */}
                        <div className='w-[200px] lg:w-[250px]'>
                          <SubsidiaryCombobox
                            type={
                              (row.subsidiary_type as
                                | 'CUSTOMER'
                                | 'SUPPLIER'
                                | 'EMPLOYEE') || 'CUSTOMER'
                            }
                            value={row.subsidiary_id ?? null}
                            onChange={val =>
                              updateLine(index, 'subsidiary_id', val)
                            }
                            placeholder={t('select_subsidiary')}
                            className='h-9'
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Mobile/Tablet Card View */}
      <div className='lg:hidden space-y-3'>
        {details.map((row, index) => {
          const isSubsidiaryRequired =
            row.coa_account_type === 'ACCOUNT_RECEIVABLE' ||
            row.coa_account_type === 'ACCOUNT_PAYABLE';
          return (
            <div
              key={index}
              className='rounded-lg border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 p-3 space-y-3'
            >
              <div className='flex items-center justify-between'>
                <span className='flex h-6 w-6 items-center justify-center rounded-full bg-stone-100 text-xs font-bold text-stone-600 dark:bg-stone-800 dark:text-stone-400'>
                  {index + 1}
                </span>
                <Button
                  type='button'
                  variant='ghost'
                  size='sm'
                  disabled={details.length <= 2}
                  onClick={() => removeLine(index)}
                  className='h-7 text-xs text-stone-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-50 disabled:cursor-not-allowed'
                >
                  <Trash className='mr-1 h-3 w-3' />
                  {t('remove')}
                </Button>
              </div>

              <div className='space-y-2'>
                <Label className='text-[10px] font-bold uppercase text-stone-500'>
                  {t('account')}
                </Label>
                <CoaDropdown
                  value={row.coa_id ?? null}
                  onChange={(
                    val: number | null,
                    data?: { account_type_id: string },
                  ) => {
                    if (val !== null) {
                      handleAccountSelect(index, val, data);
                    }
                  }}
                  className='h-10 w-full'
                  placeholder={t('select_account')}
                />
              </div>

              {/* Mobile Subsidiary Input */}
              {(isSubsidiaryRequired || row.subsidiary_type) && (
                <div className='space-y-2 border-l-2 border-blue-500 pl-3'>
                  <Label className='text-[10px] font-bold uppercase text-blue-600'>
                    {t('subsidiary')}
                  </Label>
                  <div className='flex flex-col gap-2'>
                    <Select
                      value={row.subsidiary_type || undefined}
                      onValueChange={val =>
                        updateLine(index, 'subsidiary_type', val)
                      }
                      disabled={isSubsidiaryRequired}
                    >
                      <SelectTrigger className='h-9 text-xs'>
                        <SelectValue placeholder={t('type')} />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='CUSTOMER'>
                          {t('customer')}
                        </SelectItem>
                        <SelectItem value='SUPPLIER'>
                          {t('supplier')}
                        </SelectItem>
                        <SelectItem value='EMPLOYEE'>
                          {t('employee')}
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <SubsidiaryCombobox
                      type={
                        (row.subsidiary_type as
                          | 'CUSTOMER'
                          | 'SUPPLIER'
                          | 'EMPLOYEE') ||
                        (isSubsidiaryRequired ? 'CUSTOMER' : 'CUSTOMER')
                      }
                      value={row.subsidiary_id ?? null}
                      onChange={val => updateLine(index, 'subsidiary_id', val)}
                      placeholder={t('select_subsidiary')}
                      className='h-9'
                    />
                  </div>
                </div>
              )}
              {!isSubsidiaryRequired && !row.subsidiary_type && (
                <Button
                  type='button'
                  variant='outline'
                  size='sm'
                  onClick={() =>
                    updateLine(index, 'subsidiary_type', 'CUSTOMER')
                  }
                  className='h-9 w-full text-xs border-dashed text-stone-500'
                >
                  <Plus className='mr-2 h-3 w-3' />
                  {t('add_subsidiary')}
                </Button>
              )}

              <div className='grid grid-cols-2 gap-3'>
                <div className='space-y-2'>
                  <Label className='text-[10px] font-bold uppercase text-stone-500'>
                    {t('debit')}
                  </Label>
                  <Input
                    type='number'
                    min={0}
                    step='0.01'
                    value={row.debit || ''}
                    onChange={e => updateLine(index, 'debit', e.target.value)}
                    disabled={Number(row.credit) > 0}
                    className='h-10 text-right'
                  />
                </div>
                <div className='space-y-2'>
                  <Label className='text-[10px] font-bold uppercase text-stone-500'>
                    {t('credit')}
                  </Label>
                  <Input
                    type='number'
                    min={0}
                    step='0.01'
                    value={row.credit || ''}
                    onChange={e => updateLine(index, 'credit', e.target.value)}
                    disabled={Number(row.debit) > 0}
                    className='h-10 text-right'
                  />
                </div>
              </div>

              {showCurrency && (
                <div className='grid grid-cols-2 gap-3'>
                  <div className='space-y-2'>
                    <Label className='text-[10px] font-bold uppercase text-stone-500'>
                      {t('currency')}
                    </Label>
                    <CurrencyCombobox
                      value={row.currency_id || null}
                      onChange={val => updateLine(index, 'currency_id', val)}
                      className='h-10 w-full'
                    />
                  </div>
                  <div className='space-y-2'>
                    <Label className='text-[10px] font-bold uppercase text-stone-500'>
                      {t('rate')}
                    </Label>
                    <Input
                      type='number'
                      min={0}
                      step='0.0001'
                      value={row.rate || 1}
                      onChange={e => updateLine(index, 'rate', e.target.value)}
                      className='h-10 text-right'
                    />
                  </div>
                </div>
              )}

              <div className='space-y-2'>
                <Label className='text-[10px] font-bold uppercase text-stone-500'>
                  {t('description')}
                </Label>
                <Input
                  value={row.description || ''}
                  onChange={e =>
                    updateLine(index, 'description', e.target.value)
                  }
                  placeholder={t('line_description')}
                  className='h-10'
                />
              </div>
            </div>
          );
        })}

        {/* Mobile Totals */}
        <div className='rounded-lg border-2 border-stone-300 dark:border-stone-700 bg-stone-50 dark:bg-stone-900/50 p-3'>
          <div className='flex justify-between text-sm font-semibold text-stone-600 dark:text-stone-400'>
            <span>{t('total')}</span>
            <div className='flex gap-4'>
              <span
                className={`${isBalanced ? '' : 'text-red-600 dark:text-red-400'}`}
              >
                D: {formatNumberDisplay(totalDebit)}
              </span>
              <span
                className={`${isBalanced ? '' : 'text-red-600 dark:text-red-400'}`}
              >
                C: {formatNumberDisplay(totalCredit)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Add Line Button */}
      <Button
        type='button'
        variant='outline'
        size='lg'
        onClick={addLine}
        className='w-full h-11 border-2 border-dashed border-stone-300 text-stone-600 hover:border-orange-500 hover:text-orange-600 hover:bg-orange-50/50 dark:border-stone-700 dark:text-stone-400 dark:hover:bg-orange-900/10 font-medium shadow-sm'
      >
        <Plus className='mr-2 h-5 w-5' />
        {t('add_line')}
      </Button>

      {/* Balance Warning */}
      {!isBalanced && (
        <div className='rounded-lg bg-red-50 dark:bg-red-900/20 border-2 border-red-200 dark:border-red-800/50 p-4 text-sm text-red-600 dark:text-red-400 flex items-center gap-3 shadow-sm'>
          <span className='h-2.5 w-2.5 rounded-full bg-red-500 animate-pulse' />
          <span className='font-semibold'>
            {t('journal_not_balanced_diff', {
              diff: formatNumberDisplay(Math.abs(totalDebit - totalCredit)),
            })}
          </span>
        </div>
      )}
    </div>
  );
};

export default JournalLineInput;
