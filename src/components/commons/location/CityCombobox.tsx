'use client';

import { Building2, Check, ChevronsUpDown } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllCityByProvince } from '@/hooks/general_system/location/useGetAllCityByProvince';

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

interface CityComboboxProps {
  value: string | null;
  onValueChange: (value: string | null) => void;
  provinceCode: number | null;
  error?: boolean;
  disabled?: boolean;
  isIndonesia?: boolean;
  className?: string;
  placeholder?: string;
}

export const CityCombobox: React.FC<CityComboboxProps> = ({
  value,
  onValueChange,
  provinceCode,
  error = false,
  disabled = false,
  isIndonesia = false,
  className,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const { data: cities, isLoading } = useGetAllCityByProvince(
    provinceCode ?? 0,
    isIndonesia && !!provinceCode,
  );

  if (!isIndonesia) return null;

  const selectedCity = cities?.find(
    (city: { nama_kota: string }) => city.nama_kota === value,
  );

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          disabled={disabled || !provinceCode}
          className={cn(
            'w-full justify-between h-11 font-bold text-stone-900 dark:text-stone-50 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors !mt-1 disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100',
            !value && 'text-stone-400 dark:text-stone-600 font-medium',
            error && 'border-red-500 focus-visible:ring-red-500',
            className,
          )}
        >
          <div className='flex items-center gap-2 overflow-hidden'>
            <Building2 className='h-4 w-4 text-stone-400 shrink-0' />
            <span className='truncate'>
              {selectedCity?.nama_kota ||
                placeholder ||
                t('select_city') ||
                'Select city...'}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
        <Command>
          <CommandInput placeholder={t('search_city') || 'Search city...'} />
          <CommandList>
            <CommandEmpty>
              {isLoading
                ? t('loading') || 'Loading...'
                : !provinceCode
                  ? t('select_province_first') || 'Select province first'
                  : t('no_city_found') || 'No city found.'}
            </CommandEmpty>
            <CommandGroup>
              {cities?.map((city: { nama_kota: string }) => (
                <CommandItem
                  key={city.nama_kota}
                  value={city.nama_kota}
                  onSelect={currentValue => {
                    onValueChange(currentValue === value ? null : currentValue);
                    setOpen(false);
                  }}
                >
                  <Check
                    className={cn(
                      'mr-2 h-4 w-4',
                      value === city.nama_kota ? 'opacity-100' : 'opacity-0',
                    )}
                  />
                  {city.nama_kota}
                </CommandItem>
              ))}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
