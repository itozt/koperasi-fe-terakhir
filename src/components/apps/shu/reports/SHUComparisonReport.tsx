'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface YearData {
  year: number;
  totalPendapatan: number;
  totalBeban: number;
  shuBruto: number;
  pajak: number;
  shuNeto: number;
}

const comparisonData: YearData[] = [
  {
    year: 2021,
    totalPendapatan: 165000000,
    totalBeban: 42500000,
    shuBruto: 122500000,
    pajak: 0,
    shuNeto: 122500000,
  },
  {
    year: 2022,
    totalPendapatan: 178500000,
    totalBeban: 45200000,
    shuBruto: 133300000,
    pajak: 0,
    shuNeto: 133300000,
  },
  {
    year: 2023,
    totalPendapatan: 195000000,
    totalBeban: 48800000,
    shuBruto: 146200000,
    pajak: 0,
    shuNeto: 146200000,
  },
  {
    year: 2024,
    totalPendapatan: 209500000,
    totalBeban: 52000000,
    shuBruto: 157500000,
    pajak: 0,
    shuNeto: 157500000,
  },
];

const rows: { key: keyof YearData; label: string }[] = [
  { key: 'totalPendapatan', label: 'Total Pendapatan' },
  { key: 'totalBeban', label: 'Total Beban' },
  { key: 'shuBruto', label: 'SHU Bruto' },
  { key: 'pajak', label: 'Pajak Penghasilan' },
  { key: 'shuNeto', label: 'SHU Neto' },
];

function getGrowthPercent(current: number, previous: number): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}

function findBestWorstYear(key: keyof YearData): {
  bestYear: number;
  worstYear: number;
} {
  let bestYear = comparisonData[0].year;
  let worstYear = comparisonData[0].year;
  let bestVal = comparisonData[0][key] as number;
  let worstVal = comparisonData[0][key] as number;

  for (const d of comparisonData) {
    const val = d[key] as number;
    if (key === 'totalBeban' || key === 'pajak') {
      // Lower is better for costs
      if (val < bestVal) {
        bestVal = val;
        bestYear = d.year;
      }
      if (val > worstVal) {
        worstVal = val;
        worstYear = d.year;
      }
    } else {
      // Higher is better for income
      if (val > bestVal) {
        bestVal = val;
        bestYear = d.year;
      }
      if (val < worstVal) {
        worstVal = val;
        worstYear = d.year;
      }
    }
  }

  return { bestYear, worstYear };
}

export function SHUComparisonReport() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Perbandingan SHU Tahunan</CardTitle>
        <CardDescription>
          Perbandingan kinerja keuangan koperasi dari tahun 2021 hingga 2024
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-[200px]'>Keterangan</TableHead>
              {comparisonData.map(d => (
                <TableHead key={d.year} className='text-right'>
                  {d.year}
                </TableHead>
              ))}
              <TableHead className='text-center w-[100px]'>Terbaik</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {rows.map(row => {
              const { bestYear, worstYear } = findBestWorstYear(row.key);
              return (
                <TableRow
                  key={row.key}
                  className={cn(
                    row.key === 'shuNeto' &&
                      'bg-orange-50 dark:bg-orange-950 font-bold',
                  )}
                >
                  <TableCell className='font-medium'>{row.label}</TableCell>
                  {comparisonData.map((d, idx) => {
                    const val = d[row.key] as number;
                    const prevVal =
                      idx > 0
                        ? (comparisonData[idx - 1][row.key] as number)
                        : null;
                    const growth =
                      prevVal !== null ? getGrowthPercent(val, prevVal) : null;

                    const isIncrease = growth !== null && growth > 0;
                    const isDecrease = growth !== null && growth < 0;

                    // For beban/pajak: increase is bad, decrease is good
                    const isGood =
                      row.key === 'totalBeban' || row.key === 'pajak'
                        ? isDecrease
                        : isIncrease;
                    const isBad =
                      row.key === 'totalBeban' || row.key === 'pajak'
                        ? isIncrease
                        : isDecrease;

                    return (
                      <TableCell key={d.year} className='text-right'>
                        <div className='space-y-1'>
                          <span
                            className={cn(
                              'font-mono text-sm',
                              d.year === bestYear &&
                                'text-green-600 dark:text-green-400',
                              d.year === worstYear &&
                                comparisonData.length > 1 &&
                                'text-red-600 dark:text-red-400',
                            )}
                          >
                            {formatRupiah(val)}
                          </span>
                          {growth !== null && (
                            <div className='flex items-center justify-end gap-1'>
                              <span
                                className={cn(
                                  'text-[11px] font-medium',
                                  isGood &&
                                    'text-green-600 dark:text-green-400',
                                  isBad && 'text-red-600 dark:text-red-400',
                                  !isGood && !isBad && 'text-stone-500',
                                )}
                              >
                                {isIncrease ? '+' : ''}
                                {growth.toFixed(1)}%
                              </span>
                            </div>
                          )}
                        </div>
                      </TableCell>
                    );
                  })}
                  <TableCell className='text-center'>
                    <Badge variant='success' className='text-xs'>
                      {bestYear}
                    </Badge>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>

        {/* Growth Summary */}
        <div className='mt-6 grid grid-cols-1 md:grid-cols-3 gap-4'>
          <div className='rounded-lg border border-stone-200 dark:border-stone-700 p-4'>
            <p className='text-xs text-stone-500 dark:text-stone-400 mb-1'>
              Pertumbuhan Pendapatan (2021-2024)
            </p>
            <p className='text-lg font-bold text-green-600 dark:text-green-400'>
              +
              {(
                ((comparisonData[3].totalPendapatan -
                  comparisonData[0].totalPendapatan) /
                  comparisonData[0].totalPendapatan) *
                100
              ).toFixed(1)}
              %
            </p>
            <p className='text-xs text-stone-500 dark:text-stone-400'>
              {formatRupiah(
                comparisonData[3].totalPendapatan -
                  comparisonData[0].totalPendapatan,
              )}{' '}
              kenaikan
            </p>
          </div>

          <div className='rounded-lg border border-stone-200 dark:border-stone-700 p-4'>
            <p className='text-xs text-stone-500 dark:text-stone-400 mb-1'>
              Pertumbuhan SHU Neto (2021-2024)
            </p>
            <p className='text-lg font-bold text-green-600 dark:text-green-400'>
              +
              {(
                ((comparisonData[3].shuNeto - comparisonData[0].shuNeto) /
                  comparisonData[0].shuNeto) *
                100
              ).toFixed(1)}
              %
            </p>
            <p className='text-xs text-stone-500 dark:text-stone-400'>
              {formatRupiah(
                comparisonData[3].shuNeto - comparisonData[0].shuNeto,
              )}{' '}
              kenaikan
            </p>
          </div>

          <div className='rounded-lg border border-stone-200 dark:border-stone-700 p-4'>
            <p className='text-xs text-stone-500 dark:text-stone-400 mb-1'>
              Rata-rata SHU Neto per Tahun
            </p>
            <p className='text-lg font-bold text-stone-900 dark:text-stone-100'>
              {formatRupiah(
                comparisonData.reduce((sum, d) => sum + d.shuNeto, 0) /
                  comparisonData.length,
              )}
            </p>
            <p className='text-xs text-stone-500 dark:text-stone-400'>
              Dari {comparisonData.length} tahun buku
            </p>
          </div>
        </div>

        {/* Year-over-year bar comparison */}
        <div className='mt-6'>
          <h4 className='text-sm font-semibold text-stone-700 dark:text-stone-300 mb-4'>
            Tren SHU Neto
          </h4>
          <div className='flex items-end gap-3 h-40'>
            {comparisonData.map(d => {
              const maxVal = Math.max(...comparisonData.map(x => x.shuNeto));
              const heightPercent = (d.shuNeto / maxVal) * 100;
              return (
                <div
                  key={d.year}
                  className='flex-1 flex flex-col items-center gap-1'
                >
                  <span className='text-[10px] font-mono text-stone-600 dark:text-stone-400'>
                    {formatRupiah(d.shuNeto)}
                  </span>
                  <div
                    className='w-full bg-orange-500 dark:bg-orange-600 rounded-t-md transition-all duration-500'
                    style={{ height: `${heightPercent}%` }}
                  />
                  <span className='text-xs font-semibold text-stone-700 dark:text-stone-300 mt-1'>
                    {d.year}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
