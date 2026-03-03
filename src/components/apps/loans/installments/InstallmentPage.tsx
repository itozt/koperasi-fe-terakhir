'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import AmortizationTable from './AmortizationTable';
import InstallmentHistory from './InstallmentHistory';
import InstallmentPaymentForm from './InstallmentPaymentForm';

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

type Kolektibilitas = 'lancar' | 'kurang_lancar' | 'diragukan' | 'macet';

interface ActiveLoan {
  id: string;
  memberName: string;
  memberId: string;
  jumlahPinjaman: number;
  sisaPokok: number;
  tenor: number;
  angsuranKe: number;
  kolektibilitas: Kolektibilitas;
}

const kolektibilitasBadgeVariant: Record<
  Kolektibilitas,
  'success' | 'warning' | 'default' | 'destructive'
> = {
  lancar: 'success',
  kurang_lancar: 'warning',
  diragukan: 'default',
  macet: 'destructive',
};

const kolektibilitasLabel: Record<Kolektibilitas, string> = {
  lancar: 'Lancar',
  kurang_lancar: 'Kurang Lancar',
  diragukan: 'Diragukan',
  macet: 'Macet',
};

const activeLoans: ActiveLoan[] = [
  {
    id: 'PJM-2026-001',
    memberName: 'Ahmad Subarjo',
    memberId: 'M001',
    jumlahPinjaman: 25000000,
    sisaPokok: 16666664,
    tenor: 24,
    angsuranKe: 9,
    kolektibilitas: 'kurang_lancar',
  },
  {
    id: 'PJM-2026-002',
    memberName: 'Siti Rahayu',
    memberId: 'M002',
    jumlahPinjaman: 15000000,
    sisaPokok: 10000000,
    tenor: 12,
    angsuranKe: 5,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-005',
    memberName: 'Eko Prasetyo',
    memberId: 'M005',
    jumlahPinjaman: 30000000,
    sisaPokok: 27500000,
    tenor: 24,
    angsuranKe: 3,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-007',
    memberName: 'Siti Rahayu',
    memberId: 'M002',
    jumlahPinjaman: 8000000,
    sisaPokok: 4000000,
    tenor: 6,
    angsuranKe: 4,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-008',
    memberName: 'Budi Santoso',
    memberId: 'M003',
    jumlahPinjaman: 12000000,
    sisaPokok: 11000000,
    tenor: 12,
    angsuranKe: 2,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-009',
    memberName: 'Dewi Lestari',
    memberId: 'M004',
    jumlahPinjaman: 40000000,
    sisaPokok: 38888889,
    tenor: 36,
    angsuranKe: 2,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-011',
    memberName: 'Ahmad Subarjo',
    memberId: 'M001',
    jumlahPinjaman: 35000000,
    sisaPokok: 35000000,
    tenor: 24,
    angsuranKe: 1,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-012',
    memberName: 'Siti Rahayu',
    memberId: 'M002',
    jumlahPinjaman: 18000000,
    sisaPokok: 12000000,
    tenor: 18,
    angsuranKe: 7,
    kolektibilitas: 'diragukan',
  },
  {
    id: 'PJM-2026-013',
    memberName: 'Budi Santoso',
    memberId: 'M003',
    jumlahPinjaman: 22000000,
    sisaPokok: 22000000,
    tenor: 24,
    angsuranKe: 1,
    kolektibilitas: 'lancar',
  },
  {
    id: 'PJM-2026-014',
    memberName: 'Dewi Lestari',
    memberId: 'M004',
    jumlahPinjaman: 40000000,
    sisaPokok: 40000000,
    tenor: 36,
    angsuranKe: 1,
    kolektibilitas: 'macet',
  },
];

export default function InstallmentPage() {
  const [activeTab, setActiveTab] = useState('pinjaman_aktif');
  const [selectedLoanId, setSelectedLoanId] = useState<string | null>(null);
  const [paymentFormOpen, setPaymentFormOpen] = useState(false);

  const totalSisaPokok = activeLoans.reduce((sum, l) => sum + l.sisaPokok, 0);
  const lancarCount = activeLoans.filter(
    l => l.kolektibilitas === 'lancar',
  ).length;
  const lancarPercent = Math.round((lancarCount / activeLoans.length) * 100);

  const summaryCards = [
    {
      title: 'Total Pinjaman Aktif',
      value: activeLoans.length.toString(),
      description: 'Pinjaman sedang berjalan',
    },
    {
      title: 'Total Sisa Pokok',
      value: formatRupiah(totalSisaPokok),
      description: 'Akumulasi sisa pokok',
    },
    {
      title: 'Angsuran Bulan Ini',
      value: formatRupiah(28500000),
      description: 'Target penerimaan Februari 2026',
    },
    {
      title: 'Tingkat Kolektibilitas',
      value: `${lancarPercent}% Lancar`,
      description: `${lancarCount} dari ${activeLoans.length} pinjaman`,
    },
  ];

  return (
    <div className='space-y-6'>
      <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4'>
        <div>
          <h1 className='text-2xl font-bold tracking-tight'>
            Angsuran Pinjaman
          </h1>
          <p className='text-muted-foreground'>
            Kelola pembayaran angsuran dan jadwal pinjaman anggota
          </p>
        </div>
        <Button onClick={() => setPaymentFormOpen(true)}>Bayar Angsuran</Button>
      </div>

      <div className='grid gap-4 md:grid-cols-2 lg:grid-cols-4'>
        {summaryCards.map((card, idx) => (
          <Card key={idx}>
            <CardHeader className='flex flex-row items-center justify-between space-y-0 pb-2'>
              <CardTitle className='text-sm font-medium'>
                {card.title}
              </CardTitle>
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

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value='pinjaman_aktif'>Pinjaman Aktif</TabsTrigger>
          <TabsTrigger value='jadwal_angsuran'>Jadwal Angsuran</TabsTrigger>
          <TabsTrigger value='riwayat_pembayaran'>
            Riwayat Pembayaran
          </TabsTrigger>
        </TabsList>

        <TabsContent value='pinjaman_aktif'>
          <Card>
            <CardHeader>
              <CardTitle className='text-base'>Pinjaman Aktif</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead className='w-12'>No</TableHead>
                    <TableHead>No. Pinjaman</TableHead>
                    <TableHead>Anggota</TableHead>
                    <TableHead className='text-right'>
                      Jumlah Pinjaman
                    </TableHead>
                    <TableHead className='text-right'>Sisa Pokok</TableHead>
                    <TableHead className='text-center'>Tenor</TableHead>
                    <TableHead className='text-center'>Angsuran Ke</TableHead>
                    <TableHead className='text-center'>
                      Kolektibilitas
                    </TableHead>
                    <TableHead className='text-center'>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {activeLoans.map((loan, idx) => (
                    <TableRow
                      key={loan.id}
                      className={
                        selectedLoanId === loan.id
                          ? 'bg-orange-50 dark:bg-orange-950/20'
                          : ''
                      }
                    >
                      <TableCell>{idx + 1}</TableCell>
                      <TableCell className='font-mono text-xs'>
                        {loan.id}
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className='font-medium'>{loan.memberName}</p>
                          <p className='text-xs text-muted-foreground'>
                            {loan.memberId}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(loan.jumlahPinjaman)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(loan.sisaPokok)}
                      </TableCell>
                      <TableCell className='text-center'>
                        {loan.tenor} bln
                      </TableCell>
                      <TableCell className='text-center'>
                        {loan.angsuranKe}/{loan.tenor}
                      </TableCell>
                      <TableCell className='text-center'>
                        <Badge
                          variant={
                            kolektibilitasBadgeVariant[loan.kolektibilitas]
                          }
                        >
                          {kolektibilitasLabel[loan.kolektibilitas]}
                        </Badge>
                      </TableCell>
                      <TableCell className='text-center'>
                        <Button
                          variant='outline'
                          size='sm'
                          onClick={() => {
                            setSelectedLoanId(loan.id);
                            setActiveTab('jadwal_angsuran');
                          }}
                        >
                          Lihat Jadwal
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value='jadwal_angsuran'>
          {selectedLoanId ? (
            <AmortizationTable loanId={selectedLoanId} />
          ) : (
            <Card>
              <CardContent className='py-12 text-center text-muted-foreground'>
                <p>
                  Pilih pinjaman dari tab &quot;Pinjaman Aktif&quot; untuk
                  melihat jadwal angsuran
                </p>
                <Button
                  variant='outline'
                  className='mt-4'
                  onClick={() => setActiveTab('pinjaman_aktif')}
                >
                  Lihat Pinjaman Aktif
                </Button>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value='riwayat_pembayaran'>
          <InstallmentHistory />
        </TabsContent>
      </Tabs>

      <InstallmentPaymentForm
        open={paymentFormOpen}
        onClose={() => setPaymentFormOpen(false)}
      />
    </div>
  );
}
