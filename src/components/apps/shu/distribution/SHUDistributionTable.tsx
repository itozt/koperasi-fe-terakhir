'use client';

import React, { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableFooter,
} from '@/components/ui/table';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { SHUMemberDetail } from './SHUMemberDetail';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

type MemberStatus = 'sudah_dibayar' | 'belum_dibayar' | 'sebagian';

type SortField =
  | 'memberId'
  | 'name'
  | 'simpananPokok'
  | 'simpananWajib'
  | 'simpananSukarela'
  | 'totalSimpanan'
  | 'totalPinjaman'
  | 'jma'
  | 'jua'
  | 'totalShu'
  | 'status';

type SortDirection = 'asc' | 'desc';

interface SHUMember {
  id: number;
  memberId: string;
  name: string;
  simpananPokok: number;
  simpananWajib: number;
  simpananSukarela: number;
  totalSimpanan: number;
  totalPinjaman: number;
  jma: number;
  jua: number;
  totalShu: number;
  status: MemberStatus;
}

const rawMembers = [
  {
    id: 1,
    memberId: 'A-001',
    name: 'Budi Santoso',
    simpananPokok: 500000,
    simpananWajib: 3600000,
    simpananSukarela: 15000000,
    totalPinjaman: 25000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 2,
    memberId: 'A-002',
    name: 'Siti Rahayu',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 8000000,
    totalPinjaman: 15000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 3,
    memberId: 'A-003',
    name: 'Agus Widodo',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 20000000,
    totalPinjaman: 30000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 4,
    memberId: 'A-004',
    name: 'Dewi Lestari',
    simpananPokok: 300000,
    simpananWajib: 1800000,
    simpananSukarela: 5000000,
    totalPinjaman: 10000000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 5,
    memberId: 'A-005',
    name: 'Hendra Gunawan',
    simpananPokok: 500000,
    simpananWajib: 3600000,
    simpananSukarela: 12000000,
    totalPinjaman: 20000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 6,
    memberId: 'A-006',
    name: 'Sri Wahyuni',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 6000000,
    totalPinjaman: 8000000,
    status: 'sebagian' as MemberStatus,
  },
  {
    id: 7,
    memberId: 'A-007',
    name: 'Bambang Purnomo',
    simpananPokok: 500000,
    simpananWajib: 6000000,
    simpananSukarela: 25000000,
    totalPinjaman: 35000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 8,
    memberId: 'A-008',
    name: 'Rina Marlina',
    simpananPokok: 300000,
    simpananWajib: 1200000,
    simpananSukarela: 3000000,
    totalPinjaman: 5000000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 9,
    memberId: 'A-009',
    name: 'Joko Prasetyo',
    simpananPokok: 500000,
    simpananWajib: 4200000,
    simpananSukarela: 18000000,
    totalPinjaman: 28000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 10,
    memberId: 'A-010',
    name: 'Ani Suryani',
    simpananPokok: 300000,
    simpananWajib: 3000000,
    simpananSukarela: 10000000,
    totalPinjaman: 12000000,
    status: 'sebagian' as MemberStatus,
  },
  {
    id: 11,
    memberId: 'A-011',
    name: 'Dedi Kurniawan',
    simpananPokok: 500000,
    simpananWajib: 5400000,
    simpananSukarela: 22000000,
    totalPinjaman: 32000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 12,
    memberId: 'A-012',
    name: 'Yuli Hastuti',
    simpananPokok: 300000,
    simpananWajib: 1800000,
    simpananSukarela: 4000000,
    totalPinjaman: 7000000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 13,
    memberId: 'A-013',
    name: 'Eko Saputra',
    simpananPokok: 500000,
    simpananWajib: 3600000,
    simpananSukarela: 14000000,
    totalPinjaman: 22000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 14,
    memberId: 'A-014',
    name: 'Nurul Hidayah',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 7000000,
    totalPinjaman: 9000000,
    status: 'sebagian' as MemberStatus,
  },
  {
    id: 15,
    memberId: 'A-015',
    name: 'Wahyu Setiawan',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 16000000,
    totalPinjaman: 24000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 16,
    memberId: 'A-016',
    name: 'Ratna Sari',
    simpananPokok: 300000,
    simpananWajib: 1200000,
    simpananSukarela: 2500000,
    totalPinjaman: 4000000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 17,
    memberId: 'A-017',
    name: 'Arief Budiman',
    simpananPokok: 500000,
    simpananWajib: 3000000,
    simpananSukarela: 11000000,
    totalPinjaman: 18000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 18,
    memberId: 'A-018',
    name: 'Endang Supriyati',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 9000000,
    totalPinjaman: 11000000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 19,
    memberId: 'A-019',
    name: 'Rizky Firmansyah',
    simpananPokok: 500000,
    simpananWajib: 5400000,
    simpananSukarela: 23000000,
    totalPinjaman: 33000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 20,
    memberId: 'A-020',
    name: 'Lina Marliana',
    simpananPokok: 300000,
    simpananWajib: 1800000,
    simpananSukarela: 4500000,
    totalPinjaman: 6000000,
    status: 'sebagian' as MemberStatus,
  },
  {
    id: 21,
    memberId: 'A-021',
    name: 'Teguh Prabowo',
    simpananPokok: 500000,
    simpananWajib: 4200000,
    simpananSukarela: 17000000,
    totalPinjaman: 26000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 22,
    memberId: 'A-022',
    name: 'Fitri Handayani',
    simpananPokok: 300000,
    simpananWajib: 1200000,
    simpananSukarela: 3500000,
    totalPinjaman: 5500000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 23,
    memberId: 'A-023',
    name: 'Suparman Hadi',
    simpananPokok: 500000,
    simpananWajib: 3600000,
    simpananSukarela: 13000000,
    totalPinjaman: 21000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
  {
    id: 24,
    memberId: 'A-024',
    name: 'Kartini Dewi',
    simpananPokok: 300000,
    simpananWajib: 2400000,
    simpananSukarela: 6500000,
    totalPinjaman: 8500000,
    status: 'belum_dibayar' as MemberStatus,
  },
  {
    id: 25,
    memberId: 'A-025',
    name: 'Mulyadi Rahman',
    simpananPokok: 500000,
    simpananWajib: 4800000,
    simpananSukarela: 19000000,
    totalPinjaman: 27000000,
    status: 'sudah_dibayar' as MemberStatus,
  },
];

const SHU_NETO = 157500000;
const ALOKASI_JMA_PERSEN = 0.2;
const ALOKASI_JUA_PERSEN = 0.25;
const ALOKASI_JMA = SHU_NETO * ALOKASI_JMA_PERSEN;
const ALOKASI_JUA = SHU_NETO * ALOKASI_JUA_PERSEN;

const sumAllSimpanan = rawMembers.reduce(
  (acc, m) => acc + m.simpananPokok + m.simpananWajib + m.simpananSukarela,
  0,
);
const sumAllPinjaman = rawMembers.reduce((acc, m) => acc + m.totalPinjaman, 0);

const members: SHUMember[] = rawMembers.map(m => {
  const totalSimpanan = m.simpananPokok + m.simpananWajib + m.simpananSukarela;
  const jma = (totalSimpanan / sumAllSimpanan) * ALOKASI_JMA;
  const jua = (m.totalPinjaman / sumAllPinjaman) * ALOKASI_JUA;
  const totalShu = jma + jua;

  return {
    ...m,
    totalSimpanan,
    jma: Math.round(jma),
    jua: Math.round(jua),
    totalShu: Math.round(totalShu),
  };
});

export function SHUDistributionTable() {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortField, setSortField] = useState<SortField>('memberId');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [statusFilter, setStatusFilter] = useState<string>('semua');
  const [selectedMember, setSelectedMember] = useState<SHUMember | null>(null);
  const [detailOpen, setDetailOpen] = useState(false);

  const filteredAndSorted = useMemo(() => {
    let data = [...members];

    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      data = data.filter(
        m =>
          m.name.toLowerCase().includes(query) ||
          m.memberId.toLowerCase().includes(query),
      );
    }

    if (statusFilter !== 'semua') {
      data = data.filter(m => m.status === statusFilter);
    }

    data.sort((a, b) => {
      const aVal = a[sortField];
      const bVal = b[sortField];

      if (typeof aVal === 'string' && typeof bVal === 'string') {
        return sortDirection === 'asc'
          ? aVal.localeCompare(bVal)
          : bVal.localeCompare(aVal);
      }

      if (typeof aVal === 'number' && typeof bVal === 'number') {
        return sortDirection === 'asc' ? aVal - bVal : bVal - aVal;
      }

      return 0;
    });

    return data;
  }, [searchQuery, sortField, sortDirection, statusFilter]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAndSorted.length / itemsPerPage),
  );
  const paginatedData = filteredAndSorted.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const renderSortIndicator = (field: SortField) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? ' \u25B2' : ' \u25BC';
  };

  const handleRowClick = (member: SHUMember) => {
    setSelectedMember(member);
    setDetailOpen(true);
  };

  const totals = useMemo(() => {
    return filteredAndSorted.reduce(
      (acc, m) => ({
        simpananPokok: acc.simpananPokok + m.simpananPokok,
        simpananWajib: acc.simpananWajib + m.simpananWajib,
        simpananSukarela: acc.simpananSukarela + m.simpananSukarela,
        totalSimpanan: acc.totalSimpanan + m.totalSimpanan,
        totalPinjaman: acc.totalPinjaman + m.totalPinjaman,
        jma: acc.jma + m.jma,
        jua: acc.jua + m.jua,
        totalShu: acc.totalShu + m.totalShu,
      }),
      {
        simpananPokok: 0,
        simpananWajib: 0,
        simpananSukarela: 0,
        totalSimpanan: 0,
        totalPinjaman: 0,
        jma: 0,
        jua: 0,
        totalShu: 0,
      },
    );
  }, [filteredAndSorted]);

  const getStatusBadge = (status: MemberStatus) => {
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

  const sortableHeader = (label: string, field: SortField) => (
    <TableHead
      className='cursor-pointer select-none whitespace-nowrap hover:bg-muted/50'
      onClick={() => handleSort(field)}
    >
      {label}
      {renderSortIndicator(field)}
    </TableHead>
  );

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Tabel Distribusi SHU Anggota</CardTitle>
        </CardHeader>
        <CardContent>
          <div className='mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between'>
            <Input
              placeholder='Cari nama atau no. anggota...'
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              className='max-w-sm'
            />
            <Select
              value={statusFilter}
              onValueChange={val => {
                setStatusFilter(val);
                setCurrentPage(1);
              }}
            >
              <SelectTrigger className='w-[200px]'>
                <SelectValue placeholder='Filter Status' />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='semua'>Semua</SelectItem>
                <SelectItem value='belum_dibayar'>Belum Dibayar</SelectItem>
                <SelectItem value='sudah_dibayar'>Sudah Dibayar</SelectItem>
                <SelectItem value='sebagian'>Sebagian</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className='overflow-x-auto rounded-md border'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className='w-[50px]'>No</TableHead>
                  {sortableHeader('No. Anggota', 'memberId')}
                  {sortableHeader('Nama', 'name')}
                  {sortableHeader('Simp. Pokok', 'simpananPokok')}
                  {sortableHeader('Simp. Wajib', 'simpananWajib')}
                  {sortableHeader('Simp. Sukarela', 'simpananSukarela')}
                  {sortableHeader('Total Simpanan', 'totalSimpanan')}
                  {sortableHeader('Total Pinjaman', 'totalPinjaman')}
                  {sortableHeader('JMA', 'jma')}
                  {sortableHeader('JUA', 'jua')}
                  {sortableHeader('Total SHU', 'totalShu')}
                  {sortableHeader('Status', 'status')}
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedData.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={12}
                      className='text-center py-8 text-muted-foreground'
                    >
                      Tidak ada data ditemukan.
                    </TableCell>
                  </TableRow>
                ) : (
                  paginatedData.map((member, idx) => (
                    <TableRow
                      key={member.id}
                      className='cursor-pointer hover:bg-muted/50'
                      onClick={() => handleRowClick(member)}
                    >
                      <TableCell>
                        {(currentPage - 1) * itemsPerPage + idx + 1}
                      </TableCell>
                      <TableCell className='font-medium'>
                        {member.memberId}
                      </TableCell>
                      <TableCell>{member.name}</TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.simpananPokok)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.simpananWajib)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.simpananSukarela)}
                      </TableCell>
                      <TableCell className='text-right font-medium'>
                        {formatRupiah(member.totalSimpanan)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.totalPinjaman)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.jma)}
                      </TableCell>
                      <TableCell className='text-right'>
                        {formatRupiah(member.jua)}
                      </TableCell>
                      <TableCell className='text-right font-semibold'>
                        {formatRupiah(member.totalShu)}
                      </TableCell>
                      <TableCell>{getStatusBadge(member.status)}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
              <TableFooter>
                <TableRow className='font-semibold'>
                  <TableCell colSpan={3} className='text-right'>
                    Total
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.simpananPokok)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.simpananWajib)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.simpananSukarela)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.totalSimpanan)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.totalPinjaman)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.jma)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.jua)}
                  </TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(totals.totalShu)}
                  </TableCell>
                  <TableCell />
                </TableRow>
              </TableFooter>
            </Table>
          </div>

          <div className='mt-4 flex items-center justify-between'>
            <p className='text-sm text-muted-foreground'>
              Menampilkan{' '}
              {filteredAndSorted.length === 0
                ? 0
                : (currentPage - 1) * itemsPerPage + 1}
              {' - '}
              {Math.min(
                currentPage * itemsPerPage,
                filteredAndSorted.length,
              )}{' '}
              dari {filteredAndSorted.length} data
            </p>
            <div className='flex items-center gap-2'>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
              >
                Previous
              </Button>
              <span className='text-sm'>
                Halaman {currentPage} dari {totalPages}
              </span>
              <Button
                variant='outline'
                size='sm'
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
              >
                Next
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {selectedMember && (
        <SHUMemberDetail
          member={selectedMember}
          open={detailOpen}
          onClose={() => {
            setDetailOpen(false);
            setSelectedMember(null);
          }}
        />
      )}
    </>
  );
}
