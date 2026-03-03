'use client';

import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import PenaltyPaymentForm from './PenaltyPaymentForm';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

const penalties = [
  {
    id: '1',
    memberId: 'A-005',
    memberName: 'Eko Prasetyo',
    loanId: 'L-005',
    angsuranKe: 5,
    hariTerlambat: 15,
    jumlahAngsuran: 1250000,
    totalDenda: 187500,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '2',
    memberId: 'A-009',
    memberName: 'Irfan Hakim',
    loanId: 'L-009',
    angsuranKe: 3,
    hariTerlambat: 25,
    jumlahAngsuran: 850000,
    totalDenda: 212500,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '3',
    memberId: 'A-013',
    memberName: 'Megawati Putri',
    loanId: 'L-013',
    angsuranKe: 7,
    hariTerlambat: 10,
    jumlahAngsuran: 1500000,
    totalDenda: 150000,
    status: 'sudah_bayar' as const,
    tanggalBayar: '2024-12-10',
  },
  {
    id: '4',
    memberId: 'A-003',
    memberName: 'Ahmad Hidayat',
    loanId: 'L-003',
    angsuranKe: 9,
    hariTerlambat: 45,
    jumlahAngsuran: 1800000,
    totalDenda: 810000,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '5',
    memberId: 'A-018',
    memberName: 'Surya Darma',
    loanId: 'L-018',
    angsuranKe: 4,
    hariTerlambat: 8,
    jumlahAngsuran: 950000,
    totalDenda: 76000,
    status: 'sudah_bayar' as const,
    tanggalBayar: '2024-12-05',
  },
  {
    id: '6',
    memberId: 'A-020',
    memberName: 'Umar Faruq',
    loanId: 'L-020',
    angsuranKe: 6,
    hariTerlambat: 20,
    jumlahAngsuran: 1350000,
    totalDenda: 270000,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '7',
    memberId: 'A-016',
    memberName: 'Purnomo Adi',
    loanId: 'L-016',
    angsuranKe: 11,
    hariTerlambat: 5,
    jumlahAngsuran: 2100000,
    totalDenda: 105000,
    status: 'sudah_bayar' as const,
    tanggalBayar: '2024-12-08',
  },
  {
    id: '8',
    memberId: 'A-023',
    memberName: 'Yusuf Ibrahim',
    loanId: 'L-023',
    angsuranKe: 8,
    hariTerlambat: 30,
    jumlahAngsuran: 1650000,
    totalDenda: 495000,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '9',
    memberId: 'A-007',
    memberName: 'Gunawan Setiawan',
    loanId: 'L-007',
    angsuranKe: 12,
    hariTerlambat: 12,
    jumlahAngsuran: 1100000,
    totalDenda: 132000,
    status: 'sudah_bayar' as const,
    tanggalBayar: '2024-12-12',
  },
  {
    id: '10',
    memberId: 'A-012',
    memberName: 'Lukman Hakim',
    loanId: 'L-012',
    angsuranKe: 5,
    hariTerlambat: 18,
    jumlahAngsuran: 1400000,
    totalDenda: 252000,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
  {
    id: '11',
    memberId: 'A-010',
    memberName: 'Joko Widodo',
    loanId: 'L-010',
    angsuranKe: 2,
    hariTerlambat: 3,
    jumlahAngsuran: 2500000,
    totalDenda: 75000,
    status: 'sudah_bayar' as const,
    tanggalBayar: '2024-12-03',
  },
  {
    id: '12',
    memberId: 'A-008',
    memberName: 'Hesti Purnamasari',
    loanId: 'L-008',
    angsuranKe: 10,
    hariTerlambat: 7,
    jumlahAngsuran: 1900000,
    totalDenda: 133000,
    status: 'belum_bayar' as const,
    tanggalBayar: '',
  },
];

export default function PenaltyListTable() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('semua');
  const [paymentOpen, setPaymentOpen] = useState(false);
  const [selectedPenalty, setSelectedPenalty] = useState<
    (typeof penalties)[0] | null
  >(null);

  const filtered = penalties.filter(p => {
    const matchSearch =
      p.memberName.toLowerCase().includes(search.toLowerCase()) ||
      p.memberId.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'semua' || p.status === statusFilter;
    return matchSearch && matchStatus;
  });

  return (
    <div className='space-y-4'>
      <div className='flex flex-col gap-3 sm:flex-row'>
        <Input
          placeholder='Cari anggota...'
          value={search}
          onChange={e => setSearch(e.target.value)}
          className='sm:max-w-xs'
        />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className='w-[180px]'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='semua'>Semua Status</SelectItem>
            <SelectItem value='belum_bayar'>Belum Bayar</SelectItem>
            <SelectItem value='sudah_bayar'>Sudah Bayar</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className='rounded-lg border'>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>No</TableHead>
              <TableHead>Anggota</TableHead>
              <TableHead>Pinjaman</TableHead>
              <TableHead>Angsuran Ke</TableHead>
              <TableHead>Hari Terlambat</TableHead>
              <TableHead className='text-right'>Jumlah Denda</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Aksi</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((p, i) => (
              <TableRow key={p.id}>
                <TableCell>{i + 1}</TableCell>
                <TableCell>
                  <div>
                    <p className='font-medium'>{p.memberName}</p>
                    <p className='text-xs text-muted-foreground'>
                      {p.memberId}
                    </p>
                  </div>
                </TableCell>
                <TableCell>{p.loanId}</TableCell>
                <TableCell>Ke-{p.angsuranKe}</TableCell>
                <TableCell>{p.hariTerlambat} hari</TableCell>
                <TableCell className='text-right font-medium'>
                  {formatRupiah(p.totalDenda)}
                </TableCell>
                <TableCell>
                  <Badge
                    variant={
                      p.status === 'sudah_bayar' ? 'success' : 'destructive'
                    }
                  >
                    {p.status === 'sudah_bayar' ? 'Sudah Bayar' : 'Belum Bayar'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {p.status === 'belum_bayar' && (
                    <Button
                      size='sm'
                      variant='outline'
                      onClick={() => {
                        setSelectedPenalty(p);
                        setPaymentOpen(true);
                      }}
                    >
                      Bayar
                    </Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <PenaltyPaymentForm
        open={paymentOpen}
        onClose={() => {
          setPaymentOpen(false);
          setSelectedPenalty(null);
        }}
        penalty={
          selectedPenalty
            ? {
                memberId: selectedPenalty.memberId,
                memberName: selectedPenalty.memberName,
                totalDenda: selectedPenalty.totalDenda,
                hariTerlambat: selectedPenalty.hariTerlambat,
                angsuranKe: selectedPenalty.angsuranKe,
              }
            : undefined
        }
      />
    </div>
  );
}
