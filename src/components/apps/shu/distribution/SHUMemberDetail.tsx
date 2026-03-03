'use client';

import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import { cn } from '@/lib/utils';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

const SHU_NETO = 157500000;
const ALOKASI_JMA = SHU_NETO * 0.2;
const ALOKASI_JUA = SHU_NETO * 0.25;

interface SHUMemberDetailProps {
  member: any;
  open: boolean;
  onClose: () => void;
}

export function SHUMemberDetail({
  member,
  open,
  onClose,
}: SHUMemberDetailProps) {
  if (!member) return null;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'sudah_dibayar':
        return <Badge variant='success'>Sudah Dibayar</Badge>;
      case 'belum_dibayar':
        return <Badge variant='destructive'>Belum Dibayar</Badge>;
      case 'sebagian':
        return <Badge variant='warning'>Sebagian</Badge>;
      default:
        return null;
    }
  };

  return (
    <Dialog open={open} onOpenChange={isOpen => !isOpen && onClose()}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Detail SHU Anggota</DialogTitle>
        </DialogHeader>

        <div className='space-y-6'>
          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Informasi Anggota
            </h3>
            <div className='grid grid-cols-2 gap-3'>
              <div>
                <p className='text-sm text-muted-foreground'>No. Anggota</p>
                <p className='font-medium'>{member.memberId}</p>
              </div>
              <div>
                <p className='text-sm text-muted-foreground'>Nama</p>
                <p className='font-medium'>{member.name}</p>
              </div>
            </div>
          </div>

          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Rincian Simpanan
            </h3>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Jenis Simpanan</TableHead>
                  <TableHead className='text-right'>Jumlah</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                <TableRow>
                  <TableCell>Simpanan Pokok</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(member.simpananPokok)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Simpanan Wajib</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(member.simpananWajib)}
                  </TableCell>
                </TableRow>
                <TableRow>
                  <TableCell>Simpanan Sukarela</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(member.simpananSukarela)}
                  </TableCell>
                </TableRow>
              </TableBody>
              <TableFooter>
                <TableRow className='font-semibold'>
                  <TableCell>Total Simpanan</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(member.totalSimpanan)}
                  </TableCell>
                </TableRow>
              </TableFooter>
            </Table>
          </div>

          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Total Pinjaman
            </h3>
            <p className='text-lg font-semibold'>
              {formatRupiah(member.totalPinjaman)}
            </p>
          </div>

          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Perhitungan Jasa Modal Anggota (JMA)
            </h3>
            <div className='mb-2 rounded bg-muted/50 p-3 text-sm font-mono'>
              JMA = (Simpanan_i / Total_Simpanan) x Alokasi x SHU_Neto
            </div>
            <div className='space-y-1 text-sm'>
              <p>
                Simpanan Anggota:{' '}
                <span className='font-medium'>
                  {formatRupiah(member.totalSimpanan)}
                </span>
              </p>
              <p>
                Alokasi Jasa Modal (20%):{' '}
                <span className='font-medium'>{formatRupiah(ALOKASI_JMA)}</span>
              </p>
              <p className='pt-1 text-base font-semibold'>
                JMA: {formatRupiah(member.jma)}
              </p>
            </div>
          </div>

          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Perhitungan Jasa Usaha Anggota (JUA)
            </h3>
            <div className='mb-2 rounded bg-muted/50 p-3 text-sm font-mono'>
              JUA = (Pinjaman_i / Total_Pinjaman) x Alokasi x SHU_Neto
            </div>
            <div className='space-y-1 text-sm'>
              <p>
                Pinjaman Anggota:{' '}
                <span className='font-medium'>
                  {formatRupiah(member.totalPinjaman)}
                </span>
              </p>
              <p>
                Alokasi Jasa Usaha (25%):{' '}
                <span className='font-medium'>{formatRupiah(ALOKASI_JUA)}</span>
              </p>
              <p className='pt-1 text-base font-semibold'>
                JUA: {formatRupiah(member.jua)}
              </p>
            </div>
          </div>

          <div className='rounded-lg border border-primary/30 bg-primary/5 p-4'>
            <h3 className='mb-2 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Total SHU Anggota
            </h3>
            <p className='text-2xl font-bold text-primary'>
              {formatRupiah(member.totalShu)}
            </p>
          </div>

          <div className='rounded-lg border p-4'>
            <h3 className='mb-3 text-sm font-semibold text-muted-foreground uppercase tracking-wide'>
              Status Pembayaran
            </h3>
            {getStatusBadge(member.status)}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
