'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllListBank } from '@/hooks/cash_bank/list_bank/useGetAllListBank';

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

import { Bank } from '@/helpers/utils/cash_bank/bank';

interface BankComboboxProps {
  value: string | null;
  onChange: (value: string | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  error?: boolean;
}

export const BankCombobox: React.FC<BankComboboxProps> = ({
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

  const { data: listBank, isLoading, refetch } = useGetAllListBank();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const selectedItem = React.useMemo(() => {
    if (!listBank || !Array.isArray(listBank) || !value) return null;
    return listBank.find((item: Bank) => item.bank_name === value);
  }, [listBank, value]);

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
              ? selectedItem.bank_name
              : placeholder || 'Select Bank'}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[400px] p-0 z-[9999]' align='start'>
        <Command>
          <CommandInput placeholder='Search bank...' />
          <CommandList>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : (
              <>
                <CommandEmpty>No bank found.</CommandEmpty>
                <CommandGroup>
                  {listBank?.map((item: Bank) => (
                    <CommandItem
                      key={item.id}
                      value={item.bank_name}
                      onSelect={() => {
                        onChange(item.bank_name);
                        setOpen(false);
                      }}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          value === item.bank_name
                            ? 'opacity-100'
                            : 'opacity-0',
                        )}
                      />
                      {item.bank_name}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
