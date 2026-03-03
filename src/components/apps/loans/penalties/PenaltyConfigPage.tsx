'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import PenaltyListTable from './PenaltyListTable';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

export default function PenaltyConfigPage() {
  const [config, setConfig] = useState({
    persentasePerHari: 0.1,
    batasMaksimalPersen: 5,
    batasMaksimalHari: 90,
  });

  const summaryCards = [
    { title: 'Total Denda Bulan Ini', value: formatRupiah(2850000) },
    { title: 'Sudah Dibayar', value: formatRupiah(1200000) },
    { title: 'Belum Dibayar', value: formatRupiah(1650000) },
    { title: 'Anggota Terkena Denda', value: '8 orang' },
  ];

  return (
    <div className='space-y-6'>
      <div>
        <h1 className='text-2xl font-bold'>Denda Keterlambatan</h1>
        <p className='text-muted-foreground'>
          Konfigurasi dan pengelolaan denda angsuran pinjaman
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Konfigurasi Denda</CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-1 gap-4 md:grid-cols-3'>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Persentase Denda per Hari (%)
              </label>
              <Input
                type='number'
                step='0.01'
                value={config.persentasePerHari}
                onChange={e =>
                  setConfig({
                    ...config,
                    persentasePerHari: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>
                Batas Maksimal Denda (%)
              </label>
              <Input
                type='number'
                step='0.5'
                value={config.batasMaksimalPersen}
                onChange={e =>
                  setConfig({
                    ...config,
                    batasMaksimalPersen: parseFloat(e.target.value) || 0,
                  })
                }
              />
            </div>
            <div className='space-y-2'>
              <label className='text-sm font-medium'>Batas Maksimal Hari</label>
              <Input
                type='number'
                value={config.batasMaksimalHari}
                onChange={e =>
                  setConfig({
                    ...config,
                    batasMaksimalHari: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          </div>
          <div className='rounded-md bg-stone-50 p-3 text-sm text-stone-600 dark:bg-stone-800 dark:text-stone-400'>
            Formula: Denda = Angsuran x {config.persentasePerHari}% x Hari
            Keterlambatan (maks {config.batasMaksimalPersen}%)
          </div>
          <Button
            onClick={() => window.alert('Konfigurasi denda berhasil disimpan')}
          >
            Simpan Konfigurasi
          </Button>
        </CardContent>
      </Card>

      <div className='grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4'>
        {summaryCards.map((card, i) => (
          <Card key={i}>
            <CardContent className='p-6'>
              <p className='text-sm text-muted-foreground'>{card.title}</p>
              <p className='text-2xl font-bold'>{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue='aktif'>
        <TabsList>
          <TabsTrigger value='aktif'>Denda Aktif</TabsTrigger>
          <TabsTrigger value='bulanan'>Rekap Bulanan</TabsTrigger>
          <TabsTrigger value='tahunan'>Rekap Tahunan</TabsTrigger>
        </TabsList>
        <TabsContent value='aktif'>
          <PenaltyListTable />
        </TabsContent>
        <TabsContent value='bulanan'>
          <Card>
            <CardContent className='p-6'>
              <div className='space-y-2'>
                {['Desember 2024', 'November 2024', 'Oktober 2024'].map(
                  (bulan, i) => (
                    <div
                      key={i}
                      className='flex items-center justify-between rounded-md border p-3'
                    >
                      <span className='font-medium'>{bulan}</span>
                      <div className='flex gap-4 text-sm'>
                        <span>
                          Total: {formatRupiah([2850000, 1950000, 2100000][i])}
                        </span>
                        <Badge variant='success'>
                          Lunas: {formatRupiah([1200000, 1950000, 2100000][i])}
                        </Badge>
                        <Badge variant='destructive'>
                          Belum: {formatRupiah([1650000, 0, 0][i])}
                        </Badge>
                      </div>
                    </div>
                  ),
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value='tahunan'>
          <Card>
            <CardContent className='p-6'>
              <div className='space-y-2'>
                {[
                  { year: '2024', total: 28500000 },
                  { year: '2023', total: 22300000 },
                  { year: '2022', total: 18700000 },
                ].map((item, i) => (
                  <div
                    key={i}
                    className='flex items-center justify-between rounded-md border p-3'
                  >
                    <span className='font-medium'>Tahun {item.year}</span>
                    <span className='text-lg font-bold'>
                      {formatRupiah(item.total)}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
