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

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface AmortizationRow {
  no: number;
  principalPayment: number;
  interestPayment: number;
  totalPayment: number;
  remainingPrincipal: number;
}

interface InterestSimulatorProps {
  principal: number;
  tenor: number;
  rate: number;
  method: 'flat' | 'menurun' | 'anuitas';
}

function calculateFlat(
  principal: number,
  tenor: number,
  annualRate: number,
): AmortizationRow[] {
  const monthlyPrincipal = principal / tenor;
  const monthlyInterest = (principal * annualRate) / 100 / 12;
  const rows: AmortizationRow[] = [];
  let remaining = principal;

  for (let i = 1; i <= tenor; i++) {
    remaining -= monthlyPrincipal;
    if (remaining < 0) remaining = 0;
    rows.push({
      no: i,
      principalPayment: monthlyPrincipal,
      interestPayment: monthlyInterest,
      totalPayment: monthlyPrincipal + monthlyInterest,
      remainingPrincipal: remaining,
    });
  }
  return rows;
}

function calculateMenurun(
  principal: number,
  tenor: number,
  annualRate: number,
): AmortizationRow[] {
  const monthlyPrincipal = principal / tenor;
  const monthlyRate = annualRate / 100 / 12;
  const rows: AmortizationRow[] = [];
  let remaining = principal;

  for (let i = 1; i <= tenor; i++) {
    const interest = remaining * monthlyRate;
    remaining -= monthlyPrincipal;
    if (remaining < 0) remaining = 0;
    rows.push({
      no: i,
      principalPayment: monthlyPrincipal,
      interestPayment: interest,
      totalPayment: monthlyPrincipal + interest,
      remainingPrincipal: remaining,
    });
  }
  return rows;
}

function calculateAnuitas(
  principal: number,
  tenor: number,
  annualRate: number,
): AmortizationRow[] {
  const r = annualRate / 100 / 12;
  const n = tenor;
  const pmt = (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
  const rows: AmortizationRow[] = [];
  let remaining = principal;

  for (let i = 1; i <= tenor; i++) {
    const interest = remaining * r;
    const principalPayment = pmt - interest;
    remaining -= principalPayment;
    if (remaining < 0) remaining = 0;
    rows.push({
      no: i,
      principalPayment,
      interestPayment: interest,
      totalPayment: pmt,
      remainingPrincipal: remaining,
    });
  }
  return rows;
}

const methodLabels: Record<string, string> = {
  flat: 'Bunga Flat',
  menurun: 'Bunga Menurun (Efektif)',
  anuitas: 'Bunga Anuitas',
};

export default function InterestSimulator({
  principal,
  tenor,
  rate,
  method,
}: InterestSimulatorProps) {
  const schedule = useMemo(() => {
    switch (method) {
      case 'flat':
        return calculateFlat(principal, tenor, rate);
      case 'menurun':
        return calculateMenurun(principal, tenor, rate);
      case 'anuitas':
        return calculateAnuitas(principal, tenor, rate);
      default:
        return [];
    }
  }, [principal, tenor, rate, method]);

  const totalBayar = useMemo(
    () => schedule.reduce((sum, row) => sum + row.totalPayment, 0),
    [schedule],
  );

  const totalBunga = useMemo(
    () => schedule.reduce((sum, row) => sum + row.interestPayment, 0),
    [schedule],
  );

  const angsuranPertama = schedule.length > 0 ? schedule[0].totalPayment : 0;
  const angsuranTerakhir =
    schedule.length > 0 ? schedule[schedule.length - 1].totalPayment : 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>
          Jadwal Angsuran - {methodLabels[method]}
        </CardTitle>
        <CardDescription>
          Detail angsuran per bulan berdasarkan metode {methodLabels[method]}
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
          <div className='rounded-lg border bg-blue-50 p-4 dark:bg-blue-950'>
            <p className='text-xs font-medium text-blue-600 dark:text-blue-400'>
              Total Bayar
            </p>
            <p className='mt-1 text-lg font-bold text-blue-900 dark:text-blue-100'>
              {formatRupiah(totalBayar)}
            </p>
          </div>
          <div className='rounded-lg border bg-orange-50 p-4 dark:bg-orange-950'>
            <p className='text-xs font-medium text-orange-600 dark:text-orange-400'>
              Total Bunga
            </p>
            <p className='mt-1 text-lg font-bold text-orange-900 dark:text-orange-100'>
              {formatRupiah(totalBunga)}
            </p>
          </div>
          <div className='rounded-lg border bg-green-50 p-4 dark:bg-green-950'>
            <p className='text-xs font-medium text-green-600 dark:text-green-400'>
              Angsuran Pertama
            </p>
            <p className='mt-1 text-lg font-bold text-green-900 dark:text-green-100'>
              {formatRupiah(angsuranPertama)}
            </p>
          </div>
          <div className='rounded-lg border bg-purple-50 p-4 dark:bg-purple-950'>
            <p className='text-xs font-medium text-purple-600 dark:text-purple-400'>
              Angsuran Terakhir
            </p>
            <p className='mt-1 text-lg font-bold text-purple-900 dark:text-purple-100'>
              {formatRupiah(angsuranTerakhir)}
            </p>
          </div>
        </div>

        <div className='max-h-[500px] overflow-auto rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow className='bg-muted/50'>
                <TableHead className='w-[60px] text-center'>No</TableHead>
                <TableHead className='text-right'>Pokok</TableHead>
                <TableHead className='text-right'>Bunga</TableHead>
                <TableHead className='text-right'>Total Angsuran</TableHead>
                <TableHead className='text-right'>Sisa Pokok</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map(row => (
                <TableRow key={row.no}>
                  <TableCell className='text-center font-medium'>
                    {row.no}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.principalPayment)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.interestPayment)}
                  </TableCell>
                  <TableCell className='text-right font-medium'>
                    {formatRupiah(row.totalPayment)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.remainingPrincipal)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className='flex items-center justify-between rounded-lg border bg-muted/30 px-4 py-3'>
          <span className='text-sm font-semibold'>Total</span>
          <div className='flex gap-8 text-sm'>
            <div>
              <span className='text-muted-foreground'>Pokok: </span>
              <span className='font-semibold'>{formatRupiah(principal)}</span>
            </div>
            <div>
              <span className='text-muted-foreground'>Bunga: </span>
              <span className='font-semibold'>{formatRupiah(totalBunga)}</span>
            </div>
            <div>
              <span className='text-muted-foreground'>Total: </span>
              <span className='font-semibold'>{formatRupiah(totalBayar)}</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export { calculateFlat, calculateMenurun, calculateAnuitas, formatRupiah };
export type { AmortizationRow };
