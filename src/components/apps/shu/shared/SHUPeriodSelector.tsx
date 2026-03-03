'use client';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface SHUPeriodSelectorProps {
  value: string;
  onChange: (value: string) => void;
  years?: number[];
}

export default function SHUPeriodSelector({
  value,
  onChange,
  years = [2024, 2023, 2022, 2021, 2020],
}: SHUPeriodSelectorProps) {
  return (
    <div className='space-y-1'>
      <label className='text-sm font-medium text-stone-700 dark:text-stone-300'>
        Tahun Buku
      </label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger className='w-[180px]'>
          <SelectValue placeholder='Pilih Tahun' />
        </SelectTrigger>
        <SelectContent>
          {years.map(year => (
            <SelectItem key={year} value={String(year)}>
              {year}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
