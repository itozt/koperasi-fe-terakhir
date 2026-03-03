'use client';

import { Check, ChevronsUpDown, Globe } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllCountry } from '@/hooks/general_system/location/useGetAllCountry';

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

interface CountryComboboxProps {
  value: string | null;
  onValueChange: (value: string | null) => void;
  error?: boolean;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

export const CountryCombobox: React.FC<CountryComboboxProps> = ({
  value,
  onValueChange,
  error = false,
  disabled = false,
  className,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const { data: countries, isLoading } = useGetAllCountry();

  const selectedCountry = countries?.find(
    (country: { country: string }) => country.country === value,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          disabled={disabled}
          className={cn(
            'w-full justify-between h-11 font-bold text-stone-900 dark:text-stone-50 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors !mt-0 disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100',
            !value && 'text-stone-400 dark:text-stone-600 font-medium',
            error && 'border-red-500 focus-visible:ring-red-500',
            className,
          )}
        >
          <div className='flex items-center gap-2 overflow-hidden'>
            <Globe className='h-4 w-4 text-stone-400 shrink-0' />
            <span className='truncate'>
              {selectedCountry?.country ||
                placeholder ||
                t('select_country') ||
                'Select country...'}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
        <Command>
          <CommandInput
            placeholder={t('search_country') || 'Search country...'}
          />
          <CommandList>
            <CommandEmpty>
              {isLoading
                ? t('loading') || 'Loading...'
                : t('no_country_found') || 'No country found.'}
            </CommandEmpty>
            <CommandGroup>
              {countries?.map((country: { country: string }) => (
                <CommandItem
                  key={country.country}
                  value={country.country}
                  onSelect={currentValue => {
                    onValueChange(currentValue === value ? null : currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === country.country ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {country.country}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
