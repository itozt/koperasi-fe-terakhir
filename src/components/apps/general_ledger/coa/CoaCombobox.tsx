'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetGLAccountDropdown } from '@/hooks/general_ledger/new/gl_account';
import { GLAccountDropdown } from '@/hooks/general_ledger/new/gl_account/types';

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

interface CoaComboboxProps {
  value: number | null;
  onChange: (value: number | null, item?: GLAccountDropdown) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
  currencyId?: number; // Filter by currency
  accountTypeId?: string | string[]; // Filter by single or multiple account types
  excludeHeaders?: boolean; // Exclude header accounts
}

export const CoaCombobox: React.FC<CoaComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  dropdownClassName,
  accountTypeId,
  excludeHeaders = true,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 500);

  const {
    data: accounts = [],
    isLoading,
    refetch,
  } = useGetGLAccountDropdown({
    search: debouncedSearch,
    is_header: excludeHeaders ? false : undefined,
    account_type_id: accountTypeId,
  });

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const selectedItem = React.useMemo(() => {
    if (!accounts || !Array.isArray(accounts) || !value) return null;
    return accounts.find(item => item.id === value);
  }, [accounts, value]);
  const displayPlaceholder = placeholder || t('select_coa_account');

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'h-full w-full justify-between border-2 bg-background transition-colors hover:bg-muted/50',
            !value && 'text-muted-foreground',
            className,
          )}
          disabled={disabled}
        >
          {selectedItem ? (
            <span className='flex min-w-0 flex-1 items-center gap-2 truncate text-left'>
              <span className='font-mono text-sm font-bold text-primary'>
                {selectedItem.account_no}
              </span>
              <span className='text-muted-foreground'>-</span>
              <span className='truncate font-semibold text-gray-900 dark:text-gray-100'>
                {selectedItem.name}
              </span>
            </span>
          ) : (
            <span className='font-medium text-muted-foreground'>
              {displayPlaceholder}
            </span>
          )}
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'z-[9999] w-[600px] border-2 p-0 shadow-lg',
          dropdownClassName,
        )}
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_account')}
            value={search}
            onValueChange={setSearch}
            className='h-11 border-b-2'
          />
          <CommandList className='max-h-[350px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-6 text-sm font-medium text-muted-foreground'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : accounts.length === 0 ? (
              <CommandEmpty className='py-8 text-center font-medium'>
                {t('no_account_found')}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {accounts.map((item, index) => {
                  const paddingLeft = 12 + (item.depth_level || 0) * 20; // 20px per level
                  return (
                    <CommandItem
                      key={`${item.id}-${index}`}
                      value={String(item.id)}
                      onSelect={() => {
                        onChange(item.id, item);
                        setOpen(false);
                      }}
                      style={{ paddingLeft: `${paddingLeft}px` }}
                      className={cn(
                        'cursor-pointer py-3 transition-colors',
                        item.is_header
                          ? 'bg-muted/30 font-bold hover:bg-muted/50'
                          : 'hover:bg-muted/80',
                      )}
                      disabled={item.is_header}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4 shrink-0',
                          value === item.id ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <div className='flex min-w-0 flex-1 items-center gap-3'>
                        <span
                          className={cn(
                            'w-28 shrink-0 font-mono text-sm',
                            item.is_header
                              ? 'font-bold text-gray-900 dark:text-gray-100'
                              : 'font-bold text-primary',
                          )}
                        >
                          {item.account_no}
                        </span>
                        <span
                          className={cn(
                            'truncate text-sm',
                            item.is_header
                              ? 'font-bold text-gray-900 dark:text-gray-100'
                              : 'text-gray-700 dark:text-gray-300',
                          )}
                        >
                          {item.name}
                        </span>
                      </div>
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
