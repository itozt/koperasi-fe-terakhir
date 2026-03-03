import React from 'react';

import { cn } from '@/lib/utils';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

interface PriceInputProps {
  currencyCode?: string;
  placeholder?: string;
  value: string;
  isDisabled: boolean;
  isError?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
}

const PriceInput: React.FC<PriceInputProps> = ({
  currencyCode = 'IDR',
  placeholder = 'Harga Total',
  value,
  isDisabled,
  isError = false,
  onChange,
  className,
}) => {
  const updatedCurrencyCode = (currencyCode: string) => {
    const formatted = new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currencyCode,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(0);
    return formatted.replace(/\d|\s|,|\.|/g, '').trim();
  };

  return (
    <div
      className={cn(
        'group flex h-12 w-full !mt-0 rounded-lg border border-stone-200 bg-white shadow-sm transition-all focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500 focus-within:ring-offset-0 dark:border-stone-800 dark:bg-stone-950',
        isError &&
          'border-red-500 focus-within:border-red-500 focus-within:ring-red-500',
        className,
      )}
    >
      <div
        className={cn(
          'flex items-center justify-center bg-stone-50 px-4 font-semibold text-stone-500 transition-colors dark:bg-stone-900',
          'rounded-l-[7px] border-r border-stone-200 group-focus-within:border-orange-500 dark:border-stone-800 dark:group-focus-within:border-orange-500',
          isError && 'border-red-500 group-focus-within:border-red-500',
        )}
      >
        {updatedCurrencyCode(currencyCode)}
      </div>
      <input
        type='text'
        placeholder={placeholder}
        className={cn(
          'h-full !border-0 w-full bg-transparent px-3 py-2 text-base placeholder:text-stone-500 focus:outline-none focus:ring-0 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 dark:placeholder:text-stone-400',
        )}
        disabled={isDisabled}
        style={{
          cursor: isDisabled ? 'not-allowed' : 'auto',
        }}
        value={formatNumberDisplay(value)}
        onChange={onChange}
      />
    </div>
  );
};

export default PriceInput;
