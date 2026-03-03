'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { useGetEligiblePurchaseRequest } from '@/hooks/purchasing/purchase_order/useGetEligiblePurchaseRequest';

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

interface PurchaseRequestDropdownItem {
  pkid: number | string;
  code: string;
  name?: string;
}

interface EligiblePurchaseRequestComboboxProps {
  value?: number | string | null;
  onChange: (
    value: string | number,
    item?: PurchaseRequestDropdownItem,
  ) => void;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  placeholder?: string;
  modal?: boolean;
  selectedCode?: string | null;
}

export function EligiblePurchaseRequestCombobox({
  value,
  onChange,
  disabled = false,
  error = false,
  className,
  placeholder = 'Select Purchase Request',
  modal = false,
  selectedCode,
}: EligiblePurchaseRequestComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const {
    data: purchaseRequests,
    isLoading,
    refetch,
  } = useGetEligiblePurchaseRequest();

  React.useEffect(() => {
    if (open) {
      refetch();
    }
  }, [open, refetch]);

  const filteredItems = React.useMemo(() => {
    if (!purchaseRequests) return [];
    if (!search) return purchaseRequests;
    return purchaseRequests.filter(
      (item: PurchaseRequestDropdownItem) =>
        item.code.toLowerCase().includes(search.toLowerCase()) ||
        (item.name && item.name.toLowerCase().includes(search.toLowerCase())),
    );
  }, [purchaseRequests, search]);

  const selectedItem = purchaseRequests?.find(
    (item: PurchaseRequestDropdownItem) => Number(item.pkid) === Number(value),
  );

  // If we have a value but it's not in the list (e.g. existing PR on Edit), use selectedCode
  const displayLabel = selectedItem
    ? selectedItem.code
    : value && selectedCode
      ? selectedCode
      : null;

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetch();
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          disabled={disabled || isLoading}
          className={cn(
            'w-full justify-between rounded-lg border-stone-300 px-3 font-normal text-stone-900 transition-colors hover:bg-stone-50 hover:text-stone-900 disabled:bg-stone-50 disabled:opacity-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100',
            error && 'border-red-500 focus-visible:ring-red-500',
            !value && 'text-stone-500',
            value && 'font-bold',
            className,
          )}
        >
          {isLoading ? (
            <span className='flex items-center gap-2 text-stone-500'>
              <Loader2 className='h-4 w-4 animate-spin' />
              Loading...
            </span>
          ) : displayLabel ? (
            displayLabel
          ) : (
            <span className='font-normal text-stone-500'>{placeholder}</span>
          )}
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className='w-[--radix-popover-trigger-width] p-0'
        align='start'
      >
        <Command shouldFilter={false}>
          <CommandInput
            placeholder='Search Purchase Request...'
            value={search}
            onValueChange={setSearch}
            className='h-9'
          />
          <CommandList>
            {isLoading ? (
              <div className='flex items-center justify-center py-6'>
                <Loader2 className='h-6 w-6 animate-spin text-stone-400' />
              </div>
            ) : (
              <>
                <CommandEmpty>No eligible purchase request found.</CommandEmpty>
                <CommandGroup>
                  {filteredItems.map((item: PurchaseRequestDropdownItem) => (
                    <CommandItem
                      key={item.pkid}
                      value={item.pkid.toString()}
                      onSelect={() => {
                        onChange(item.pkid, item);
                        setOpen(false);
                      }}
                      className='cursor-pointer'
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4',
                          Number(value) === Number(item.pkid)
                            ? 'opacity-100'
                            : 'opacity-0',
                        )}
                      />
                      <div className='flex flex-col'>
                        <span className='font-medium'>{item.code}</span>
                        {item.name && (
                          <span className='text-xs text-stone-500'>
                            {item.name}
                          </span>
                        )}
                      </div>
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
}
