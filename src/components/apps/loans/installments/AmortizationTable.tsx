'use client';

import { useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

type InstallmentStatus = 'lunas' | 'terlambat' | 'belum_bayar';

interface AmortizationRow {
  no: number;
  tanggalJatuhTempo: string;
  pokok: number;
  bunga: number;
  totalAngsuran: number;
  sisaPokok: number;
  status: InstallmentStatus;
}

interface AmortizationTableProps {
  loanId?: string;
}

const statusBadgeVariant: Record<
  InstallmentStatus,
  'success' | 'destructive' | 'secondary'
> = {
  lunas: 'success',
  terlambat: 'destructive',
  belum_bayar: 'secondary',
};

const statusLabel: Record<InstallmentStatus, string> = {
  lunas: 'Lunas',
  terlambat: 'Terlambat',
  belum_bayar: 'Belum Bayar',
};

export default function AmortizationTable({ loanId }: AmortizationTableProps) {
  const loanInfo = {
    peminjam: 'Ahmad Subarjo',
    memberId: 'M001',
    jumlahPinjaman: 25000000,
    tenor: 24,
    sukuBunga: 12,
    metode: 'Flat',
    tanggalMulai: '2025-03-15',
  };

  const schedule: AmortizationRow[] = useMemo(() => {
    const rows: AmortizationRow[] = [];
    const pokokPerBulan = loanInfo.jumlahPinjaman / loanInfo.tenor;
    const bungaPerBulan =
      (loanInfo.jumlahPinjaman * (loanInfo.sukuBunga / 100)) / 12;
    const totalAngsuran = pokokPerBulan + bungaPerBulan;
    let sisaPokok = loanInfo.jumlahPinjaman;

    for (let i = 1; i <= loanInfo.tenor; i++) {
      sisaPokok -= pokokPerBulan;
      const date = new Date(2025, 3 + i - 1, 15);
      const dateStr = date.toISOString().split('T')[0];

      let status: InstallmentStatus = 'belum_bayar';
      if (i <= 8) status = 'lunas';
      else if (i === 9) status = 'terlambat';

      rows.push({
        no: i,
        tanggalJatuhTempo: dateStr,
        pokok: Math.round(pokokPerBulan),
        bunga: Math.round(bungaPerBulan),
        totalAngsuran: Math.round(totalAngsuran),
        sisaPokok: Math.max(0, Math.round(sisaPokok)),
        status,
      });
    }
    return rows;
  }, []);

  const totalPokok = schedule.reduce((sum, r) => sum + r.pokok, 0);
  const totalBunga = schedule.reduce((sum, r) => sum + r.bunga, 0);
  const totalAngsuranAll = schedule.reduce(
    (sum, r) => sum + r.totalAngsuran,
    0,
  );

  const paidCount = schedule.filter(r => r.status === 'lunas').length;
  const lateCount = schedule.filter(r => r.status === 'terlambat').length;
  const progressPercent = Math.round(
    ((paidCount + lateCount) / loanInfo.tenor) * 100,
  );

  return (
    <div className='space-y-4'>
      <Card>
        <CardHeader>
          <CardTitle className='text-base'>
            Informasi Pinjaman {loanId ? `- ${loanId}` : ''}
          </CardTitle>
        </CardHeader>
        <CardContent className='space-y-4'>
          <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
            <div>
              <p className='text-xs text-muted-foreground'>Peminjam</p>
              <p className='text-sm font-medium'>
                {loanInfo.peminjam} ({loanInfo.memberId})
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground'>Jumlah Pinjaman</p>
              <p className='text-sm font-medium'>
                {formatRupiah(loanInfo.jumlahPinjaman)}
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground'>Tenor</p>
              <p className='text-sm font-medium'>{loanInfo.tenor} Bulan</p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground'>Suku Bunga</p>
              <p className='text-sm font-medium'>
                {loanInfo.sukuBunga}% / tahun
              </p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground'>Metode</p>
              <p className='text-sm font-medium'>{loanInfo.metode}</p>
            </div>
            <div>
              <p className='text-xs text-muted-foreground'>Tanggal Mulai</p>
              <p className='text-sm font-medium'>{loanInfo.tanggalMulai}</p>
            </div>
          </div>

          <div>
            <div className='flex items-center justify-between mb-2'>
              <p className='text-sm font-medium'>Progres Pembayaran</p>
              <p className='text-sm text-muted-foreground'>
                {paidCount + lateCount}/{loanInfo.tenor} angsuran (
                {progressPercent}%)
              </p>
            </div>
            <Progress
              value={progressPercent}
              indicatorClassName='bg-green-500'
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className='text-base'>Jadwal Amortisasi</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className='w-12'>No</TableHead>
                <TableHead>Tanggal Jatuh Tempo</TableHead>
                <TableHead className='text-right'>Pokok</TableHead>
                <TableHead className='text-right'>Bunga</TableHead>
                <TableHead className='text-right'>Total Angsuran</TableHead>
                <TableHead className='text-right'>Sisa Pokok</TableHead>
                <TableHead className='text-center'>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {schedule.map(row => (
                <TableRow key={row.no}>
                  <TableCell>{row.no}</TableCell>
                  <TableCell>{row.tanggalJatuhTempo}</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.pokok)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.bunga)}
                  </TableCell>
                  <TableCell className='text-right font-medium'>
                    {formatRupiah(row.totalAngsuran)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(row.sisaPokok)}
                  </TableCell>
                  <TableCell className='text-center'>
                    <Badge variant={statusBadgeVariant[row.status]}>
                      {statusLabel[row.status]}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
              {/* Footer totals */}
              <TableRow className='font-bold bg-stone-50 dark:bg-stone-900'>
                <TableCell colSpan={2}>Total</TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalPokok)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalBunga)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(totalAngsuranAll)}
                </TableCell>
                <TableCell className='text-right'>-</TableCell>
                <TableCell />
              </TableRow>
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
