'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllCashAccount } from '@/hooks/cash_bank/cash_account/useGetAllCashAccount';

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

interface CashAccountOption {
  pkid: number;
  code: string;
  cash_name: string;
  account_number: string;
  [key: string]: unknown;
}

interface CashAccountComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const CashAccountCombobox: React.FC<CashAccountComboboxProps> = ({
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

  const { data: listCashAccount, isLoading, refetch } = useGetAllCashAccount();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  // Find selected item based on value (pkid)
  const selectedItem = React.useMemo(() => {
    const dataArray = Array.isArray(listCashAccount?.data)
      ? listCashAccount.data
      : [];
    if (dataArray.length === 0 || !value) return null;
    return dataArray.find((item: CashAccountOption) => item.pkid === value);
  }, [listCashAccount, value]);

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
              ? `${selectedItem.code} - ${selectedItem.cash_name} - ${selectedItem.account_number}`
              : placeholder || 'Select Cash Account'}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[600px] p-0 z-[9999]' align='start'>
        <Command>
          <CommandInput placeholder='Search cash account...' />
          <CommandList>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : (
              <>
                <CommandEmpty>No cash account found.</CommandEmpty>
                <CommandGroup>
                  {(Array.isArray(listCashAccount?.data)
                    ? listCashAccount.data
                    : []
                  )?.map((item: CashAccountOption) => (
                    <CommandItem
                      key={item.pkid}
                      value={`${item.code} - ${item.cash_name} - ${item.account_number}`}
                      onSelect={() => {
                        onChange(item.pkid as number);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === item.pkid ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      {item.code} - {item.cash_name} - {item.account_number}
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
