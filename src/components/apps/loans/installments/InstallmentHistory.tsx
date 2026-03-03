'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

interface PaymentRecord {
  id: string;
  tanggal: string;
  anggota: string;
  memberId: string;
  loanId: string;
  angsuranKe: number;
  pokok: number;
  bunga: number;
  denda: number;
  total: number;
  sisaPokok: number;
}

const mockPayments: PaymentRecord[] = [
  {
    id: 'PAY-001',
    tanggal: '2026-02-03',
    anggota: 'Ahmad Subarjo',
    memberId: 'M001',
    loanId: 'PJM-2026-001',
    angsuranKe: 8,
    pokok: 1041667,
    bunga: 250000,
    denda: 0,
    total: 1291667,
    sisaPokok: 16666664,
  },
  {
    id: 'PAY-002',
    tanggal: '2026-02-02',
    anggota: 'Siti Rahayu',
    memberId: 'M002',
    loanId: 'PJM-2026-002',
    angsuranKe: 4,
    pokok: 1250000,
    bunga: 150000,
    denda: 0,
    total: 1400000,
    sisaPokok: 10000000,
  },
  {
    id: 'PAY-003',
    tanggal: '2026-02-01',
    anggota: 'Eko Prasetyo',
    memberId: 'M005',
    loanId: 'PJM-2026-005',
    angsuranKe: 2,
    pokok: 1250000,
    bunga: 300000,
    denda: 0,
    total: 1550000,
    sisaPokok: 27500000,
  },
  {
    id: 'PAY-004',
    tanggal: '2026-01-30',
    anggota: 'Siti Rahayu',
    memberId: 'M002',
    loanId: 'PJM-2026-007',
    angsuranKe: 3,
    pokok: 1333333,
    bunga: 80000,
    denda: 0,
    total: 1413333,
    sisaPokok: 4000000,
  },
  {
    id: 'PAY-005',
    tanggal: '2026-01-28',
    anggota: 'Ahmad Subarjo',
    memberId: 'M001',
    loanId: 'PJM-2026-001',
    angsuranKe: 7,
    pokok: 1041667,
    bunga: 250000,
    denda: 0,
    total: 1291667,
    sisaPokok: 17708331,
  },
  {
    id: 'PAY-006',
    tanggal: '2026-01-25',
    anggota: 'Budi Santoso',
    memberId: 'M003',
    loanId: 'PJM-2026-008',
    angsuranKe: 1,
    pokok: 1000000,
    bunga: 120000,
    denda: 0,
    total: 1120000,
    sisaPokok: 11000000,
  },
  {
    id: 'PAY-007',
    tanggal: '2026-01-22',
    anggota: 'Siti Rahayu',
    memberId: 'M002',
    loanId: 'PJM-2026-012',
    angsuranKe: 6,
    pokok: 1000000,
    bunga: 180000,
    denda: 25800,
    total: 1205800,
    sisaPokok: 12000000,
  },
  {
    id: 'PAY-008',
    tanggal: '2026-01-20',
    anggota: 'Dewi Lestari',
    memberId: 'M004',
    loanId: 'PJM-2026-009',
    angsuranKe: 1,
    pokok: 1111111,
    bunga: 400000,
    denda: 0,
    total: 1511111,
    sisaPokok: 38888889,
  },
  {
    id: 'PAY-009',
    tanggal: '2026-01-18',
    anggota: 'Eko Prasetyo',
    memberId: 'M005',
    loanId: 'PJM-2026-005',
    angsuranKe: 1,
    pokok: 1250000,
    bunga: 300000,
    denda: 0,
    total: 1550000,
    sisaPokok: 28750000,
  },
  {
    id: 'PAY-010',
    tanggal: '2026-01-15',
    anggota: 'Ahmad Subarjo',
    memberId: 'M001',
    loanId: 'PJM-2026-001',
    angsuranKe: 6,
    pokok: 1041667,
    bunga: 250000,
    denda: 15000,
    total: 1306667,
    sisaPokok: 18749998,
  },
];

const ITEMS_PER_PAGE = 5;

export default function InstallmentHistory() {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    if (!search.trim()) return mockPayments;
    const q = search.toLowerCase();
    return mockPayments.filter(
      p =>
        p.anggota.toLowerCase().includes(q) ||
        p.memberId.toLowerCase().includes(q) ||
        p.loanId.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q),
    );
  }, [search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  return (
    <Card>
      <CardHeader className='pb-3'>
        <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
          <CardTitle className='text-base'>
            Riwayat Pembayaran Angsuran
          </CardTitle>
          <Input
            placeholder='Cari nama, no. anggota, atau no. pinjaman...'
            className='max-w-xs'
            value={search}
            onChange={e => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className='w-12'>No</TableHead>
              <TableHead>Tanggal</TableHead>
              <TableHead>Anggota</TableHead>
              <TableHead className='text-center'>Angsuran Ke</TableHead>
              <TableHead className='text-right'>Pokok</TableHead>
              <TableHead className='text-right'>Bunga</TableHead>
              <TableHead className='text-right'>Denda</TableHead>
              <TableHead className='text-right'>Total</TableHead>
              <TableHead className='text-right'>Sisa Pokok</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginated.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={9}
                  className='text-center py-8 text-muted-foreground'
                >
                  Tidak ada data pembayaran
                </TableCell>
              </TableRow>
            ) : (
              paginated.map((p, idx) => (
                <TableRow key={p.id}>
                  <TableCell>{(page - 1) * ITEMS_PER_PAGE + idx + 1}</TableCell>
                  <TableCell>{p.tanggal}</TableCell>
                  <TableCell>
                    <div>
                      <p className='font-medium'>{p.anggota}</p>
                      <p className='text-xs text-muted-foreground'>
                        {p.loanId}
                      </p>
                    </div>
                  </TableCell>
                  <TableCell className='text-center'>{p.angsuranKe}</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(p.pokok)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(p.bunga)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {p.denda > 0 ? (
                      <span className='text-red-600'>
                        {formatRupiah(p.denda)}
                      </span>
                    ) : (
                      '-'
                    )}
                  </TableCell>
                  <TableCell className='text-right font-medium'>
                    {formatRupiah(p.total)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(p.sisaPokok)}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>

        {totalPages > 1 && (
          <div className='flex items-center justify-between mt-4'>
            <p className='text-sm text-muted-foreground'>
              Menampilkan {(page - 1) * ITEMS_PER_PAGE + 1}-
              {Math.min(page * ITEMS_PER_PAGE, filtered.length)} dari{' '}
              {filtered.length} data
            </p>
            <div className='flex gap-2'>
              <Button
                variant='outline'
                size='sm'
                disabled={page <= 1}
                onClick={() => setPage(page - 1)}
              >
                Sebelumnya
              </Button>
              <Button
                variant='outline'
                size='sm'
                disabled={page >= totalPages}
                onClick={() => setPage(page + 1)}
              >
                Selanjutnya
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
