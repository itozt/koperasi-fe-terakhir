'use client';

import React from 'react';
import { NumericFormat } from 'react-number-format';

import { cn } from '@/lib/utils';

interface CurrencyInputProps {
  value: number;
  onChange: (value: number) => void;
  disabled?: boolean;
  placeholder?: string;
  className?: string;
  prefix?: string;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  isError?: boolean;
}

export const CurrencyInput = React.forwardRef<
  HTMLInputElement,
  CurrencyInputProps
>(
  (
    {
      value,
      onChange,
      disabled,
      placeholder,
      className,
      prefix = 'Rp ',
      onFocus,
      isError,
    },
    ref,
  ) => {
    return (
      <div className='relative'>
        <span className='absolute left-2 top-1/2 -translate-y-1/2 text-stone-500 text-xs font-medium pointer-events-none z-10'>
          {prefix}
        </span>
        <NumericFormat
          getInputRef={ref}
          value={value}
          onValueChange={values => {
            onChange(values.floatValue || 0);
          }}
          thousandSeparator='.'
          decimalSeparator=','
          decimalScale={0}
          allowNegative={false}
          disabled={disabled}
          placeholder={placeholder || '0'}
          onFocus={e => {
            e.target.select();
            onFocus?.(e);
          }}
          className={cn(
            'flex h-9 w-full rounded-md border border-input bg-background pl-8 pr-2 py-1 text-sm ring-offset-background',
            'file:border-0 file:bg-transparent file:text-sm file:font-medium',
            'placeholder:text-muted-foreground',
            'focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-500 focus-visible:border-orange-500',
            'disabled:cursor-not-allowed disabled:opacity-50',
            'text-right font-medium text-gray-900 dark:text-gray-50',
            isError &&
              'border-red-500 focus-visible:ring-red-500 focus-visible:border-red-500',
            className,
          )}
        />
      </div>
    );
  },
);

CurrencyInput.displayName = 'CurrencyInput';
