'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetAccountTypeDropdown } from '@/hooks/general_ledger/new/account_type/useGetAccountTypeDropdown';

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

interface AccountTypeComboboxProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const AccountTypeCombobox: React.FC<AccountTypeComboboxProps> = ({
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
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 500);

  const {
    data: allAccountTypes = [],
    isLoading,
    refetch,
  } = useGetAccountTypeDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const accountTypes = React.useMemo(() => {
    if (!allAccountTypes || !Array.isArray(allAccountTypes)) return [];
    if (!debouncedSearch) return allAccountTypes;
    return allAccountTypes.filter(
      item =>
        item.name_id.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        item.id.toLowerCase().includes(debouncedSearch.toLowerCase()),
    );
  }, [allAccountTypes, debouncedSearch]);

  const selectedItem = React.useMemo(() => {
    if (!allAccountTypes || !Array.isArray(allAccountTypes) || !value)
      return null;
    return allAccountTypes.find(item => item.id === value);
  }, [allAccountTypes, value]);
  const displayPlaceholder = placeholder || t('select_account_type');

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
            error && 'border-red-500 focus-visible:ring-red-500',
            className,
          )}
          disabled={disabled}
        >
          <span className='truncate'>
            {selectedItem
              ? `${selectedItem.name_id} (${selectedItem.id})`
              : displayPlaceholder}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='z-[9999] w-auto min-w-[--radix-popover-trigger-width] max-w-[400px] p-0'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_account_type')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : accountTypes.length === 0 ? (
              <CommandEmpty>{t('no_account_type_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {accountTypes.map((item, index) => (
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
                    <div className='flex flex-col'>
                      <span className='font-medium'>{item.name_id}</span>
                      <span className='text-xs text-stone-500'>{item.id}</span>
                    </div>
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
