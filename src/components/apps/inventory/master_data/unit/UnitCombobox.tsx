'use client';

import { Check, ChevronsUpDown, Loader2, Package } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllUnitByDropdown } from '@/hooks/inventory/master_data/unit/useGetAllUnitByDropdown';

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

interface UnitComboboxProps {
 value: string | number | null;
 onChange: (value: string | number | null) => void;
 disabled?: boolean;
 error?: boolean;
 modal?: boolean;
 placeholder?: string;
 className?: string;
}

export const UnitCombobox: React.FC<UnitComboboxProps> = ({
 value,
 onChange,
 disabled,
 error,
 modal = true,
 placeholder,
 className,
}) => {
 const { t } = useTranslation();
 const [open, setOpen] = useState(false);
 const [search, setSearch] = useState('');

 const { data: units = [], isLoading, refetch } = useGetAllUnitByDropdown();

 const handleOpenSearch = (isOpen: boolean) => {
 setOpen(isOpen);
 if (isOpen) {
 refetch();
 }
 };

 // Normalize value to ensure it's a number or null
 // Normalize value to ensure it's a number or null, handles objects if passed by mistake
 const normalizedValue = useMemo(() => {
 if (value === null || value === undefined) return null;
 if (typeof value === 'object') {
 const obj = value as { id?: string | number; pkid?: string | number };
 return obj.id || obj.pkid || null;
 }
 return value;
 }, [value]);

 // Filter units based on search locally for better responsiveness
 const filteredUnits = useMemo(() => {
 if (!units || !Array.isArray(units)) return [];
 return units.filter((unit: { name: string; code: string }) =>
 search
 ? unit.name.toLowerCase().includes(search.toLowerCase()) ||
 unit.code.toLowerCase().includes(search.toLowerCase())
 : true,
 );
 }, [units, search]);

 const selectedItem = useMemo(() => {
 if (!units || !Array.isArray(units) || normalizedValue === null)
 return null;
 return units.find(
 (item: { id?: string | number; pkid?: string | number }) =>
 (item.id !== undefined &&
 String(item.id) === String(normalizedValue)) ||
 (item.pkid !== undefined &&
 String(item.pkid) === String(normalizedValue)),
 );
 }, [units, normalizedValue]);

 const displayPlaceholder =
 placeholder ||
 t('end_product_unit_placeholder', { defaultValue: 'Select unit' });

 // Debug log to check value and items
 React.useEffect(() => {
 if (normalizedValue && units.length > 0) {
 const found = units.find(
 (item: { id?: string | number; pkid?: string | number }) =>
 String(item.id) === String(normalizedValue) ||
 String(item.pkid) === String(normalizedValue),
 );
 if (!found) {
 // Silently fail or handle error without console.log in production
 }
 }
 }, [normalizedValue, units]);

 return (
 <Popover open={open} onOpenChange={handleOpenSearch} modal={modal}>
 <PopoverTrigger asChild>
 <Button
 variant='outline'
 role='combobox'
 aria-expanded={open}
 className={cn(
 'h-12 w-full justify-between rounded-xl bg-white font-medium text-[var(--font-teks-tebal)] !mt-1.5 shadow-sm transition-all focus:border-[var(--add-save-button)] focus:ring-1 focus:ring-[var(--add-save-button)] dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)]',
 normalizedValue === null && 'text-[var(--font-teks-tipis)]',
 error
 ? 'border-red-500 bg-red-50 focus-visible:ring-red-500 dark:border-red-500 dark:bg-red-950/20'
 : 'border-[var(--garis-tabel-stroke-button)] hover:border-[var(--add-save-button)] focus-visible:border-[var(--add-save-button)] focus-visible:ring-[var(--add-save-button)] dark:border-[var(--garis-tabel-stroke-button)] dark:hover:border-[var(--add-save-button)]',
 className,
 )}
 disabled={disabled}
 >
 <div className='flex items-center gap-2 truncate'>
 <Package className='h-4 w-4 shrink-0 text-[var(--font-teks-tipis)]' />
 <span className='truncate'>
 {selectedItem ? (
 <span className='flex items-center gap-2'>
 <span className='font-mono font-semibold text-[var(--add-save-button)]'>
 {selectedItem.code}
 </span>
 <span className='text-[var(--font-teks-tipis)] dark:text-[var(--font-teks-standar)]'>-</span>
 <span className='text-[var(--font-teks-tebal)]'>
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
 className='w-[--radix-popover-trigger-width] p-0 shadow-md'
 align='start'
 >
 <Command shouldFilter={false}>
 <CommandInput
 placeholder={t('search_unit', { defaultValue: 'Search unit...' })}
 value={search}
 onValueChange={setSearch}
 className='h-12 border-none bg-white px-3 text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] focus:ring-0 dark:bg-[var(--color-background-panel)] dark:text-[var(--font-teks-tebal)] dark:placeholder:text-[var(--font-teks-tipis)]'
 />
 <CommandList className='max-h-[300px] overflow-y-auto'>
 {isLoading ? (
 <div className='flex items-center justify-center p-4 text-sm text-[var(--font-teks-tipis)]'>
 <Loader2 className='mr-2 h-4 w-4 animate-spin' />
 {t('loading', { defaultValue: 'Loading...' })}
 </div>
 ) : filteredUnits.length === 0 ? (
 <CommandEmpty className='p-4 text-sm text-[var(--font-teks-tipis)]'>
 {t('no_unit_found', { defaultValue: 'No unit found' })}
 </CommandEmpty>
 ) : (
 <CommandGroup>
 {filteredUnits.map(
 (
 item: {
 id?: number;
 pkid?: number;
 name: string;
 code: string;
 },
 index: number,
 ) => (
 <CommandItem
 key={`${item.id ?? item.pkid}-${index}`}
 value={String(item.id ?? item.pkid)}
 onSelect={() => {
 const id = item.id ?? item.pkid ?? null;
 onChange(id);
 setOpen(false);
 setSearch('');
 }}
 className='relative flex cursor-pointer items-center justify-between px-3 py-2.5 aria-selected:bg-[var(--add-save-button)]/5 dark:aria-selected:bg-[var(--add-save-button)]/5'
 >
 <div className='relative flex flex-1 items-center justify-between'>
 <div className='flex items-center gap-2'>
 <span className='font-mono font-semibold text-[var(--add-save-button)]'>
 {item.code}
 </span>
 <span className='text-[var(--font-teks-tipis)] dark:text-[var(--font-teks-standar)]'>
 -
 </span>
 <span className='font-medium text-[var(--font-teks-tebal)]'>
 {item.name}
 </span>
 </div>

 {normalizedValue !== null &&
 (String(item.id) === String(normalizedValue) ||
 String(item.pkid) === String(normalizedValue)) && (
 <Check className='h-4 w-4 text-[var(--add-save-button)]' />
 )}
 </div>

 {/* Left Indicator bar */}
 {normalizedValue !== null &&
 (String(item.id) === String(normalizedValue) ||
 String(item.pkid) === String(normalizedValue)) && (
 <div className='absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-[var(--add-save-button)]' />
 )}
 </CommandItem>
 ),
 )}
 </CommandGroup>
 )}
 </CommandList>
 </Command>
 </PopoverContent>
 </Popover>
 );
};
