'use client';

import { Check, ChevronsUpDown, Loader2, X } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetGLAccountDropdown } from '@/hooks/general_ledger/new/gl_account';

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

interface CoaMultiComboboxProps {
  value: string[];
  onChange: (value: string[]) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
  accountTypeId?: string | string[];
  excludeHeaders?: boolean;
  valueKey?: 'account_no' | 'id';
}

export const CoaMultiCombobox: React.FC<CoaMultiComboboxProps> = ({
  value = [],
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  dropdownClassName,
  accountTypeId,
  excludeHeaders = false, // Allow headers for filtering usually? Or per user request. Default false to show all structure if possible, but existing CoaCombobox defaults true. Let's default false to allow flexibility.
  valueKey = 'account_no',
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

  const handleSelect = (itemValue: string) => {
    const newValue = value.includes(itemValue)
      ? value.filter(v => v !== itemValue)
      : [...value, itemValue];
    onChange(newValue);
  };

  const handleRemove = (e: React.MouseEvent, itemValue: string) => {
    e.stopPropagation();
    onChange(value.filter(v => v !== itemValue));
  };

  const handleSelectAll = () => {
    if (!accounts || !Array.isArray(accounts)) return;
    if (value.length === accounts.length) {
      onChange([]);
    } else {
      onChange(
        accounts.map(a => (valueKey === 'id' ? String(a.id) : a.account_no)),
      );
    }
  };

  const displayPlaceholder =
    placeholder || t('select_coa_accounts') || 'Pilih Akun';

  const getDisplayValue = (val: string) => {
    if (!accounts || !Array.isArray(accounts)) return val;
    if (valueKey === 'id') {
      const account = accounts.find(a => String(a.id) === val);
      return account ? account.account_no : val;
    }
    return val;
  };

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'h-auto min-h-10 w-full justify-between border-stone-300 dark:border-stone-700 bg-background hover:bg-stone-50 px-3 py-2',
            className,
          )}
          disabled={disabled}
        >
          <div className='flex flex-wrap gap-1'>
            {value.length > 0 ? (
              value.length > 3 ? (
                <div className='flex items-center gap-1'>
                  <Badge
                    variant='secondary'
                    className='rounded-sm px-1 font-mono'
                  >
                    {value.length} selected
                  </Badge>
                </div>
              ) : (
                value.map(val => (
                  <Badge
                    key={val}
                    variant='secondary'
                    className='rounded-sm px-1 font-normal bg-stone-100 dark:bg-stone-800 border border-stone-200 dark:border-stone-700 hover:bg-stone-200'
                  >
                    <span className='mr-1 font-mono font-bold'>
                      {getDisplayValue(val)}
                    </span>
                    <X
                      className='h-3 w-3 cursor-pointer text-muted-foreground hover:text-foreground'
                      onClick={e => handleRemove(e, val)}
                    />
                  </Badge>
                ))
              )
            ) : (
              <span className='text-muted-foreground font-normal'>
                {displayPlaceholder}
              </span>
            )}
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-[--radix-popover-trigger-width] border-stone-200 dark:border-stone-700 p-0 shadow-lg',
          dropdownClassName,
        )}
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_account') || 'Cari akun...'}
            value={search}
            onValueChange={setSearch}
            className='h-11 border-b-2'
          />
          <CommandList className='max-h-[350px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-6 text-sm font-medium text-muted-foreground'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading') || 'Memuat...'}
              </div>
            ) : accounts.length === 0 ? (
              <CommandEmpty className='py-8 text-center font-medium'>
                {t('no_account_found') || 'Akun tidak ditemukan'}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                <div className='px-2 py-2 border-b'>
                  <div
                    className='flex items-center gap-2 px-2 py-1.5 rounded-sm hover:bg-muted cursor-pointer text-sm font-medium'
                    onClick={handleSelectAll}
                  >
                    <div
                      className={cn(
                        'flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                        value.length === accounts.length && accounts.length > 0
                          ? 'bg-primary text-primary-foreground'
                          : 'opacity-50 [&_svg]:invisible',
                      )}
                    >
                      <Check className={cn('h-3 w-3')} />
                    </div>
                    Select All
                  </div>
                </div>
                {accounts.map((item, index) => {
                  const paddingLeft = 12 + (item.depth_level || 0) * 20;
                  const itemValue =
                    valueKey === 'id' ? String(item.id) : item.account_no;
                  const isSelected = value.includes(itemValue);
                  return (
                    <CommandItem
                      key={`${item.id}-${index}`}
                      value={String(item.id)}
                      onSelect={() => handleSelect(itemValue)}
                      style={{ paddingLeft: `${paddingLeft}px` }}
                      className={cn(
                        'cursor-pointer py-2 transition-colors',
                        item.is_header
                          ? 'bg-muted/30 font-bold hover:bg-muted/50'
                          : 'hover:bg-muted/80',
                      )}
                    >
                      <div
                        className={cn(
                          'mr-2 flex h-4 w-4 items-center justify-center rounded-sm border border-primary',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'opacity-50 [&_svg]:invisible',
                        )}
                      >
                        <Check className={cn('h-3 w-3')} />
                      </div>
                      <div className='flex min-w-0 flex-1 flex-col'>
                        <span
                          className={cn(
                            'truncate font-mono text-sm',
                            item.is_header
                              ? 'font-bold text-gray-900 dark:text-gray-100'
                              : 'font-semibold text-gray-700 dark:text-gray-300',
                          )}
                        >
                          {item.account_no} - {item.name}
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
