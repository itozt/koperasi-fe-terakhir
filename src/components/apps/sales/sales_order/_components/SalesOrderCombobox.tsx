'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils';
import { useGetEligibleSalesOrders } from '@/hooks/account_receivable/sales_invoice/useGetEligibleSalesOrders';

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

import { SalesOrder } from '@/helpers/utils/account_receivable/sales_invoice';

interface SalesOrderComboboxProps {
  value?: number | string | null;
  onChange: (value: string | number, item?: SalesOrder) => void;
  disabled?: boolean;
  error?: boolean;
  className?: string;
  placeholder?: string;
  modal?: boolean;
}

export function SalesOrderCombobox({
  value,
  onChange,
  disabled = false,
  error = false,
  className,
  placeholder = 'Select Sales Order',
  modal = false,
}: SalesOrderComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState('');
  const { data: salesOrders, isLoading, refetch } = useGetEligibleSalesOrders();

  React.useEffect(() => {
    if (open) {
      refetch();
    }
  }, [open, refetch]);

  const filteredItems = React.useMemo(() => {
    if (!salesOrders || !Array.isArray(salesOrders)) return [];
    if (!search) return salesOrders;
    return salesOrders.filter((item: SalesOrder) =>
      item.code.toLowerCase().includes(search.toLowerCase()),
    );
  }, [salesOrders, search]);

  const selectedItem = React.useMemo(() => {
    if (!salesOrders || !Array.isArray(salesOrders) || !value) return null;
    return salesOrders.find(
      (item: SalesOrder) => Number(item.pkid) === Number(value),
    );
  }, [salesOrders, value]);

  return (
    <Popover open={open} onOpenChange={setOpen} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          disabled={disabled || isLoading}
          className={cn(
            'w-full justify-between rounded-lg border-stone-300 px-3 font-normal text-stone-900 transition-colors hover:bg-stone-50 hover:text-stone-900 disabled:cursor-not-allowed disabled:opacity-100 disabled:bg-stone-50 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100',
            error && 'border-red-500 focus-visible:ring-red-500',
            !value && 'text-stone-500',
            // If value is selected, make it bold
            value && 'font-bold',
            className,
          )}
        >
          {isLoading ? (
            <span className='flex items-center gap-2 text-stone-500'>
              <Loader2 className='h-4 w-4 animate-spin' />
              Loading...
            </span>
          ) : selectedItem ? (
            selectedItem.code
          ) : (
            <span className='text-stone-500 font-normal'>{placeholder}</span>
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
            placeholder='Search Sales Order...'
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
                <CommandEmpty>No sales order found.</CommandEmpty>
                <CommandGroup>
                  {filteredItems.map((item: SalesOrder) => (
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
                        <span className='text-xs text-stone-500'>
                          {item.customer_name}
                        </span>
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
