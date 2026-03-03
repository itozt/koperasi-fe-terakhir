'use client';

import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import SettlementCalculation from './SettlementCalculation';
import SettlementApproval from './SettlementApproval';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

const settlements = [
  {
    id: '1',
    memberId: 'A-001',
    memberName: 'Budi Santoso',
    loanId: 'L-001',
    sisaPokok: 15000000,
    bungaBerjalan: 150000,
    penalty: 300000,
    totalPelunasan: 15450000,
    status: 'lunas',
    tanggalPengajuan: '2024-11-15',
  },
  {
    id: '2',
    memberId: 'A-007',
    memberName: 'Gunawan Setiawan',
    loanId: 'L-007',
    sisaPokok: 22000000,
    bungaBerjalan: 220000,
    penalty: 440000,
    totalPelunasan: 22660000,
    status: 'disetujui',
    tanggalPengajuan: '2024-12-01',
  },
  {
    id: '3',
    memberId: 'A-010',
    memberName: 'Joko Widodo',
    loanId: 'L-010',
    sisaPokok: 8500000,
    bungaBerjalan: 85000,
    penalty: 170000,
    totalPelunasan: 8755000,
    status: 'pengajuan',
    tanggalPengajuan: '2024-12-10',
  },
  {
    id: '4',
    memberId: 'A-015',
    memberName: 'Oktavia Sari',
    loanId: 'L-015',
    sisaPokok: 12000000,
    bungaBerjalan: 120000,
    penalty: 240000,
    totalPelunasan: 12360000,
    status: 'lunas',
    tanggalPengajuan: '2024-10-20',
  },
  {
    id: '5',
    memberId: 'A-022',
    memberName: 'Wahyu Hidayat',
    loanId: 'L-022',
    sisaPokok: 18000000,
    bungaBerjalan: 180000,
    penalty: 360000,
    totalPelunasan: 18540000,
    status: 'ditolak',
    tanggalPengajuan: '2024-11-28',
  },
];

const statusVariant: Record<
  string,
  'default' | 'secondary' | 'destructive' | 'success' | 'warning' | 'info'
> = {
  pengajuan: 'warning',
  disetujui: 'success',
  ditolak: 'destructive',
  lunas: 'info',
};

const statusLabel: Record<string, string> = {
  pengajuan: 'Menunggu',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  lunas: 'Lunas',
};

export default function EarlySettlementPage() {
  const [calcOpen, setCalcOpen] = useState(false);
  const [approvalOpen, setApprovalOpen] = useState(false);

  const summaryCards = [
    { title: 'Pengajuan Pelunasan', value: '5' },
    { title: 'Menunggu Persetujuan', value: '1' },
    { title: 'Sudah Dilunasi Bulan Ini', value: '2' },
    { title: 'Total Pelunasan', value: formatRupiah(45200000) },
  ];

  return (
    <div className='space-y-6'>
      <div className='flex items-center justify-between'>
        <div>
          <h1 className='text-2xl font-bold'>Pelunasan Dipercepat</h1>
          <p className='text-muted-foreground'>
            Pengajuan dan pengelolaan pelunasan pinjaman sebelum jatuh tempo
          </p>
        </div>
        <Button onClick={() => setCalcOpen(true)}>
          Ajukan Pelunasan Dipercepat
        </Button>
      </div>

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

      <div className='rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Anggota</TableHead>
              <TableHead className='text-right'>Sisa Pokok</TableHead>
              <TableHead className='text-right'>Bunga Berjalan</TableHead>
              <TableHead className='text-right'>Penalti</TableHead>
              <TableHead className='text-right'>Total Pelunasan</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {settlements.map((s, i) => (
              <TableRow key={s.id}>
                <TableCell>{i + 1}</TableCell>
                <TableCell>{s.tanggalPengajuan}</TableCell>
                <TableCell>
                  <div>
                    <p className='font-medium'>{s.memberName}</p>
                    <p className='text-xs text-muted-foreground'>
                      {s.memberId}
                    </p>
                  </div>
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(s.sisaPokok)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(s.bungaBerjalan)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(s.penalty)}
                </TableCell>
                <TableCell className='text-right font-bold'>
                  {formatRupiah(s.totalPelunasan)}
                </TableCell>
                <TableCell>
                  <Badge variant={statusVariant[s.status] || 'secondary'}>
                    {statusLabel[s.status] || s.status}
                  </Badge>
                </TableCell>
                <TableCell>
                  {s.status === 'pengajuan' && (
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={() => setApprovalOpen(true)}
                    >
                      Review
                    </Button>
                  )}
                  {s.status === 'lunas' && (
                    <Button
                      size='sm'
                      variant='ghost'
                      onClick={() =>
                        window.alert('Fitur cetak bukti pelunasan')
                      }
                    >
                      Cetak
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <SettlementCalculation
        open={calcOpen}
        onClose={() => setCalcOpen(false)}
      />
      <SettlementApproval
        open={approvalOpen}
        onClose={() => setApprovalOpen(false)}
      />
    </div>
  );
}
