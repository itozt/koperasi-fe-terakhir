import React from 'react';

import { cn } from '@/lib/utils';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

interface QuantityInputProps {
  quantityUnit?: string;
  placeholder?: string;
  value: string;
  isDisabled: boolean;
  isError?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
  className?: string;
  max?: number;
  min?: number;
}

const QuantityInput: React.FC<QuantityInputProps> = ({
  quantityUnit = 'pcs',
  placeholder = 'Jumlah',
  value,
  isDisabled,
  isError = false,
  onChange,
  className,
  max,
  min,
}) => {
  const updatedQuantityUnit = (quantityUnit: string) => {
    return quantityUnit.toLowerCase();
  };

  return (
    <div
      className={cn(
        'group flex h-12 w-full rounded-lg border border-stone-200 bg-white shadow-sm transition-all focus-within:border-orange-500 focus-within:ring-1 focus-within:ring-orange-500 focus-within:ring-offset-0 dark:border-stone-800 dark:bg-stone-950',
        isError &&
          'border-red-500 focus-within:border-red-500 focus-within:ring-red-500',
        className,
      )}
    >
      <input
        type='text'
        placeholder={placeholder}
        className={cn(
          'h-full w-full !border-0 bg-transparent px-3 py-2 text-base font-bold text-stone-900 placeholder:text-stone-500 focus:outline-none focus:ring-0 focus:ring-offset-0 disabled:cursor-not-allowed disabled:opacity-50 dark:text-stone-50 dark:placeholder:text-stone-400',
        )}
        disabled={isDisabled}
        max={max}
        min={min}
        value={formatNumberDisplay(value)}
        onChange={onChange}
      />
      <div
        className={cn(
          'flex items-center justify-center bg-stone-50 px-4 font-semibold text-stone-500 transition-colors dark:bg-stone-900',
          'rounded-r-[7px] border-l border-stone-200 group-focus-within:border-orange-500 dark:border-stone-800 dark:group-focus-within:border-orange-500',
          isError && 'border-red-500 group-focus-within:border-red-500',
        )}
      >
        {updatedQuantityUnit(quantityUnit)}
      </div>
    </div>
  );
};

export default QuantityInput;
