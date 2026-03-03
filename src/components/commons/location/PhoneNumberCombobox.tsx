'use client';

import { Check, ChevronsUpDown, Phone } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';

import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

import { countriesCode } from '@/constant/countries-code';

interface PhoneNumberComboboxProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  error?: boolean;
  className?: string;
}

export const PhoneNumberCombobox: React.FC<PhoneNumberComboboxProps> = ({
  value,
  onChange,
  placeholder = '81234567890',
  disabled = false,
  error = false,
  className,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);

  // Parse country code and number from value
  const getCountryCodeFromValue = () => {
    const indonesia =
      countriesCode.find(c => c.value === '+62') || countriesCode[0];
    if (!value) return indonesia;

    // Find matching country code
    const matchedCountry = countriesCode.find(country =>
      value.startsWith(country.value),
    );

    return matchedCountry || indonesia;
  };

  const selectedCountry = getCountryCodeFromValue();
  const phoneNumber = value.replace(selectedCountry.value + '-', '');

  const handleCountryChange = (countryValue: string) => {
    const country = countriesCode.find(c => c.value === countryValue);
    if (country) {
      // Keep existing phone number, just change country code
      onChange(`${country.value}-${phoneNumber}`);
      setOpen(false);
    }
  };

  const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Only allow digits
    const digits = e.target.value.replace(/[^0-9]/g, '');
    // Limit to 15 digits
    const truncated = digits.slice(0, 15);
    onChange(`${selectedCountry.value}-${truncated}`);
  };

  return (
    <div className='flex gap-2'>
      {/* Country Code Combobox */}
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <Button
            variant='outline'
            role='combobox'
            aria-expanded={open}
            disabled={disabled}
            className={cn(
              'w-[140px] justify-between h-11 font-bold text-stone-900 dark:text-stone-50 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors !mt-0 disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100',
              error && 'border-red-500 focus-visible:ring-red-500',
              className,
            )}
          >
            <div className='flex items-center gap-2 overflow-hidden'>
              <Phone className='h-4 w-4 text-stone-400 flex-shrink-0' />
              <span className='truncate font-mono text-sm font-bold'>
                {selectedCountry.value}
              </span>
            </div>
            <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
          </Button>
        </PopoverTrigger>
        <PopoverContent className='w-[280px] p-0' align='start'>
          <Command>
            <CommandInput
              placeholder={t('search_country') || 'Search country...'}
            />
            <CommandList>
              <CommandEmpty>
                {t('no_country_found') || 'No country found.'}
              </CommandEmpty>
              <CommandGroup>
                {countriesCode.map(country => (
                  <CommandItem
                    key={country.code}
                    value={`${country.label} ${country.value}`}
                    onSelect={() => handleCountryChange(country.value)}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        selectedCountry.value === country.value
                          ? 'opacity-100'
                          : 'opacity-0',
                      )}
                    />
                    <span className='font-mono text-sm mr-2 text-stone-600 dark:text-stone-400'>
                      {country.value}
                    </span>
                    <span className='text-sm truncate'>{country.label}</span>
                  </CommandItem>
                ))}
              </CommandGroup>
            </CommandList>
          </Command>
        </PopoverContent>
      </Popover>

      {/* Phone Number Input */}
      <Input
        type='tel'
        placeholder={placeholder}
        value={phoneNumber}
        onChange={handlePhoneNumberChange}
        disabled={disabled}
        className={cn(
          'flex-1 h-11 font-mono font-bold text-stone-900 placeholder:text-stone-400 dark:text-stone-50 dark:placeholder:text-stone-600 border-stone-200 dark:border-stone-800 focus-visible:ring-orange-500 disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100',
          error &&
            'border-red-500 focus-visible:ring-red-500 bg-red-50 dark:bg-red-900/10',
        )}
      />
    </div>
  );
};
