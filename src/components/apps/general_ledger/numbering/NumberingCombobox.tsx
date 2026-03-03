'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetTransactionNumberingDropdown } from '@/hooks/general_ledger/new/transaction_numbering/useGetTransactionNumberingDropdown';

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

// ============================================================================
// TYPES
// ============================================================================

interface NumberingComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
}

// ============================================================================
// COMPONENT
// ============================================================================

export const NumberingCombobox: React.FC<NumberingComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const {
    data: numberings,
    isLoading,
    refetch,
  } = useGetTransactionNumberingDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  // Filter by search locally
  const filteredNumberings = React.useMemo(() => {
    if (!numberings || !Array.isArray(numberings)) return [];
    return numberings.filter(item =>
      item.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [numberings, search]);

  const selectedItem = React.useMemo(() => {
    if (!numberings || !Array.isArray(numberings) || !value) return null;
    return numberings.find(item => item.id === value);
  }, [numberings, value]);

  const displayPlaceholder = placeholder || t('select_numbering');

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'w-full justify-between border-2 border-stone-300 bg-white font-medium text-stone-900 shadow-sm hover:border-orange-500 hover:bg-orange-50/50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100 dark:hover:border-orange-600',
            !value && 'text-stone-500 dark:text-stone-400',
            className,
          )}
          disabled={disabled}
        >
          <span className='truncate font-semibold'>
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
            placeholder={t('search_numbering')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : filteredNumberings.length === 0 ? (
              <CommandEmpty>{t('no_numbering_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredNumberings.map((item, index) => (
                  <CommandItem
                    key={`${item.id}-${index}`}
                    value={String(item.id)}
                    onSelect={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    className='cursor-pointer hover:bg-orange-50 dark:hover:bg-orange-900/20'
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4 text-orange-600',
                        value === item.id ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <div className='flex flex-col gap-1'>
                      <div className='flex items-center gap-2'>
                        <span className='font-semibold text-stone-900 dark:text-stone-100'>
                          {item.name}
                        </span>
                      </div>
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
