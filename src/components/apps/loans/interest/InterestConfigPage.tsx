'use client';

import React, { useState } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import InterestComparisonTable from './InterestComparisonTable';
import InterestSimulator from './InterestSimulator';

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

const methodCards = [
  {
    title: 'Bunga Flat',
    description:
      'Bunga dihitung dari pokok awal pinjaman. Angsuran tetap setiap bulan.',
    icon: (
      <svg
        xmlns='http://www.w3.org/2000/svg'
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='h-8 w-8 text-blue-600 dark:text-blue-400'
      >
        <line x1='5' y1='12' x2='19' y2='12' />
        <polyline points='12 5 19 12 12 19' />
      </svg>
    ),
    color:
      'border-blue-200 bg-blue-50/50 dark:border-blue-800 dark:bg-blue-950/50',
  },
  {
    title: 'Bunga Menurun (Efektif)',
    description:
      'Bunga dihitung dari sisa pokok pinjaman. Angsuran menurun setiap bulan.',
    icon: (
      <svg
        xmlns='http://www.w3.org/2000/svg'
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='h-8 w-8 text-green-600 dark:text-green-400'
      >
        <polyline points='22 17 13.5 8.5 8.5 13.5 2 7' />
        <polyline points='16 17 22 17 22 11' />
      </svg>
    ),
    color:
      'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-950/50',
  },
  {
    title: 'Bunga Anuitas',
    description:
      'Angsuran tetap setiap bulan. Komposisi pokok dan bunga berubah setiap bulan.',
    icon: (
      <svg
        xmlns='http://www.w3.org/2000/svg'
        width='24'
        height='24'
        viewBox='0 0 24 24'
        fill='none'
        stroke='currentColor'
        strokeWidth='2'
        strokeLinecap='round'
        strokeLinejoin='round'
        className='h-8 w-8 text-orange-600 dark:text-orange-400'
      >
        <path d='M12 20V10' />
        <path d='M18 20V4' />
        <path d='M6 20v-4' />
      </svg>
    ),
    color:
      'border-orange-200 bg-orange-50/50 dark:border-orange-800 dark:bg-orange-950/50',
  },
];

export default function InterestConfigPage() {
  const [principal, setPrincipal] = useState<number>(25000000);
  const [tenor, setTenor] = useState<number>(24);
  const [rate, setRate] = useState<number>(12);
  const [showResult, setShowResult] = useState<boolean>(false);
  const [selectedMethod, setSelectedMethod] = useState<
    'flat' | 'menurun' | 'anuitas'
  >('flat');

  const handleCalculate = () => {
    setShowResult(true);
  };

  return (
    <div className='space-y-6'>
      {/* Page Header */}
      <div>
        <h1 className='text-2xl font-bold tracking-tight'>
          Perhitungan Bunga Pinjaman
        </h1>
        <p className='text-muted-foreground'>
          Bandingkan metode perhitungan bunga dan simulasikan angsuran pinjaman
        </p>
      </div>

      {/* Method Explanation Cards */}
      <div className='grid gap-4 md:grid-cols-3'>
        {methodCards.map(card => (
          <Card key={card.title} className={card.color}>
            <CardHeader className='pb-3'>
              <div className='flex items-center gap-3'>
                {card.icon}
                <CardTitle className='text-base'>{card.title}</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className='text-sm leading-relaxed'>
                {card.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle className='text-lg'>Parameter Pinjaman</CardTitle>
          <CardDescription>
            Masukkan detail pinjaman untuk menghitung dan membandingkan bunga
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className='grid gap-6 md:grid-cols-3'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Jumlah Pinjaman</label>
              <Input
                type='number'
                value={principal}
                onChange={e => setPrincipal(Number(e.target.value))}
                placeholder='Masukkan jumlah pinjaman'
              />
              <p className='text-xs text-muted-foreground'>
                {formatRupiah(principal)}
              </p>
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Tenor (bulan)</label>
              <Input
                type='number'
                value={tenor}
                onChange={e => setTenor(Number(e.target.value))}
                placeholder='Masukkan tenor'
                min={1}
              />
              <p className='text-xs text-muted-foreground'>
                {tenor} bulan ({(tenor / 12).toFixed(1)} tahun)
              </p>
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Suku Bunga (% per tahun)
              </label>
              <Input
                type='number'
                value={rate}
                onChange={e => setRate(Number(e.target.value))}
                placeholder='Masukkan suku bunga'
                step={0.1}
                min={0}
              />
              <p className='text-xs text-muted-foreground'>
                {rate}% per tahun = {(rate / 12).toFixed(2)}% per bulan
              </p>
            </div>
          </div>
          <div className='mt-6'>
            <Button onClick={handleCalculate} className='w-full md:w-auto'>
              Hitung &amp; Bandingkan
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Results Section */}
      {showResult && (
        <div className='space-y-6'>
          {/* Comparison Table */}
          <InterestComparisonTable
            principal={principal}
            tenor={tenor}
            rate={rate}
          />

          {/* Detailed Simulator with Tabs */}
          <Card>
            <CardHeader>
              <CardTitle className='text-lg'>Detail Jadwal Angsuran</CardTitle>
              <CardDescription>
                Pilih metode bunga untuk melihat jadwal angsuran lengkap
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs
                value={selectedMethod}
                onValueChange={val =>
                  setSelectedMethod(val as 'flat' | 'menurun' | 'anuitas')
                }
              >
                <TabsList className='mb-4'>
                  <TabsTrigger value='flat'>Flat</TabsTrigger>
                  <TabsTrigger value='menurun'>Menurun</TabsTrigger>
                  <TabsTrigger value='anuitas'>Anuitas</TabsTrigger>
                </TabsList>
                <TabsContent value='flat'>
                  <InterestSimulator
                    principal={principal}
                    tenor={tenor}
                    rate={rate}
                    method='flat'
                  />
                </TabsContent>
                <TabsContent value='menurun'>
                  <InterestSimulator
                    principal={principal}
                    tenor={tenor}
                    rate={rate}
                    method='menurun'
                  />
                </TabsContent>
                <TabsContent value='anuitas'>
                  <InterestSimulator
                    principal={principal}
                    tenor={tenor}
                    rate={rate}
                    method='anuitas'
                  />
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
