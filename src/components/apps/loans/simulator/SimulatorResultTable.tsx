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
  TableFooter,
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

interface ScheduleRow {
  no: number;
  date: string;
  principalPayment: number;
  interestPayment: number;
  totalPayment: number;
  remainingPrincipal: number;
}

interface SimulatorResultTableProps {
  principal: number;
  tenor: number;
  rate: number;
  method: 'flat' | 'menurun' | 'anuitas';
}

function generateDates(tenor: number): string[] {
  const dates: string[] = [];
  const now = new Date();
  for (let i = 1; i <= tenor; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() + i, 1);
    const month = d.toLocaleDateString('id-ID', {
      month: 'long',
      year: 'numeric',
    });
    dates.push(month);
  }
  return dates;
}

function calculateSchedule(
  principal: number,
  tenor: number,
  annualRate: number,
  method: 'flat' | 'menurun' | 'anuitas',
): ScheduleRow[] {
  const dates = generateDates(tenor);
  const rows: ScheduleRow[] = [];
  let remaining = principal;

  if (method === 'flat') {
    const monthlyPrincipal = principal / tenor;
    const monthlyInterest = (principal * annualRate) / 100 / 12;

    for (let i = 0; i < tenor; i++) {
      remaining -= monthlyPrincipal;
      if (remaining < 0) remaining = 0;
      rows.push({
        no: i + 1,
        date: dates[i],
        principalPayment: monthlyPrincipal,
        interestPayment: monthlyInterest,
        totalPayment: monthlyPrincipal + monthlyInterest,
        remainingPrincipal: remaining,
      });
    }
  } else if (method === 'menurun') {
    const monthlyPrincipal = principal / tenor;
    const monthlyRate = annualRate / 100 / 12;

    for (let i = 0; i < tenor; i++) {
      const interest = remaining * monthlyRate;
      remaining -= monthlyPrincipal;
      if (remaining < 0) remaining = 0;
      rows.push({
        no: i + 1,
        date: dates[i],
        principalPayment: monthlyPrincipal,
        interestPayment: interest,
        totalPayment: monthlyPrincipal + interest,
        remainingPrincipal: remaining,
      });
    }
  } else if (method === 'anuitas') {
    const r = annualRate / 100 / 12;
    const n = tenor;
    const pmt =
      (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);

    for (let i = 0; i < tenor; i++) {
      const interest = remaining * r;
      const principalPayment = pmt - interest;
      remaining -= principalPayment;
      if (remaining < 0) remaining = 0;
      rows.push({
        no: i + 1,
        date: dates[i],
        principalPayment,
        interestPayment: interest,
        totalPayment: pmt,
        remainingPrincipal: remaining,
      });
    }
  }

  return rows;
}

const methodLabels: Record<string, string> = {
  flat: 'Flat',
  menurun: 'Menurun (Efektif)',
  anuitas: 'Anuitas',
};

export default function SimulatorResultTable({
  principal,
  tenor,
  rate,
  method,
}: SimulatorResultTableProps) {
  const schedule = useMemo(
    () => calculateSchedule(principal, tenor, rate, method),
    [principal, tenor, rate, method],
  );

  const totalPrincipalPaid = useMemo(
    () => schedule.reduce((sum, row) => sum + row.principalPayment, 0),
    [schedule],
  );

  const totalBunga = useMemo(
    () => schedule.reduce((sum, row) => sum + row.interestPayment, 0),
    [schedule],
  );

  const totalBayar = useMemo(
    () => schedule.reduce((sum, row) => sum + row.totalPayment, 0),
    [schedule],
  );

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>
          Jadwal Angsuran - Metode {methodLabels[method]}
        </CardTitle>
        <CardDescription>
          Jadwal angsuran lengkap dengan tanggal pembayaran
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-6'>
        {/* Summary */}
        <div className='grid grid-cols-3 gap-4'>
          <div className='rounded-lg border bg-blue-50 p-4 dark:bg-blue-950'>
            <p className='text-xs font-medium text-blue-600 dark:text-blue-400'>
              Total Pinjaman
            </p>
            <p className='mt-1 text-lg font-bold text-blue-900 dark:text-blue-100'>
              {formatRupiah(principal)}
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
              Total Bayar
            </p>
            <p className='mt-1 text-lg font-bold text-green-900 dark:text-green-100'>
              {formatRupiah(totalBayar)}
            </p>
          </div>
        </div>

        {/* Schedule Table */}
        <div className='max-h-[600px] overflow-auto rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow className='bg-muted/50'>
                <TableHead className='w-[50px] text-center'>No</TableHead>
                <TableHead className='min-w-[140px]'>Tanggal</TableHead>
                <TableHead className='text-right'>Pokok</TableHead>
                <TableHead className='text-right'>Bunga</TableHead>
                <TableHead className='text-right'>Total</TableHead>
                <TableHead className='text-right'>Sisa Pokok</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map(row => (
                <TableRow key={row.no}>
                  <TableCell className='text-center font-medium'>
                    {row.no}
                  </TableCell>
                  <TableCell>{row.date}</TableCell>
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
            <TableFooter>
              <TableRow className='font-semibold'>
                <TableCell colSpan={2} className='text-center'>
                  TOTAL
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalPrincipalPaid)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalBunga)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalBayar)}
                </TableCell>
                <TableCell className='text-right'>-</TableCell>
              </TableRow>
            </TableFooter>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
