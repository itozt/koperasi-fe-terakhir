'use client';

import { Check, ChevronsUpDown, Loader2 } from 'lucide-react';
import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { cn } from '@/lib/utils';
import { useGetAllItemForDropdown } from '@/hooks/inventory/items/item/useGetAllItemForDropdown';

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

import { ItemDropdownProperty } from '@/helpers/utils/inventory/item/item';

interface ItemDropdownWithId extends ItemDropdownProperty {
 id?: number | string;
}

interface ItemComboboxProps {
 value: number | string | null;
 onChange: (
 value: number | string | null,
 item?: ItemDropdownProperty,
 ) => void;
 disabled?: boolean;
 modal?: boolean;
 placeholder?: string;
 className?: string;
 error?: boolean;
}

export const ItemCombobox: React.FC<ItemComboboxProps> = ({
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

 const { data: items = [], isLoading, refetch } = useGetAllItemForDropdown();

 const handleOpenSearch = (isOpen: boolean) => {
 setOpen(isOpen);
 if (isOpen) {
 refetch();
 }
 };

 const filteredItems = useMemo(() => {
 if (!items || !Array.isArray(items)) return [];
 return (items as ItemDropdownWithId[]).filter(
 (item: ItemDropdownWithId) =>
 item.name?.toLowerCase().includes(search.toLowerCase()) ||
 item.code?.toLowerCase().includes(search.toLowerCase()),
 );
 }, [items, search]);

 const selectedItem = useMemo(() => {
 if (!items || !Array.isArray(items) || !value) return null;
 return (items as ItemDropdownWithId[]).find(
 (item: ItemDropdownWithId) =>
 Number(item.pkid || item.id) === Number(value),
 );
 }, [items, value]);
 const displayPlaceholder = placeholder || 'Select Item';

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
 {selectedItem ? (
 <span className='flex items-center gap-2'>
 <span className='font-mono font-bold text-[var(--add-save-button)]'>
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
 className='w-[--radix-popover-trigger-width] p-0 shadow-lg'
 align='start'
 >
 <Command shouldFilter={false}>
 <CommandInput
 placeholder={t('search') + ' Item...'}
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
 ) : filteredItems.length === 0 ? (
 <CommandEmpty className='p-4 text-sm text-[var(--font-teks-tipis)]'>
 No item found.
 </CommandEmpty>
 ) : (
 <CommandGroup>
 {filteredItems.map((item: ItemDropdownWithId) => (
 <CommandItem
 key={item.pkid || item.id}
 value={(item.pkid || item.id)?.toString()}
 onSelect={() => {
 onChange(item.pkid || item.id || null, item);
 setOpen(false);
 setSearch('');
 }}
 className='relative flex cursor-pointer items-center justify-between px-3 py-2 aria-selected:bg-[var(--background-tabel)] dark:aria-selected:bg-[var(--background-tabel)]'
 >
 <div className='relative flex flex-1 items-center justify-between'>
 <div className='flex flex-col'>
 <div className='flex items-center gap-2'>
 <span className='font-mono font-bold text-[var(--add-save-button)]'>
 {item.code}
 </span>
 <span className='text-[var(--font-teks-tipis)] dark:text-[var(--font-teks-standar)]'>
 -
 </span>
 <span className='font-medium text-[var(--font-teks-tebal)]'>
 {item.name}
 </span>
 </div>
 {item.selling_price && (
 <div className='mt-0.5 text-xs text-[var(--font-teks-tipis)]'>
 Price:{''}
 {Number(item.selling_price).toLocaleString('id-ID')}
 </div>
 )}
 </div>

 {Number(value) === Number(item.pkid || item.id) && (
 <Check className='h-4 w-4 text-[var(--add-save-button)]' />
 )}
 </div>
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
