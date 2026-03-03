'use client';

import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  Calculator,
  Landmark,
  Wallet,
} from 'lucide-react';

const formatRupiah = (amount: number): string => {
  return 'Rp ' + amount.toLocaleString('id-ID');
};

interface SummaryCardData {
  title: string;
  value: number;
  change?: number;
  icon: React.ReactNode;
  iconBgColor: string;
}

const summaryData: SummaryCardData[] = [
  {
    title: 'Total Pendapatan',
    value: 485_000_000,
    change: 12.5,
    icon: <DollarSign className='h-5 w-5 text-green-600' />,
    iconBgColor: 'bg-green-100 dark:bg-green-900/30',
  },
  {
    title: 'Total Biaya',
    value: 310_000_000,
    change: -3.2,
    icon: <Receipt className='h-5 w-5 text-red-600' />,
    iconBgColor: 'bg-red-100 dark:bg-red-900/30',
  },
  {
    title: 'SHU Bruto',
    value: 175_000_000,
    change: 18.7,
    icon: <Calculator className='h-5 w-5 text-orange-600' />,
    iconBgColor: 'bg-orange-100 dark:bg-orange-900/30',
  },
  {
    title: 'Pajak',
    value: 17_500_000,
    icon: <Landmark className='h-5 w-5 text-purple-600' />,
    iconBgColor: 'bg-purple-100 dark:bg-purple-900/30',
  },
  {
    title: 'SHU Neto',
    value: 157_500_000,
    change: 15.3,
    icon: <Wallet className='h-5 w-5 text-blue-600' />,
    iconBgColor: 'bg-blue-100 dark:bg-blue-900/30',
  },
];

export default function SHUSummaryCards() {
  return (
    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4'>
      {summaryData.map(card => (
        <Card key={card.title}>
          <CardContent className='p-5'>
            <div className='flex items-start justify-between'>
              <div
                className={cn(
                  'flex h-10 w-10 items-center justify-center rounded-full',
                  card.iconBgColor,
                )}
              >
                {card.icon}
              </div>
              {card.change !== undefined && (
                <div
                  className={cn(
                    'flex items-center gap-1 text-xs font-medium',
                    card.change >= 0 ? 'text-green-600' : 'text-red-600',
                  )}
                >
                  {card.change >= 0 ? (
                    <TrendingUp className='h-3.5 w-3.5' />
                  ) : (
                    <TrendingDown className='h-3.5 w-3.5' />
                  )}
                  {Math.abs(card.change)}%
                </div>
              )}
            </div>
            <div className='mt-3'>
              <p className='text-sm text-muted-foreground'>{card.title}</p>
              <p className='mt-1 text-lg font-bold tracking-tight'>
                {formatRupiah(card.value)}
              </p>
            </div>
            {card.change !== undefined && (
              <p className='mt-2 text-xs text-muted-foreground'>
                {card.change >= 0 ? '+' : ''}
                {card.change}% vs tahun lalu
              </p>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
