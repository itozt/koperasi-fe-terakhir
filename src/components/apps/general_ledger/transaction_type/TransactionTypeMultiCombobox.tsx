'use client';

import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetTransactionTypeDropdown } from '@/hooks/general_ledger/new/transaction_type/useGetTransactionTypeDropdown';

import { Badge } from '@/components/ui/badge';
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

interface TransactionTypeMultiComboboxProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
}

export const TransactionTypeMultiCombobox: React.FC<
  TransactionTypeMultiComboboxProps
> = ({
  value = [],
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

  const selectedItems = React.useMemo(() => {
    if (!transactionTypes || !Array.isArray(transactionTypes)) return [];
    return transactionTypes.filter(item => value.includes(item.id));
  }, [transactionTypes, value]);
  const displayPlaceholder =
    placeholder || t('select_transaction_types') || 'Pilih Tipe Transaksi';

  const handleSelect = (id: string) => {
    if (value.includes(id)) {
      onChange(value.filter(v => v !== id));
    } else {
      onChange([...value, id]);
    }
  };

  const handleRemove = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onChange(value.filter(v => v !== id));
  };

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'w-full justify-between bg-transparent border-stone-200 dark:border-stone-800 text-stone-900 dark:text-stone-100 font-normal min-h-[40px] h-auto py-2',
            value.length === 0 && 'text-stone-500 dark:text-stone-400',
            className,
          )}
          disabled={disabled}
        >
          <div className='flex flex-wrap gap-1 items-center w-[calc(100%-20px)]'>
            {selectedItems.length > 0 ? (
              selectedItems.map(item => (
                <Badge
                  key={item.id}
                  variant='secondary'
                  className='rounded-sm px-1 font-normal'
                >
                  {item.name}
                  <div
                    className='ml-1 ring-offset-background rounded-full outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 cursor-pointer'
                    onMouseDown={(e: React.MouseEvent) => {
                      e.preventDefault();
                      e.stopPropagation();
                    }}
                    onClick={(e: React.MouseEvent) => handleRemove(e, item.id)}
                  >
                    <X className='h-3 w-3 text-muted-foreground hover:text-foreground' />
                  </div>
                </Badge>
              ))
            ) : (
              <span className='truncate'>{displayPlaceholder}</span>
            )}
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-[--radix-popover-trigger-width] p-0'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_transaction_type') || 'Cari Tipe Transaksi'}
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
              <CommandEmpty>
                {t('no_transaction_type_found') || 'Tidak ditemukan'}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {transactionTypes.map((item, index) => (
                  <CommandItem
                    key={`${item.id}-${index}`}
                    value={item.id}
                    onSelect={() => handleSelect(item.id)}
                    className='cursor-pointer'
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value.includes(item.id) ? 'opacity-100' : 'opacity-0',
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
