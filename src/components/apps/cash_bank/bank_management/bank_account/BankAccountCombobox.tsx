'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllBankAccount } from '@/hooks/cash_bank/bank_account/useGetAllBankAccount';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { BankAccount } from '@/helpers/utils/cash_bank/bank_account';

interface BankAccountComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const BankAccountCombobox: React.FC<BankAccountComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  error,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  const { data: listBankAccount, isLoading, refetch } = useGetAllBankAccount();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const selectedItem = React.useMemo(() => {
    const dataArray = Array.isArray(listBankAccount?.data)
      ? listBankAccount.data
      : [];
    if (dataArray.length === 0 || !value) return null;
    return dataArray.find((item: BankAccount) => item.pkid === value);
  }, [listBankAccount, value]);

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'w-full justify-between bg-white dark:bg-stone-950 border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 font-normal',
            !value && 'text-stone-500 dark:text-stone-400',
            error && 'border-red-500 hover:border-red-500',
            className,
          )}
          disabled={disabled}
        >
          <span className='truncate'>
            {selectedItem
              ? `${selectedItem.code} - ${selectedItem.bank_name} - ${selectedItem.account_number}`
              : placeholder || t('select_bank_account')}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[400px] p-0 z-[9999]' align='start'>
        <Command>
          <CommandInput placeholder={t('search_bank_account')} />
          <CommandList>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : (
              <>
                <CommandEmpty>{t('no_result_found')}</CommandEmpty>
                <CommandGroup>
                  {(Array.isArray(listBankAccount?.data)
                    ? listBankAccount.data
                    : []
                  )?.map((item: BankAccount) => (
                    <CommandItem
                      key={item.pkid}
                      value={`${item.pkid} ${item.code} ${item.bank_name} ${item.account_number}`}
                      onSelect={() => {
                        onChange(item.pkid);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === item.pkid ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      {item.code} - {item.bank_name} - {item.account_number}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
