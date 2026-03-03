'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetSupplierForDropdown } from '@/hooks/purchasing/supplier/useGetSupplierForDropdown';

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

import { SupplierProperty } from '@/helpers/utils/purchasing/supplier';

interface SupplierComboboxProps {
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const SupplierCombobox: React.FC<SupplierComboboxProps> = ({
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

  const {
    data: suppliers = [],
    isLoading,
    refetch,
  } = useGetSupplierForDropdown();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const filteredSuppliers = useMemo(() => {
    if (!suppliers || !Array.isArray(suppliers)) return [];
    return (suppliers as SupplierProperty[]).filter(
      (item: SupplierProperty) =>
        item.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.code?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [suppliers, search]);

  const selectedItem = useMemo(() => {
    if (!suppliers || !Array.isArray(suppliers) || !value) return null;
    return (suppliers as SupplierProperty[]).find(
      (item: SupplierProperty) => Number(item.pkid) === Number(value),
    );
  }, [suppliers, value]);
  const displayPlaceholder = placeholder || 'Select Supplier';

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
        className='w-[--radix-popover-trigger-width] p-0 shadow-lg'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search') + ' Supplier...'}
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
            ) : filteredSuppliers.length === 0 ? (
              <CommandEmpty className='p-4 text-sm text-stone-500'>
                No supplier found.
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredSuppliers.map((item: SupplierProperty) => (
                  <CommandItem
                    key={item.pkid}
                    value={item.pkid?.toString()}
                    onSelect={() => {
                      onChange(item.pkid || null);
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
                      </div>

                      {Number(value) === Number(item.pkid) && (
                        <Check className='h-4 w-4 text-orange-600 dark:text-orange-400' />
                      )}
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
