'use client';

import { Check, ChevronsUpDown, Loader2, Paperclip } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from 'use-debounce';

import { cn } from '@/lib/utils';
import { useGetAllJournalVouchers } from '@/hooks/general_ledger/new/journal/useGetAllJournalVouchers';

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

interface JournalComboboxProps {
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
}

export const JournalCombobox: React.FC<JournalComboboxProps> = ({
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [debouncedSearch] = useDebounce(search, 500);

  const {
    data: response,
    isLoading,
    refetch,
  } = useGetAllJournalVouchers({
    search: debouncedSearch,
    per_page: 20, // Limit results for dropdown
  });

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const journals = React.useMemo(() => response?.data || [], [response]);
  const selectedItem = React.useMemo(() => {
    if (!journals || !Array.isArray(journals) || !value) return null;
    return journals.find(item => item.id === value);
  }, [journals, value]);

  // If selected item is not in the current list (e.g. initial load), we might need to fetch it separately
  // or rely on parent to provide the display name.
  // For now, simple implementation assuming user searches for what they want.

  const displayPlaceholder = placeholder || t('select_journal');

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
              ? `${selectedItem.transaction_number} ${selectedItem.description ? `(${selectedItem.description})` : ''}`
              : displayPlaceholder}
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
            placeholder={t('search_journal_code_or_description')}
            value={search}
            onValueChange={setSearch}
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : journals.length === 0 ? (
              <CommandEmpty>{t('no_journal_found')}</CommandEmpty>
            ) : (
              <CommandGroup>
                {journals.map(item => (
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
                        'mr-2 h-4 w-4 shrink-0',
                        value === item.id ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    <div className='flex w-full flex-col gap-1'>
                      <div className='flex items-center justify-between'>
                        <span className='font-medium'>
                          {item.transaction_number}
                        </span>
                        <span className='text-xs text-stone-500'>
                          {new Date(item.trans_date).toLocaleDateString(
                            'id-ID',
                          )}
                        </span>
                      </div>

                      {item.description && (
                        <p className='truncate text-xs text-stone-500'>
                          {item.description}
                        </p>
                      )}

                      <div className='flex items-center justify-between text-xs text-stone-400'>
                        <span className='font-mono'>
                          {new Intl.NumberFormat('id-ID', {
                            style: 'currency',
                            currency: 'IDR',
                            maximumFractionDigits: 0,
                          }).format(Number(item.total_amount))}
                        </span>
                        <div className='flex items-center gap-2'>
                          <span title={t('details_count')}>
                            {item.details.length} Line(s)
                          </span>
                          {item.documents && item.documents.length > 0 && (
                            <span
                              className='flex items-center gap-1'
                              title={t('uploaded_documents')}
                            >
                              <Paperclip className='h-3 w-3' />
                              {item.documents.length}
                            </span>
                          )}
                        </div>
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
