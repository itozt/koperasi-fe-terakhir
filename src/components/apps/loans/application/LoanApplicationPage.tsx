'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import LoanApplicationForm from './LoanApplicationForm';
import LoanApprovalDashboard from './LoanApprovalDashboard';

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

export default function LoanApplicationPage() {
  const [formOpen, setFormOpen] = useState(false);

  const summaryCards = [
    {
      title: 'Total Pengajuan',
      value: '15',
      description: 'Semua pengajuan pinjaman',
    },
    {
      title: 'Menunggu Persetujuan',
      value: '4',
      description: 'Perlu ditindaklanjuti',
      badge: true,
    },
    {
      title: 'Disetujui Bulan Ini',
      value: '6',
      description: 'Januari 2026',
    },
    {
      title: 'Total Nilai Pinjaman Disetujui',
      value: formatRupiah(185000000),
      description: 'Akumulasi disetujui',
    },
  ];

  return (
    <div className='space-y-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>
            Pengajuan Pinjaman
          </h1>
          <p className='text-muted-foreground'>
            Kelola pengajuan dan persetujuan pinjaman anggota koperasi
          </p>
        </div>
        <Button onClick={() => setFormOpen(true)}>Ajukan Pinjaman Baru</Button>
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {summaryCards.map((card, idx) => (
          <Card key={idx}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                {card.title}
              </CardTitle>
              {card.badge && (
                <Badge variant='warning' className='text-[10px]'>
                  Perlu Tindakan
                </Badge>
              )}
            </CardHeader>
            <CardContent>
              <div className='text-2xl font-bold'>{card.value}</div>
              <p className='text-xs text-muted-foreground'>
                {card.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <LoanApprovalDashboard />

      <LoanApplicationForm open={formOpen} onClose={() => setFormOpen(false)} />
    </div>
  );
}
