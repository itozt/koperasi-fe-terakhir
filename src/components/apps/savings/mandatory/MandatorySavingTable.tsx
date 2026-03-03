'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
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

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface MandatorySavingMember {
  memberId: string;
  name: string;
  simpananPokok: number;
  simpananWajibPerBulan: number;
  totalSimpananWajib: number;
  tunggakanBulan: number;
  status: 'lunas' | 'tunggakan';
}

const mockData: MandatorySavingMember[] = [
  {
    memberId: 'KOP-001',
    name: 'Budi Santoso',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-002',
    name: 'Siti Rahayu',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4400000,
    tunggakanBulan: 2,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-003',
    name: 'Ahmad Hidayat',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 6000000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-004',
    name: 'Dewi Lestari',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-005',
    name: 'Eko Prasetyo',
    simpananPokok: 500000,
    simpananWajibPerBulan: 300000,
    totalSimpananWajib: 6600000,
    tunggakanBulan: 1,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-006',
    name: 'Fitri Handayani',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-007',
    name: 'Gunawan Wibowo',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 5500000,
    tunggakanBulan: 3,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-008',
    name: 'Hesti Purnama',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-009',
    name: 'Irfan Hakim',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4600000,
    tunggakanBulan: 1,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-010',
    name: 'Joko Widodo',
    simpananPokok: 500000,
    simpananWajibPerBulan: 300000,
    totalSimpananWajib: 7200000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-011',
    name: 'Kartini Sari',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-012',
    name: 'Lukman Harun',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 5250000,
    tunggakanBulan: 4,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-013',
    name: 'Maya Indah',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-014',
    name: 'Nugroho Adi',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-015',
    name: 'Olivia Putri',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 5750000,
    tunggakanBulan: 2,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-016',
    name: 'Putra Ramadhan',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-017',
    name: 'Ratna Dewi',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-018',
    name: 'Surya Dharma',
    simpananPokok: 500000,
    simpananWajibPerBulan: 300000,
    totalSimpananWajib: 7200000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-019',
    name: 'Tri Wahyuni',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-020',
    name: 'Umar Faruq',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 5500000,
    tunggakanBulan: 1,
    status: 'tunggakan',
  },
  {
    memberId: 'KOP-021',
    name: 'Vina Maharani',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-022',
    name: 'Wahyu Nugraha',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-023',
    name: 'Xena Putri',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4600000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-024',
    name: 'Yusuf Maulana',
    simpananPokok: 500000,
    simpananWajibPerBulan: 250000,
    totalSimpananWajib: 5500000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
  {
    memberId: 'KOP-025',
    name: 'Zahra Amelia',
    simpananPokok: 500000,
    simpananWajibPerBulan: 200000,
    totalSimpananWajib: 4800000,
    tunggakanBulan: 0,
    status: 'lunas',
  },
];

type SortKey = keyof MandatorySavingMember;
type SortDirection = 'asc' | 'desc';

export default function MandatorySavingTable() {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('memberId');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const sortIndicator = (key: SortKey) => {
    if (sortKey !== key) return '';
    return sortDirection === 'asc' ? ' \u2191' : ' \u2193';
  };

  const filteredAndSorted = useMemo(() => {
    let data = [...mockData];
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        m =>
          m.memberId.toLowerCase().includes(q) ||
          m.name.toLowerCase().includes(q),
      );
    }
    data.sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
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
  }, [search, sortKey, sortDirection]);

  const totalPages = Math.ceil(filteredAndSorted.length / pageSize);
  const paginatedData = filteredAndSorted.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  );

  const totals = useMemo(() => {
    return filteredAndSorted.reduce(
      (acc, m) => ({
        simpananPokok: acc.simpananPokok + m.simpananPokok,
        totalSimpananWajib: acc.totalSimpananWajib + m.totalSimpananWajib,
      }),
      { simpananPokok: 0, totalSimpananWajib: 0 },
    );
  }, [filteredAndSorted]);

  return (
    <div className='space-y-4'>
      <div className='flex items-center gap-4'>
        <Input
          placeholder='Cari nama atau no. anggota...'
          value={search}
          onChange={e => {
            setSearch(e.target.value);
            setCurrentPage(1);
          }}
          className='max-w-sm'
        />
        <span className='text-sm text-muted-foreground'>
          {filteredAndSorted.length} anggota ditemukan
        </span>
      </div>

      <div className='rounded-md border'>
        <Table>
          <TableHeader>
            <TableRow className='bg-stone-50 dark:bg-stone-800'>
              <TableHead className='w-[50px]'>No</TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground'
                onClick={() => handleSort('memberId')}
              >
                No. Anggota{sortIndicator('memberId')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground'
                onClick={() => handleSort('name')}
              >
                Nama{sortIndicator('name')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-right'
                onClick={() => handleSort('simpananPokok')}
              >
                Simp. Pokok{sortIndicator('simpananPokok')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-right'
                onClick={() => handleSort('simpananWajibPerBulan')}
              >
                Wajib/Bulan{sortIndicator('simpananWajibPerBulan')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-right'
                onClick={() => handleSort('totalSimpananWajib')}
              >
                Total Wajib{sortIndicator('totalSimpananWajib')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-center'
                onClick={() => handleSort('tunggakanBulan')}
              >
                Tunggakan{sortIndicator('tunggakanBulan')}
              </TableHead>
              <TableHead className='text-center'>Status</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((member, index) => (
              <TableRow
                key={member.memberId}
                className={
                  member.status === 'tunggakan'
                    ? 'bg-red-50 hover:bg-red-100 dark:bg-red-950/30 dark:hover:bg-red-950/50'
                    : ''
                }
              >
                <TableCell className='font-medium'>
                  {(currentPage - 1) * pageSize + index + 1}
                </TableCell>
                <TableCell className='font-mono text-sm'>
                  {member.memberId}
                </TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(member.simpananPokok)}
                </TableCell>
                <TableCell className='text-right'>
                  {formatRupiah(member.simpananWajibPerBulan)}
                </TableCell>
                <TableCell className='text-right font-semibold'>
                  {formatRupiah(member.totalSimpananWajib)}
                </TableCell>
                <TableCell className='text-center'>
                  {member.tunggakanBulan > 0
                    ? `${member.tunggakanBulan} bulan`
                    : '-'}
                </TableCell>
                <TableCell className='text-center'>
                  {member.status === 'lunas' ? (
                    <Badge variant='success'>Lunas</Badge>
                  ) : (
                    <Badge variant='destructive'>
                      Tunggakan {member.tunggakanBulan} Bulan
                    </Badge>
                  )}
                </TableCell>
              </TableRow>
            ))}
            {paginatedData.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className='text-center py-8 text-muted-foreground'
                >
                  Tidak ada data ditemukan
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <div className='flex items-center justify-between rounded-md border bg-stone-50 px-4 py-3 dark:bg-stone-800'>
        <div className='flex gap-6 text-sm'>
          <span>
            <strong>Total Simp. Pokok:</strong>{' '}
            {formatRupiah(totals.simpananPokok)}
          </span>
          <span>
            <strong>Total Simp. Wajib:</strong>{' '}
            {formatRupiah(totals.totalSimpananWajib)}
          </span>
        </div>
      </div>

      <div className='flex items-center justify-between'>
        <p className='text-sm text-muted-foreground'>
          Menampilkan {(currentPage - 1) * pageSize + 1}-
          {Math.min(currentPage * pageSize, filteredAndSorted.length)} dari{' '}
          {filteredAndSorted.length} data
        </p>
        <div className='flex items-center gap-2'>
          <Button
            variant='outline'
            size='sm'
            onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            disabled={currentPage === 1}
          >
            Sebelumnya
          </Button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
            <Button
              key={page}
              variant={page === currentPage ? 'default' : 'outline'}
              size='sm'
              onClick={() => setCurrentPage(page)}
            >
              {page}
            </Button>
          ))}
          <Button
            variant='outline'
            size='sm'
            onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            disabled={currentPage === totalPages}
          >
            Selanjutnya
          </Button>
        </div>
      </div>
    </div>
  );
}
