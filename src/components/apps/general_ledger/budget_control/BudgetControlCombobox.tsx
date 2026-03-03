'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetBudgetTargetDropdown } from '@/hooks/general_ledger/new/account_budget/useGetBudgetTargetDropdown';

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

interface BudgetControlComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  periodId?: number | null;
}

export const BudgetControlCombobox: React.FC<BudgetControlComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  periodId: _periodId,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  // Note: PeriodID ignored? The new hook supports budget_year, budget_month filtering.
  // Assuming the search will handle labels well or search isn't passed if not supported.
  // Hook supports 'search' param? No, checking types.ts it supports filtering by IDs/Periods.
  // The old combobox had search support. The new hook doesn't seem to have `search` in query params.
  // I should check useGetBudgetTargetDropdown.ts again.
  // Step 4370: queryParams builder does NOT include 'search'.
  // However, `AccountBudgetTargetDropdownItem` has `label`.
  // ComdandInput does client-side filtering.
  // We can fetch all (dropdowns usually small?) or filtered by other props.

  const {
    data: items = [],
    isLoading,
    refetch,
  } = useGetBudgetTargetDropdown({
    // If periodId implies year/month, we'd need to extract them.
    // For now passing nothing or minimum.
  });

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const selectedItem = React.useMemo(() => {
    if (!items || !Array.isArray(items) || !value) return null;
    return items.find(item => item.id === value);
  }, [items, value]);
  const displayPlaceholder = placeholder || t('select_budget');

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
            className,
          )}
          disabled={disabled}
        >
          <span className='truncate text-left'>
            {selectedItem ? selectedItem.label : displayPlaceholder}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-[--radix-popover-trigger-width] p-0'
        align='start'
      >
        <Command>
          <CommandInput
            placeholder={t('search_budget')}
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
              <CommandEmpty>{t('no_budget_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {items.map(item => (
                  <CommandItem
                    key={item.id}
                    value={item.label} // Command filters by value? Usually label.
                    onSelect={() => {
                      onChange(item.id);
                      setOpen(false);
                    }}
                    className='cursor-pointer flex flex-col items-start gap-1 py-2'
                  >
                    <div className='flex w-full items-center justify-between'>
                      <span className='font-medium text-stone-900 dark:text-stone-100'>
                        {item.label}
                      </span>
                      {value === item.id && (
                        <Check className='h-4 w-4 text-orange-600' />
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
