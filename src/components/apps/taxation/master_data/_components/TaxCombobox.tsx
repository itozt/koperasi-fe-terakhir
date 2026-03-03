'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllTaxByDropdown } from '@/hooks/general_system/tax/useGetAllTaxByDropdown';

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

interface TaxProperty {
  pkid: number;
  name: string;
  percentage?: number;
}

interface TaxComboboxProps {
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const TaxCombobox: React.FC<TaxComboboxProps> = ({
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

  const { data: taxes = [], isLoading, refetch } = useGetAllTaxByDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const filteredTaxes = useMemo(() => {
    if (!taxes || !Array.isArray(taxes)) return [];
    return (taxes as TaxProperty[]).filter((item: TaxProperty) =>
      item.name?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [taxes, search]);

  const selectedItem = useMemo(() => {
    if (!taxes || !Array.isArray(taxes) || !value) return null;
    return (taxes as TaxProperty[]).find(
      (item: TaxProperty) => Number(item.pkid) === Number(value),
    );
  }, [taxes, value]);
  const displayPlaceholder = placeholder || 'Select Tax Type';

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'h-11 w-full justify-between rounded-lg border-stone-300 bg-white font-bold text-stone-900 shadow-sm transition-all focus:border-orange-500 focus:ring-1 focus:ring-orange-500 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-50',
            !value && 'text-stone-400 font-semibold dark:text-stone-500',
            error
              ? 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:border-red-500 dark:bg-red-950/20'
              : 'hover:border-orange-500 dark:hover:border-orange-500',
            className,
          )}
          disabled={disabled}
        >
          <div className='flex items-center gap-2 truncate'>
            <span className='truncate font-bold text-stone-900 dark:text-stone-50'>
              {selectedItem ? selectedItem.name : displayPlaceholder}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-[--radix-popover-trigger-width] p-0 shadow-lg'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search') + ' Tax...'}
            value={search}
            onValueChange={setSearch}
            className='h-11 border-none bg-white px-3 text-stone-900 placeholder:text-stone-400 focus:ring-0 dark:bg-stone-950 dark:text-stone-50 dark:placeholder:text-stone-500'
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : filteredTaxes.length === 0 ? (
              <CommandEmpty className='p-4 text-sm text-stone-500'>
                No tax found.
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredTaxes.map((item: TaxProperty) => (
                  <CommandItem
                    key={item.pkid}
                    value={item.pkid.toString()}
                    onSelect={() => {
                      onChange(item.pkid);
                      setOpen(false);
                      setSearch('');
                    }}
                    className='relative flex cursor-pointer items-center justify-between px-3 py-2 aria-selected:bg-stone-100 dark:aria-selected:bg-stone-800'
                  >
                    <span className='font-medium text-stone-900 dark:text-stone-50'>
                      {item.name}
                      {item.percentage !== undefined && (
                        <span className='ml-2 text-xs text-stone-400'>
                          ({item.percentage}%)
                        </span>
                      )}
                    </span>
                    {Number(value) === Number(item.pkid) && (
                      <Check className='h-4 w-4 text-orange-600 dark:text-orange-400' />
                    )}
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
