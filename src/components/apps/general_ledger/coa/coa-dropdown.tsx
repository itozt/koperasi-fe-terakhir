'use client';

import { Check, ChevronsUpDown, FolderTree, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetGLAccountDropdown } from '@/hooks/general_ledger/new/gl_account';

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

interface CoaDropdownProps {
  value: number | null;
  onChange: (
    value: number | null,
    accountData?: { account_type_id: string },
  ) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  /** Filter to only show header accounts (for parent selection) */
  onlyHeaders?: boolean;
  /** Filter by account type */
  accountTypeId?: string | string[];
  error?: boolean;
}

const CoaDropdown: React.FC<CoaDropdownProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  onlyHeaders,
  accountTypeId,
  error,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 300);

  const { data: coaList, isLoading } = useGetGLAccountDropdown({
    search: debouncedSearch,
    is_header: onlyHeaders,
    account_type_id: accountTypeId,
  });

  const items = coaList || [];
  const selectedItem = items.find(item => item.id === value);
  const displayPlaceholder = placeholder || t('select_account');

  return (
    <Popover open={open} onOpenChange={setOpen} modal={modal}>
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
            {selectedItem ? selectedItem.name : displayPlaceholder}
          </span>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-auto min-w-[--radix-popover-trigger-width] max-w-[400px] p-0 z-[9999]'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_account')}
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
              <CommandEmpty>{t('no_account_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {items.map(item => (
                  <CommandItem
                    key={item.id}
                    value={String(item.id)}
                    onSelect={() => {
                      onChange(item.id, {
                        account_type_id: item.account_type_id || '',
                      });
                      setOpen(false);
                    }}
                    className='cursor-pointer'
                    disabled={item.is_header && !onlyHeaders}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4 flex-shrink-0',
                        value === item.id ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <div
                      className='flex items-center gap-2 min-w-0'
                      style={{ paddingLeft: `${item.depth_level * 24}px` }}
                    >
                      {item.is_header && (
                        <FolderTree className='h-3 w-3 text-stone-400 flex-shrink-0' />
                      )}
                      <div className='flex flex-col min-w-0'>
                        <span
                          className={cn(
                            'font-mono text-sm',
                            item.is_header
                              ? 'font-bold text-stone-700 dark:text-stone-300'
                              : 'text-stone-600 dark:text-stone-400',
                          )}
                        >
                          {item.account_no}
                        </span>
                        <span
                          className={cn(
                            'text-xs truncate',
                            item.is_header
                              ? 'text-stone-600 dark:text-stone-400'
                              : 'text-stone-500 dark:text-stone-500',
                          )}
                        >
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

export default CoaDropdown;
