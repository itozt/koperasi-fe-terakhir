'use client';

import { useState, useMemo } from 'react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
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

interface VoluntarySavingMember {
  memberId: string;
  name: string;
  saldo: number;
  totalSetor: number;
  totalTarik: number;
  lastTransaction: string;
}

const mockData: VoluntarySavingMember[] = [
  {
    memberId: 'KOP-001',
    name: 'Budi Santoso',
    saldo: 15500000,
    totalSetor: 18000000,
    totalTarik: 2500000,
    lastTransaction: '2024-12-15',
  },
  {
    memberId: 'KOP-002',
    name: 'Siti Rahayu',
    saldo: 8200000,
    totalSetor: 10500000,
    totalTarik: 2300000,
    lastTransaction: '2024-12-20',
  },
  {
    memberId: 'KOP-003',
    name: 'Ahmad Hidayat',
    saldo: 22000000,
    totalSetor: 25000000,
    totalTarik: 3000000,
    lastTransaction: '2024-12-18',
  },
  {
    memberId: 'KOP-004',
    name: 'Dewi Lestari',
    saldo: 12300000,
    totalSetor: 14000000,
    totalTarik: 1700000,
    lastTransaction: '2024-12-22',
  },
  {
    memberId: 'KOP-005',
    name: 'Eko Prasetyo',
    saldo: 31500000,
    totalSetor: 35000000,
    totalTarik: 3500000,
    lastTransaction: '2024-12-10',
  },
  {
    memberId: 'KOP-006',
    name: 'Fitri Handayani',
    saldo: 7800000,
    totalSetor: 9000000,
    totalTarik: 1200000,
    lastTransaction: '2024-12-25',
  },
  {
    memberId: 'KOP-007',
    name: 'Gunawan Wibowo',
    saldo: 18700000,
    totalSetor: 22000000,
    totalTarik: 3300000,
    lastTransaction: '2024-12-14',
  },
  {
    memberId: 'KOP-008',
    name: 'Hesti Purnama',
    saldo: 9500000,
    totalSetor: 11000000,
    totalTarik: 1500000,
    lastTransaction: '2024-12-19',
  },
  {
    memberId: 'KOP-009',
    name: 'Irfan Hakim',
    saldo: 14200000,
    totalSetor: 16500000,
    totalTarik: 2300000,
    lastTransaction: '2024-12-21',
  },
  {
    memberId: 'KOP-010',
    name: 'Joko Widodo',
    saldo: 45000000,
    totalSetor: 50000000,
    totalTarik: 5000000,
    lastTransaction: '2024-12-23',
  },
  {
    memberId: 'KOP-011',
    name: 'Kartini Sari',
    saldo: 6500000,
    totalSetor: 8000000,
    totalTarik: 1500000,
    lastTransaction: '2024-12-16',
  },
  {
    memberId: 'KOP-012',
    name: 'Lukman Harun',
    saldo: 19800000,
    totalSetor: 23000000,
    totalTarik: 3200000,
    lastTransaction: '2024-12-12',
  },
  {
    memberId: 'KOP-013',
    name: 'Maya Indah',
    saldo: 11000000,
    totalSetor: 13000000,
    totalTarik: 2000000,
    lastTransaction: '2024-12-24',
  },
  {
    memberId: 'KOP-014',
    name: 'Nugroho Adi',
    saldo: 16300000,
    totalSetor: 19000000,
    totalTarik: 2700000,
    lastTransaction: '2024-12-11',
  },
  {
    memberId: 'KOP-015',
    name: 'Olivia Putri',
    saldo: 25600000,
    totalSetor: 28000000,
    totalTarik: 2400000,
    lastTransaction: '2024-12-17',
  },
  {
    memberId: 'KOP-016',
    name: 'Putra Ramadhan',
    saldo: 8900000,
    totalSetor: 10000000,
    totalTarik: 1100000,
    lastTransaction: '2024-12-26',
  },
  {
    memberId: 'KOP-017',
    name: 'Ratna Dewi',
    saldo: 13700000,
    totalSetor: 15500000,
    totalTarik: 1800000,
    lastTransaction: '2024-12-13',
  },
  {
    memberId: 'KOP-018',
    name: 'Surya Dharma',
    saldo: 37200000,
    totalSetor: 42000000,
    totalTarik: 4800000,
    lastTransaction: '2024-12-20',
  },
  {
    memberId: 'KOP-019',
    name: 'Tri Wahyuni',
    saldo: 10100000,
    totalSetor: 12000000,
    totalTarik: 1900000,
    lastTransaction: '2024-12-22',
  },
  {
    memberId: 'KOP-020',
    name: 'Umar Faruq',
    saldo: 21400000,
    totalSetor: 24000000,
    totalTarik: 2600000,
    lastTransaction: '2024-12-15',
  },
  {
    memberId: 'KOP-021',
    name: 'Vina Maharani',
    saldo: 7200000,
    totalSetor: 8500000,
    totalTarik: 1300000,
    lastTransaction: '2024-12-18',
  },
  {
    memberId: 'KOP-022',
    name: 'Wahyu Nugraha',
    saldo: 14800000,
    totalSetor: 17000000,
    totalTarik: 2200000,
    lastTransaction: '2024-12-21',
  },
  {
    memberId: 'KOP-023',
    name: 'Xena Putri',
    saldo: 5300000,
    totalSetor: 6500000,
    totalTarik: 1200000,
    lastTransaction: '2024-11-30',
  },
  {
    memberId: 'KOP-024',
    name: 'Yusuf Maulana',
    saldo: 28900000,
    totalSetor: 32000000,
    totalTarik: 3100000,
    lastTransaction: '2024-12-19',
  },
  {
    memberId: 'KOP-025',
    name: 'Zahra Amelia',
    saldo: 6000000,
    totalSetor: 7500000,
    totalTarik: 1500000,
    lastTransaction: '2024-12-09',
  },
];

type SortKey = keyof VoluntarySavingMember;
type SortDirection = 'asc' | 'desc';

export default function VoluntarySavingTable() {
  const [search, setSearch] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('memberId');
  const [sortDirection, setSortDirection] = useState<SortDirection>('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);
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

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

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
                onClick={() => handleSort('saldo')}
              >
                Saldo{sortIndicator('saldo')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-right'
                onClick={() => handleSort('totalSetor')}
              >
                Total Setor{sortIndicator('totalSetor')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground text-right'
                onClick={() => handleSort('totalTarik')}
              >
                Total Tarik{sortIndicator('totalTarik')}
              </TableHead>
              <TableHead
                className='cursor-pointer hover:text-foreground'
                onClick={() => handleSort('lastTransaction')}
              >
                Transaksi Terakhir{sortIndicator('lastTransaction')}
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {paginatedData.map((member, index) => (
              <TableRow
                key={member.memberId}
                className={`cursor-pointer ${selectedMember === member.memberId ? 'bg-orange-50 dark:bg-orange-950/30' : ''}`}
                onClick={() =>
                  setSelectedMember(
                    selectedMember === member.memberId ? null : member.memberId,
                  )
                }
              >
                <TableCell className='font-medium'>
                  {(currentPage - 1) * pageSize + index + 1}
                </TableCell>
                <TableCell className='font-mono text-sm'>
                  {member.memberId}
                </TableCell>
                <TableCell>{member.name}</TableCell>
                <TableCell className='text-right font-semibold'>
                  {formatRupiah(member.saldo)}
                </TableCell>
                <TableCell className='text-right text-green-600 dark:text-green-400'>
                  {formatRupiah(member.totalSetor)}
                </TableCell>
                <TableCell className='text-right text-red-600 dark:text-red-400'>
                  {formatRupiah(member.totalTarik)}
                </TableCell>
                <TableCell>{formatDate(member.lastTransaction)}</TableCell>
              </TableRow>
            ))}
            {paginatedData.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className='text-center py-8 text-muted-foreground'
                >
                  Tidak ada data ditemukan
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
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
