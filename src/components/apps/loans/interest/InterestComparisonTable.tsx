'use client';

import React, { useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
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

interface InterestComparisonTableProps {
  principal: number;
  tenor: number;
  rate: number;
}

interface MethodResult {
  angsuranPertama: number;
  angsuranTerakhir: number;
  totalBunga: number;
  totalBayar: number;
}

function calcFlat(
  principal: number,
  tenor: number,
  annualRate: number,
): MethodResult {
  const monthlyPrincipal = principal / tenor;
  const monthlyInterest = (principal * annualRate) / 100 / 12;
  const totalPayment = monthlyPrincipal + monthlyInterest;
  const totalBunga = monthlyInterest * tenor;

  return {
    angsuranPertama: totalPayment,
    angsuranTerakhir: totalPayment,
    totalBunga,
    totalBayar: principal + totalBunga,
  };
}

function calcMenurun(
  principal: number,
  tenor: number,
  annualRate: number,
): MethodResult {
  const monthlyPrincipal = principal / tenor;
  const monthlyRate = annualRate / 100 / 12;
  let remaining = principal;
  let totalBunga = 0;
  let angsuranPertama = 0;
  let angsuranTerakhir = 0;

  for (let i = 1; i <= tenor; i++) {
    const interest = remaining * monthlyRate;
    const total = monthlyPrincipal + interest;
    totalBunga += interest;

    if (i === 1) angsuranPertama = total;
    if (i === tenor) angsuranTerakhir = total;

    remaining -= monthlyPrincipal;
    if (remaining < 0) remaining = 0;
  }

  return {
    angsuranPertama,
    angsuranTerakhir,
    totalBunga,
    totalBayar: principal + totalBunga,
  };
}

function calcAnuitas(
  principal: number,
  tenor: number,
  annualRate: number,
): MethodResult {
  const r = annualRate / 100 / 12;
  const n = tenor;
  const pmt = (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
  let remaining = principal;
  let totalBunga = 0;

  for (let i = 1; i <= tenor; i++) {
    const interest = remaining * r;
    const principalPayment = pmt - interest;
    totalBunga += interest;
    remaining -= principalPayment;
    if (remaining < 0) remaining = 0;
  }

  return {
    angsuranPertama: pmt,
    angsuranTerakhir: pmt,
    totalBunga,
    totalBayar: principal + totalBunga,
  };
}

export default function InterestComparisonTable({
  principal,
  tenor,
  rate,
}: InterestComparisonTableProps) {
  const flat = useMemo(
    () => calcFlat(principal, tenor, rate),
    [principal, tenor, rate],
  );
  const menurun = useMemo(
    () => calcMenurun(principal, tenor, rate),
    [principal, tenor, rate],
  );
  const anuitas = useMemo(
    () => calcAnuitas(principal, tenor, rate),
    [principal, tenor, rate],
  );

  const lowestBunga = Math.min(
    flat.totalBunga,
    menurun.totalBunga,
    anuitas.totalBunga,
  );

  const isLowestFlat = flat.totalBunga === lowestBunga;
  const isLowestMenurun = menurun.totalBunga === lowestBunga;
  const isLowestAnuitas = anuitas.totalBunga === lowestBunga;

  const lowestMethodName = isLowestMenurun
    ? 'Menurun'
    : isLowestAnuitas
      ? 'Anuitas'
      : 'Flat';

  const rows = [
    {
      label: 'Angsuran Bulan 1',
      flat: flat.angsuranPertama,
      menurun: menurun.angsuranPertama,
      anuitas: anuitas.angsuranPertama,
    },
    {
      label: 'Angsuran Bulan Terakhir',
      flat: flat.angsuranTerakhir,
      menurun: menurun.angsuranTerakhir,
      anuitas: anuitas.angsuranTerakhir,
    },
    {
      label: 'Total Bunga',
      flat: flat.totalBunga,
      menurun: menurun.totalBunga,
      anuitas: anuitas.totalBunga,
      highlight: true,
    },
    {
      label: 'Total Bayar',
      flat: flat.totalBayar,
      menurun: menurun.totalBayar,
      anuitas: anuitas.totalBayar,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Perbandingan 3 Metode Bunga</CardTitle>
        <CardDescription>
          Perbandingan perhitungan bunga untuk pinjaman{' '}
          {formatRupiah(principal)} dengan tenor {tenor} bulan dan suku bunga{' '}
          {rate}% per tahun
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='overflow-auto rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow className='bg-muted/50'>
                <TableHead className='min-w-[180px] font-semibold'>
                  Komponen
                </TableHead>
                <TableHead className='text-right font-semibold'>Flat</TableHead>
                <TableHead className='text-right font-semibold'>
                  Menurun
                </TableHead>
                <TableHead className='text-right font-semibold'>
                  Anuitas
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {rows.map(row => (
                <TableRow key={row.label}>
                  <TableCell className='font-medium'>{row.label}</TableCell>
                  <TableCell
                    className={cn(
                      'text-right',
                      row.highlight &&
                        isLowestFlat &&
                        'bg-green-50 font-bold text-green-700 dark:bg-green-950 dark:text-green-400',
                    )}
                  >
                    {formatRupiah(row.flat)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right',
                      row.highlight &&
                        isLowestMenurun &&
                        'bg-green-50 font-bold text-green-700 dark:bg-green-950 dark:text-green-400',
                    )}
                  >
                    {formatRupiah(row.menurun)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      'text-right',
                      row.highlight &&
                        isLowestAnuitas &&
                        'bg-green-50 font-bold text-green-700 dark:bg-green-950 dark:text-green-400',
                    )}
                  >
                    {formatRupiah(row.anuitas)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className='rounded-lg border border-green-200 bg-green-50 px-4 py-3 dark:border-green-800 dark:bg-green-950'>
          <p className='text-sm text-green-800 dark:text-green-300'>
            <span className='font-semibold'>Catatan:</span> Metode{' '}
            {lowestMethodName} menghasilkan total bunga paling rendah yaitu{' '}
            {formatRupiah(lowestBunga)}
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
