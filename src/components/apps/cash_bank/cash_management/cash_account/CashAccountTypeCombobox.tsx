'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllCashAccountType } from '@/hooks/cash_bank/cash_account/useGetAllCashAccountType';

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

interface CashAccountTypeComboboxProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

interface CashAccountType {
  code: string;
  name: string;
}

export const CashAccountTypeCombobox: React.FC<
  CashAccountTypeComboboxProps
> = ({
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

  const { data: listData, isLoading, refetch } = useGetAllCashAccountType();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  // Helper to safely access properties
  const getLabel = (item: CashAccountType) => item?.name || String(item);
  const getValue = (item: CashAccountType) =>
    item?.code?.toString() || String(item);

  const selectedItem = React.useMemo(() => {
    if (!listData || !Array.isArray(listData) || !value) return null;
    return listData.find((item: CashAccountType) => getValue(item) === value);
  }, [listData, value]);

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
              ? getLabel(selectedItem)
              : placeholder || t('select_account_type')}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[400px] p-0 z-[9999]' align='start'>
        <Command>
          <CommandInput placeholder={t('search_account_type')} />
          <CommandList>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : (
              <>
                <CommandEmpty>{t('no_result_found')}</CommandEmpty>
                <CommandGroup>
                  {listData?.map((item: CashAccountType, index: number) => {
                    const itemValue = getValue(item);
                    const itemLabel = getLabel(item);
                    return (
                      <CommandItem
                        key={itemValue || index}
                        value={`${itemValue} ${itemLabel}`}
                        onSelect={() => {
                          onChange(itemValue);
                          setOpen(false);
                        }}
                      >
                        <Check
                          className={cn(
                            'mr-2 h-4 w-4',
                            value === itemValue ? 'opacity-100' : 'opacity-0',
                          )}
                        />
                        {itemLabel}
                      </CommandItem>
                    );
                  })}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
