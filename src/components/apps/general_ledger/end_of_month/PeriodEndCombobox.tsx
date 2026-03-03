'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetAllPeriodEnds } from '@/hooks/general_ledger/new/period_end/useGetAllPeriodEnds';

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

import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

interface PeriodEndComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  year?: number;
}

export const PeriodEndCombobox: React.FC<PeriodEndComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  year,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 500);

  // Fetch data
  const {
    data: response,
    isLoading,
    refetch,
  } = useGetAllPeriodEnds({
    page: 1,
    limit: 50,
    search: debouncedSearch,
    period_year: year,
    // filterMode: 'all', // Not supported in new hook yet? Check types.
    // include_deleted: true? Check types.
  });

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const items = React.useMemo(() => response?.data || [], [response]);
  const selectedItem = React.useMemo(() => {
    if (!items || !Array.isArray(items) || !value) return null;
    return items.find(item => item.id === value);
  }, [items, value]);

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
            {selectedItem
              ? `${selectedItem.transaction_number} - ${formatPeriod(selectedItem.period_year, selectedItem.period_month)}`
              : placeholder || t('select_period_end')}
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
            placeholder={t('search_period_end')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : items.length === 0 ? (
              <CommandEmpty>{t('no_period_end_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {items.map(item => (
                  <CommandItem
                    key={item.id}
                    value={String(item.id)}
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
                    <div className='flex flex-col w-full'>
                      <div className='flex items-center justify-between'>
                        <span className='font-medium text-stone-900 dark:text-stone-100'>
                          {item.transaction_number}
                        </span>
                        <Badge
                          variant='outline'
                          className='text-[10px] px-1 h-5'
                        >
                          {item.status}
                        </Badge>
                      </div>
                      <div className='flex items-center justify-between text-xs text-stone-500 dark:text-stone-400 mt-0.5'>
                        <span>
                          {formatPeriod(item.period_year, item.period_month)}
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
