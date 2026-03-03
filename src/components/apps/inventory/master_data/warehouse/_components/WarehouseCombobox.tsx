'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllWarehouseByDropdown } from '@/hooks/inventory/master_data/warehouse/useGetAllWarehouseByDropdown';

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

import { WarehouseProperty } from '@/helpers/utils/inventory/master_data/warehouse/warehouse';

interface WarehouseWithId extends WarehouseProperty {
 id?: number | string;
}

interface WarehouseComboboxProps {
 value: number | string | null;
 onChange: (value: number | string | null) => void;
 disabled?: boolean;
 modal?: boolean;
 placeholder?: string;
 className?: string;
 error?: boolean;
}

export const WarehouseCombobox: React.FC<WarehouseComboboxProps> = ({
 value,
 onChange,
 disabled,
 modal = true,
 placeholder,
 className,
 error,
}) => {
 const { t } = useTranslation();
 const [open, setOpen] = useState(false);
 const [search, setSearch] = useState('');

 const {
 data: warehouses = [],
 isLoading,
 refetch,
 } = useGetAllWarehouseByDropdown();

 const handleOpenSearch = (isOpen: boolean) => {
 setOpen(isOpen);
 if (isOpen) {
 refetch();
 }
 };

 const filteredWarehouses = useMemo(() => {
 if (!warehouses || !Array.isArray(warehouses)) return [];
 return (warehouses as WarehouseWithId[]).filter((item: WarehouseWithId) =>
 item.name?.toLowerCase().includes(search.toLowerCase()),
 );
 }, [warehouses, search]);

 const selectedItem = useMemo(() => {
 if (!warehouses || !Array.isArray(warehouses) || !value) return null;
 return (warehouses as WarehouseWithId[]).find(
 (item: WarehouseWithId) => Number(item.pkid || item.id) === Number(value),
 );
 }, [warehouses, value]);
 const displayPlaceholder = placeholder || 'Select Warehouse';

 return (
 <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
 <PopoverTrigger asChild>
 <Button
 variant='outline'
 role='combobox'
 aria-expanded={open}
 className={cn(
 'h-11 w-full justify-between rounded-lg border-[var(--garis-tabel-stroke-button)] bg-white font-bold text-[var(--font-teks-tebal)] shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]',
 !value && 'text-[var(--font-teks-tipis)] font-semibold dark:text-[var(--font-teks-tebal)]0',
 error
 ? 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:border-red-500 dark:bg-red-950/20'
 : 'hover:border-[var(--add-save-button)] dark:hover:border-[var(--add-save-button)]',
 className,
 )}
 disabled={disabled}
 >
 <div className='flex items-center gap-2 truncate'>
 <span className='truncate font-medium'>
 {selectedItem ? selectedItem.name : displayPlaceholder}
 </span>
 </div>
 <ChevronsUpDown className='ml-2 h-4 w-4 shrink-0 opacity-50' />
 </Button>
 </PopoverTrigger>
 <PopoverContent
 className='w-[--radix-popover-trigger-width] p-0 shadow-lg'
 align='start'
 >
 <Command shouldFilter={false}>
 <CommandInput
 placeholder={t('search') + ' Warehouse...'}
 value={search}
 onValueChange={setSearch}
 className='h-11 border-none bg-white px-3 text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] focus:ring-0 dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 />
 <CommandList className='max-h-[300px] overflow-y-auto'>
 {isLoading ? (
 <div className='flex items-center justify-center p-4 text-sm text-[var(--font-teks-tipis)]'>
 <Loader2 className='mr-2 h-4 w-4 animate-spin' />
 {t('loading')}
 </div>
 ) : filteredWarehouses.length === 0 ? (
 <CommandEmpty className='p-4 text-sm text-[var(--font-teks-tipis)]'>
 No warehouse found.
 </CommandEmpty>
 ) : (
 <CommandGroup>
 {filteredWarehouses.map((item: WarehouseWithId) => (
 <CommandItem
 key={item.pkid || item.id}
 value={(item.pkid || item.id)?.toString()}
 onSelect={() => {
 onChange(item.pkid || item.id || null);
 setOpen(false);
 setSearch('');
 }}
 className='relative flex cursor-pointer items-center justify-between px-3 py-2 aria-selected:bg-[var(--background-tabel)] dark:aria-selected:bg-[var(--background-tabel)]'
 >
 <span className='font-medium text-[var(--font-teks-tebal)]'>
 {item.name}
 </span>
 {Number(value) === Number(item.pkid || item.id) && (
 <Check className='h-4 w-4 text-[var(--add-save-button)]' />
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
