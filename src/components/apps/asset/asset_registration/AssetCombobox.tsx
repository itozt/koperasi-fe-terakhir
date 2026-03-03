'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAssetForDropdown } from '@/hooks/fixed_asset/asset_registration/useGetAssetForDropdown';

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

interface AssetDropdownInfo {
  id: number;
  name: string;
  code_of_asset: string;
  type_of_asset: string;
  department?: string;
}

interface AssetComboboxProps {
  value: number | string | null;
  onChange: (value: number | string | null) => void;
  onSelectFull?: (asset: AssetDropdownInfo) => void;
  mode?:
    | 'all'
    | 'eligibleAsset'
    | 'eligibleTransfer'
    | 'eligibleRevaluation'
    | 'eligibleStockTake';
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  popoverClassName?: string;
  error?: boolean;
}

export const AssetCombobox: React.FC<AssetComboboxProps> = ({
  value,
  onChange,
  onSelectFull,
  mode = 'all',
  disabled,
  modal = true,
  placeholder,
  className,
  popoverClassName,
  error,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');

  const {
    data: assets = [],
    isLoading,
    refetch,
  } = useGetAssetForDropdown({
    filter:
      mode === 'eligibleAsset'
        ? 'eligible_for_disposal'
        : mode === 'eligibleTransfer'
          ? 'eligible_for_transfer'
          : mode === 'eligibleRevaluation'
            ? 'eligible_for_revaluation'
            : mode === 'eligibleStockTake'
              ? 'eligible_for_stock_take'
              : undefined,
  });

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  const filteredAssets = useMemo(() => {
    if (!assets || !Array.isArray(assets)) return [];
    return assets.filter(
      (item: AssetDropdownInfo) =>
        item.name?.toLowerCase().includes(search.toLowerCase()) ||
        item.code_of_asset?.toLowerCase().includes(search.toLowerCase()),
    );
  }, [assets, search]);

  const selectedItem = useMemo(() => {
    if (!assets || !Array.isArray(assets) || !value) return null;
    return assets.find(
      (item: AssetDropdownInfo) => String(item.id) === String(value),
    );
  }, [assets, value]);

  const displayPlaceholder = placeholder || t('select_asset');

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'h-11 w-full justify-between rounded-lg bg-white font-medium text-stone-900 shadow-sm transition-all focus:border-orange-500 focus:ring-1 focus:ring-orange-500 dark:bg-stone-950 dark:text-stone-50',
            !value && 'text-stone-400 font-semibold dark:text-stone-500',
            error
              ? 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:border-red-500 dark:bg-red-950/20'
              : 'border-stone-300 hover:border-orange-500 dark:border-stone-700 dark:hover:border-orange-500',
            className,
          )}
          disabled={disabled}
        >
          <div className='flex items-center gap-2 truncate'>
            <span className='truncate'>
              {selectedItem ? (
                <span className='flex items-center gap-2'>
                  <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
                    {selectedItem.code_of_asset}
                  </span>
                  <span className='text-stone-300 dark:text-stone-600'>-</span>
                  <span className='text-stone-900 dark:text-stone-50'>
                    {selectedItem.name}
                  </span>
                </span>
              ) : (
                displayPlaceholder
              )}
            </span>
          </div>
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-[--radix-popover-trigger-width] p-0 shadow-lg',
          popoverClassName,
        )}
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder={t('search_asset')}
            value={search}
            onValueChange={setSearch}
            className='h-11 border-none bg-white px-3 text-stone-900 placeholder:text-stone-400 focus:ring-0 dark:bg-stone-950 dark:text-stone-50 dark:placeholder:text-stone-500'
          />
          <CommandList className='max-h-[300px] overflow-y-auto'>
            {isLoading ? (
              <div className='flex items-center justify-center p-4 text-sm text-stone-500'>
                <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                {t('loading')}
              </div>
            ) : filteredAssets.length === 0 ? (
              <CommandEmpty className='p-4 text-sm text-stone-500'>
                {t('no_asset_found')}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {filteredAssets.map((item: AssetDropdownInfo) => (
                  <CommandItem
                    key={item.id}
                    value={String(item.id)}
                    onSelect={() => {
                      onChange(item.id);
                      onSelectFull?.(item);
                      setOpen(false);
                      setSearch('');
                    }}
                    className='relative flex cursor-pointer items-center justify-between px-3 py-2 aria-selected:bg-stone-100 dark:aria-selected:bg-stone-800'
                  >
                    <div className='relative flex flex-1 items-center justify-between'>
                      <div className='flex flex-col'>
                        <div className='flex items-center gap-2'>
                          <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
                            {item.code_of_asset}
                          </span>
                          <span className='text-stone-300 dark:text-stone-700'>
                            -
                          </span>
                          <span className='font-medium text-stone-900 dark:text-stone-50'>
                            {item.name}
                          </span>
                        </div>
                        <span className='text-xs text-stone-500 dark:text-stone-400'>
                          {item.type_of_asset}
                          {item.department && ` • ${item.department}`}
                        </span>
                      </div>
                      {String(value) === String(item.id) && (
                        <Check className='h-4 w-4 text-orange-600 dark:text-orange-400' />
                      )}
                    </div>
                    {String(value) === String(item.id) && (
                      <div className='absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-orange-500' />
                    )}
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
