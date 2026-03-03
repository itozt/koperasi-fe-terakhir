'use client';

import { Check, ChevronsUpDown, MapPin } from 'lucide-react';
import * as React from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllProvinceInIndonesia } from '@/hooks/general_system/location/useGetAllProvinceInIndonesia';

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

interface ProvinceComboboxProps {
  value: string | null;
  onValueChange: (value: string | null, provinceCode?: number) => void;
  error?: boolean;
  disabled?: boolean;
  isIndonesia?: boolean;
  className?: string;
  placeholder?: string;
}

export const ProvinceCombobox: React.FC<ProvinceComboboxProps> = ({
  value,
  onValueChange,
  error = false,
  disabled = false,
  isIndonesia = false,
  className,
  placeholder,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = React.useState(false);
  const { data: provinces, isLoading } = useGetAllProvinceInIndonesia();

  if (!isIndonesia) return null;

  const selectedProvince = provinces?.find(
    (province: { nama_provinsi: string; kode_provinsi: number }) =>
      province.nama_provinsi === value,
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
            'w-full justify-between h-11 font-bold text-stone-900 dark:text-stone-50 border-stone-200 dark:border-stone-800 hover:border-orange-500 focus:ring-orange-500 transition-colors !mt-1 disabled:opacity-100 disabled:text-stone-900 dark:disabled:text-stone-100',
            !value && 'text-stone-400 dark:text-stone-600 font-medium',
            error && 'border-red-500 focus-visible:ring-red-500',
            className,
          )}
        >
          <div className='flex items-center gap-2 overflow-hidden'>
            <MapPin className='h-4 w-4 text-stone-400 shrink-0' />
            <span className='truncate'>
              {selectedProvince?.nama_provinsi ||
                placeholder ||
                t('select_province') ||
                'Select province...'}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent className='w-[--radix-popover-trigger-width] p-0'>
        <Command>
          <CommandInput
            placeholder={t('search_province') || 'Search province...'}
          />
          <CommandList>
            <CommandEmpty>
              {isLoading
                ? t('loading') || 'Loading...'
                : t('no_province_found') || 'No province found.'}
            </CommandEmpty>
            <CommandGroup>
              {provinces?.map(
                (province: {
                  nama_provinsi: string;
                  kode_provinsi: number;
                }) => (
                  <CommandItem
                    key={province.kode_provinsi}
                    value={province.nama_provinsi}
                    onSelect={currentValue => {
                      const selected =
                        currentValue === value ? null : currentValue;
                      const provinceCode = selected
                        ? provinces.find(
                            (p: { nama_provinsi: string }) =>
                              p.nama_provinsi === selected,
                          )?.kode_provinsi
                        : undefined;
                      onValueChange(selected, provinceCode);
                      setOpen(false);
                    }}
                  >
                    <Check
                      className={cn(
                        'mr-2 h-4 w-4',
                        value === province.nama_provinsi
                          ? 'opacity-100'
                          : 'opacity-0',
                      )}
                    />
                    {province.nama_provinsi}
                  </CommandItem>
                ),
              )}
            </CommandGroup>
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
