'use client';

import { format, isValid, parse, startOfDay } from 'date-fns';
import { CalendarIcon, X } from 'lucide-react';
import * as React from 'react';

import { cn } from '@/lib/utils'; // Assuming cn exists

import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

function formatDate(date: Date | undefined | null) {
  if (!date || !isValid(date)) {
    return '';
  }
  return format(date, 'dd MMMM yyyy');
}

interface DatePickerInputProps {
  value?: Date | null;
  onChange: (date: Date | null) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  popoverClassName?: string;
  modal?: boolean;
  error?: string;
}

export function DatePickerInput({
  value,
  onChange,
  placeholder = 'Select date',
  className,
  disabled,
  popoverClassName,
  modal = true,
  error,
}: DatePickerInputProps) {
  const [open, setOpen] = React.useState(false);

  // Initialize internal state from props
  const [inputValue, setInputValue] = React.useState(
    value ? formatDate(value) : '',
  );
  const [month, setMonth] = React.useState<Date | undefined>(
    value || new Date(),
  );

  // Sync internal state with prop changes
  React.useEffect(() => {
    if (value) {
      setInputValue(formatDate(value));
      setMonth(value);
    } else {
      setInputValue('');
    }
  }, [value]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVal = e.target.value;
    setInputValue(newVal);

    if (newVal === '') {
      onChange(null);
      return;
    }

    // Try multiple formats for parsing
    const formats = [
      'dd/MM/yyyy',
      'yyyy-MM-dd',
      'dd MMMM yyyy',
      'MMMM dd, yyyy',
    ];
    let parsedDate: Date | null = null;

    for (const fmt of formats) {
      const p = parse(newVal, fmt, new Date());
      if (isValid(p)) {
        parsedDate = p;
        break;
      }
    }

    if (parsedDate) {
      setMonth(parsedDate);
      onChange(parsedDate);
    }
  };

  const handleDateSelect = React.useCallback(
    (date: Date | undefined) => {
      if (date) {
        onChange(date);
        setInputValue(formatDate(date));
        setOpen(false);
      }
    },
    [onChange],
  );

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
    setInputValue('');
    setOpen(false);
  };

  const handleToday = () => {
    const today = startOfDay(new Date());
    onChange(today);
    setInputValue(formatDate(today));
    setMonth(today);
    setOpen(false);
  };

  return (
    <div className={cn('group w-full', className)}>
      <div className='relative'>
        <Input
          value={inputValue}
          placeholder={placeholder}
          className={cn(
            'h-9 bg-white pr-16 text-xs transition-all duration-200 border-stone-300 dark:bg-stone-950 dark:text-stone-200 dark:border-stone-800 placeholder:text-stone-400 focus-visible:ring-1 focus-visible:ring-orange-500 focus-visible:border-orange-500 dark:focus-visible:ring-orange-600 dark:focus-visible:border-orange-600',
            error &&
              'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
          )}
          onChange={handleInputChange}
          onKeyDown={e => {
            if (e.key === 'ArrowDown') {
              e.preventDefault();
              setOpen(true);
            }
          }}
          disabled={disabled}
        />
        <div className='absolute right-1 top-1/2 flex -translate-y-1/2 items-center gap-0.5'>
          {inputValue && !disabled && (
            <Button
              variant='ghost'
              size='icon'
              className='h-7 w-7 text-stone-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors'
              onClick={handleClear}
            >
              <X className='h-3.5 w-3.5' />
            </Button>
          )}
          <Popover open={open} onOpenChange={setOpen} modal={modal}>
            <PopoverTrigger asChild>
              <Button
                variant='ghost'
                size='icon'
                disabled={disabled}
                className={cn(
                  'h-7 w-7 text-stone-500 transition-colors hover:bg-stone-100 hover:text-orange-600 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-orange-400',
                  open &&
                    'text-orange-600 bg-stone-100 dark:bg-stone-800 dark:text-orange-400',
                )}
              >
                <CalendarIcon className='h-4 w-4' />
                <span className='sr-only'>Open calendar</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className={cn(
                'w-auto p-0 border border-stone-200 dark:border-stone-800 bg-white dark:bg-stone-950 shadow-2xl rounded-xl z-[9999] animate-in fade-in-0 zoom-in-95 duration-200',
                popoverClassName,
              )}
              align='end'
              sideOffset={8}
              avoidCollisions={true}
            >
              <div className='flex flex-col'>
                <div className='p-1'>
                  <Calendar
                    mode='single'
                    selected={value || undefined}
                    month={month}
                    onMonthChange={setMonth}
                    onSelect={handleDateSelect}
                    defaultMonth={value || new Date()}
                    captionLayout='dropdown'
                    fromYear={1900}
                    toYear={2100}
                    className='rounded-lg border-0'
                  />
                </div>
                <div className='border-t border-stone-100 dark:border-stone-800 p-2'>
                  <Button
                    variant='ghost'
                    size='sm'
                    className='w-full text-xs font-medium text-orange-600 hover:text-orange-700 hover:bg-orange-50 dark:text-orange-400 dark:hover:bg-orange-900/20'
                    onClick={handleToday}
                  >
                    Select Today
                  </Button>
                </div>
              </div>
            </PopoverContent>
          </Popover>
        </div>
      </div>

      {error && (
        <p className='text-[10px] font-medium text-red-500 mt-1 ml-0.5 animate-in fade-in slide-in-from-top-1 duration-200'>
          {error}
        </p>
      )}
    </div>
  );
}
