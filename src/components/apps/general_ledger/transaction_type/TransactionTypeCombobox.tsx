'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetTransactionTypeDropdown } from '@/hooks/general_ledger/new/transaction_type/useGetTransactionTypeDropdown';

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

interface TransactionTypeComboboxProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
}

export const TransactionTypeCombobox: React.FC<
  TransactionTypeComboboxProps
> = ({ value, onChange, disabled, modal = true, placeholder, className }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  // const [debouncedSearch] = useDebounce(search, 500);

  const {
    data: transactionTypes = [],
    isLoading,
    refetch,
  } = useGetTransactionTypeDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const selectedItem = React.useMemo(() => {
    if (!transactionTypes || !Array.isArray(transactionTypes) || !value)
      return null;
    return transactionTypes.find(item => item.id === value);
  }, [transactionTypes, value]);
  const displayPlaceholder = placeholder || t('select_transaction_type');

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'w-full justify-between bg-transparent border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 font-normal',
            !value && 'text-stone-500 dark:text-stone-400',
            className,
          )}
          disabled={disabled}
        >
          <span className='truncate'>
            {selectedItem ? selectedItem.name : displayPlaceholder}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-[--radix-popover-trigger-width] p-0'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_transaction_type')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : transactionTypes.length === 0 ? (
              <CommandEmpty>{t('no_transaction_type_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {transactionTypes.map((item, index) => (
                  <CommandItem
                    key={`${item.id}-${index}`}
                    value={item.id}
                    onSelect={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    className='cursor-pointer'
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === item.id ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <span className='font-medium'>{item.name}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
