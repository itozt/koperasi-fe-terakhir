'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllEmployee } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useGetSupplierForDropdown } from '@/hooks/purchasing/supplier/useGetSupplierForDropdown';
import { useGetCustomerForDropdown } from '@/hooks/sales/customer/useGetCustomerForDropdown';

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

interface SubsidiaryComboboxProps {
  type: 'CUSTOMER' | 'SUPPLIER' | 'EMPLOYEE';
  value: number | null;
  onChange: (value: number | null) => void;
  disabled?: boolean;
  modal?: boolean;
  placeholder?: string;
  className?: string;
  dropdownClassName?: string;
}

export const SubsidiaryCombobox: React.FC<SubsidiaryComboboxProps> = ({
  type,
  value,
  onChange,
  disabled,
  modal = true,
  placeholder,
  className,
  dropdownClassName,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  // const [debouncedSearch] = useDebounce(search, 300); // Future use when hooks support search

  // Fetch all data
  // Note: Optimally these hooks should support 'enabled' flag to avoid fetching all 3
  // But current hooks don't seem to expose it easily or we rely on caching.
  const {
    data: customers = [],
    isLoading: loadingCustomers,
    refetch: refetchCustomers,
  } = useGetCustomerForDropdown();
  const {
    data: suppliers = [],
    isLoading: loadingSuppliers,
    refetch: refetchSuppliers,
  } = useGetSupplierForDropdown();
  const { data: employeesData, isLoading: loadingEmployees } =
    useGetAllEmployee();

  const handleOpenSearch = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      refetchCustomers();
      refetchSuppliers();
      // Employee uses mock data, no refetch available
    }
  };

  const { items, isLoading } = useMemo(() => {
    switch (type) {
      case 'CUSTOMER':
        return { items: customers, isLoading: loadingCustomers };
      case 'SUPPLIER':
        return { items: suppliers, isLoading: loadingSuppliers };
      case 'EMPLOYEE':
        return {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          items: (employeesData as any)?.data || [],
          isLoading: loadingEmployees,
        };
      default:
        return { items: [], isLoading: false };
    }
  }, [
    type,
    customers,
    loadingCustomers,
    suppliers,
    loadingSuppliers,
    employeesData,
    loadingEmployees,
  ]);

  const selectedItem = useMemo(() => {
    if (!items || !Array.isArray(items) || !value) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    return items.find((item: any) => (item.pkid || item.id) === value);
  }, [items, value]);

  const displayPlaceholder =
    placeholder ||
    (type === 'CUSTOMER'
      ? t('select_customer')
      : type === 'SUPPLIER'
        ? t('select_supplier')
        : t('select_employee'));

  return (
    <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
      <PopoverTrigger asChild>
        <Button
          variant='outline'
          role='combobox'
          aria-expanded={open}
          className={cn(
            'flex h-11 w-full items-center justify-between whitespace-nowrap rounded-md border border-stone-300 bg-transparent px-3 py-2 text-sm shadow-sm ring-offset-background placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 [&>span]:line-clamp-1 dark:border-stone-600 dark:bg-stone-900',
            !value && 'text-muted-foreground',
            className,
          )}
          disabled={disabled}
        >
          {selectedItem ? (
            <span className='truncate font-bold text-gray-900 dark:text-gray-100'>
              {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
              {(selectedItem as any).name || (selectedItem as any).code}
            </span>
          ) : (
            <span className='font-medium text-stone-500'>
              {displayPlaceholder}
            </span>
          )}
          <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className={cn(
          'w-[--radix-popover-trigger-width] border-2 p-0 shadow-lg',
          dropdownClassName,
        )}
        align='start'
      >
        <Command>
          <CommandInput
            placeholder={t('search') + '...'}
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
            ) : items.length === 0 ? (
              <CommandEmpty className='py-8 text-center font-medium'>
                {t('no_data_found')}
              </CommandEmpty>
            ) : (
              <CommandGroup>
                {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                {items.map((item: any, index: number) => {
                  const id = item.pkid || item.id;
                  const label = item.name || item.code;
                  return (
                    <CommandItem
                      key={`${id}-${index}`}
                      value={String(label)} // Command searching uses value
                      onSelect={() => {
                        onChange(Number(id));
                        setOpen(false);
                      }}
                      className={cn(
                        'cursor-pointer py-3 transition-colors hover:bg-muted/80',
                      )}
                    >
                      <Check
                        className={cn(
                          'mr-2 h-4 w-4 shrink-0',
                          value === id ? 'opacity-100' : 'opacity-0',
                        )}
                      />
                      <span className='font-semibold text-gray-700 dark:text-gray-300'>
                        {label}
                      </span>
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
