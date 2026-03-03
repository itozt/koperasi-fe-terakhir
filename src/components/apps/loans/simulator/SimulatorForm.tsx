'use client';

import React, { useState, useMemo } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface SimulatorFormProps {
  onSimulate: (data: {
    principal: number;
    tenor: number;
    rate: number;
    method: string;
  }) => void;
}

const tenorOptions = [6, 12, 18, 24, 36, 48, 60];

export default function SimulatorForm({ onSimulate }: SimulatorFormProps) {
  const [principal, setPrincipal] = useState<number>(25000000);
  const [tenor, setTenor] = useState<string>('24');
  const [rate, setRate] = useState<number>(12);
  const [method, setMethod] = useState<string>('flat');

  const estimateMonthly = useMemo(() => {
    const t = Number(tenor);
    if (!principal || !t || !rate) return 0;

    const r = rate / 100 / 12;
    const n = t;

    switch (method) {
      case 'flat': {
        const monthlyPrincipal = principal / n;
        const monthlyInterest = (principal * rate) / 100 / 12;
        return monthlyPrincipal + monthlyInterest;
      }
      case 'menurun': {
        // First month estimate
        const monthlyPrincipal = principal / n;
        const monthlyInterest = principal * r;
        return monthlyPrincipal + monthlyInterest;
      }
      case 'anuitas': {
        const pmt =
          (principal * (r * Math.pow(1 + r, n))) / (Math.pow(1 + r, n) - 1);
        return pmt;
      }
      default:
        return 0;
    }
  }, [principal, tenor, rate, method]);

  const handleSubmit = () => {
    onSimulate({
      principal,
      tenor: Number(tenor),
      rate,
      method,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-lg'>Parameter Simulasi</CardTitle>
        <CardDescription>
          Masukkan detail pinjaman untuk simulasi angsuran
        </CardDescription>
      </CardHeader>
      <CardContent className='space-y-5'>
        {/* Jumlah Pinjaman */}
        <div className='space-y-2'>
          <label className='text-sm font-medium'>Jumlah Pinjaman</label>
          <Input
            type='number'
            value={principal}
            onChange={e => setPrincipal(Number(e.target.value))}
            placeholder='Masukkan jumlah pinjaman'
            min={0}
          />
          <p className='text-xs text-muted-foreground'>
            {formatRupiah(principal)}
          </p>
        </div>

        {/* Tenor */}
        <div className='space-y-2'>
          <label className='text-sm font-medium'>Tenor</label>
          <Select value={tenor} onValueChange={setTenor}>
            <SelectTrigger>
              <SelectValue placeholder='Pilih tenor' />
            </SelectTrigger>
            <SelectContent>
              {tenorOptions.map(t => (
                <SelectItem key={t} value={String(t)}>
                  {t} bulan ({(t / 12).toFixed(1)} tahun)
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Suku Bunga */}
        <div className='space-y-2'>
          <label className='text-sm font-medium'>Suku Bunga per Tahun</label>
          <div className='relative'>
            <Input
              type='number'
              value={rate}
              onChange={e => setRate(Number(e.target.value))}
              placeholder='Masukkan suku bunga'
              step={0.1}
              min={0}
              className='pr-8'
            />
            <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
              %
            </span>
          </div>
          <p className='text-xs text-muted-foreground'>
            {rate}% per tahun = {(rate / 12).toFixed(2)}% per bulan
          </p>
        </div>

        {/* Metode Bunga */}
        <div className='space-y-2'>
          <label className='text-sm font-medium'>Metode Bunga</label>
          <Select value={method} onValueChange={setMethod}>
            <SelectTrigger>
              <SelectValue placeholder='Pilih metode bunga' />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value='flat'>Flat</SelectItem>
              <SelectItem value='menurun'>Menurun (Efektif)</SelectItem>
              <SelectItem value='anuitas'>Anuitas</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Real-time Preview */}
        <div className='rounded-lg border bg-muted/30 p-4'>
          <p className='text-xs font-medium text-muted-foreground'>
            Estimasi Angsuran per Bulan
          </p>
          <p className='mt-1 text-xl font-bold text-foreground'>
            {formatRupiah(estimateMonthly)}
          </p>
          {method === 'menurun' && (
            <p className='mt-1 text-xs text-muted-foreground'>
              * Angsuran bulan pertama (akan menurun setiap bulan)
            </p>
          )}
        </div>

        {/* Submit Button */}
        <Button onClick={handleSubmit} className='w-full'>
          Hitung Simulasi
        </Button>
      </CardContent>
    </Card>
  );
}
