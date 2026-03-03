'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import type { CurrencyDropdown } from '@/hooks/general_ledger/new/currency/types';
import { useGetCurrencyDropdown } from '@/hooks/general_ledger/new/currency/useGetCurrencyDropdown';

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

interface CurrencyComboboxProps {
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  valueType?: 'id' | 'code';
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  popoverClassName?: string;
  error?: boolean;
}

export const CurrencyCombobox: React.FC<CurrencyComboboxProps> = ({
  value,
  onChange,
  valueType = 'id',
  disabled,
  modal = true,
  placeholder,
  className,
  popoverClassName,
  error,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const {
    data: currencies = [],
    isLoading,
    refetch,
  } = useGetCurrencyDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  // Local filtering for better responsiveness
  const filteredCurrencies = useMemo(() => {
    if (!currencies || !Array.isArray(currencies)) return [];
    return currencies.filter(
      (item: CurrencyDropdown) =>
        item.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.code?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [currencies, search]);

  const selectedItem = useMemo(() => {
    if (!currencies || !Array.isArray(currencies) || !value) return null;
    return currencies.find((item: CurrencyDropdown) =>
      valueType === 'id' ? item.id === value : item.code === value,
    );
  }, [currencies, value, valueType]);
  const displayPlaceholder = placeholder || t('select_currency');

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'h-12 w-full justify-between rounded-lg bg-white font-bold !mt-1.5 text-stone-900 shadow-sm transition-all focus:border-orange-500 focus:ring-1 focus:ring-orange-500 dark:bg-stone-900 dark:text-stone-50',
            !value && 'text-stone-400 font-semibold dark:text-stone-500',
            error
              ? 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:border-red-500 dark:bg-red-950/20'
              : 'border-stone-300 hover:border-orange-500 dark:border-stone-700 dark:hover:border-orange-500',
            className,
          )}
          disabled={disabled}
        >
          <div className='flex items-center gap-2 truncate'>
            <span className='truncate font-medium'>
              {selectedItem ? (
                <span className='flex items-center gap-2'>
                  <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
                    {selectedItem.code}
                  </span>
                  <span className='text-stone-300 dark:text-stone-600'>-</span>
                  <span className='text-stone-900 dark:text-stone-50'>
                    {selectedItem.name}
                  </span>
                </span>
              ) : (
                displayPlaceholder
              )}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-[--radix-popover-trigger-width] p-0 shadow-lg',
          popoverClassName,
        )}
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_currency')}
            value={search}
            onValueChange={setSearch}
            className='h-12 border-none bg-white px-3 text-stone-900 placeholder:text-stone-400 focus:ring-0 dark:bg-stone-900 dark:text-stone-50 dark:placeholder:text-stone-500'
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : filteredCurrencies.length === 0 ? (
              <CommandEmpty className='p-4 text-sm text-stone-500'>
                {t('no_currency_found')}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredCurrencies.map(
                  (item: CurrencyDropdown, index: number) => (
                    <CommandItem
                      key={`${item.id}-${index}`}
                      value={item.code || ''}
                      onSelect={() => {
                        onChange(valueType === 'id' ? item.id : item.code);
                        setOpen(false);
                        setSearch('');
                      }}
                      className='relative flex cursor-pointer items-center justify-between px-3 py-2 aria-selected:bg-stone-100 dark:aria-selected:bg-stone-800'
                    >
                      <div className='relative flex flex-1 items-center justify-between'>
                        <div className='flex flex-col'>
                          <div className='flex items-center gap-2'>
                            <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
                              {item.code}
                            </span>
                            <span className='text-stone-300 dark:text-stone-700'>
                              -
                            </span>
                            <span className='font-medium text-stone-900 dark:text-stone-50'>
                              {item.name}
                            </span>
                          </div>
                          {item.symbol && (
                            <span className='text-xs text-stone-500 dark:text-stone-400'>
                              Symbol: {item.symbol}
                            </span>
                          )}
                        </div>

                        {(valueType === 'id'
                          ? value === item.id
                          : value === item.code) && (
                          <Check className='h-4 w-4 text-orange-600 dark:text-orange-400' />
                        )}
                      </div>

                      {/* Left Indicator bar */}
                      {(valueType === 'id'
                        ? value === item.id
                        : value === item.code) && (
                        <div className='absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-orange-500' />
                      )}
                    </CommandItem>
                  ),
                )}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
