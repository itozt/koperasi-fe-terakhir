'use client';

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import LoanApprovalTimeline from './LoanApprovalTimeline';
import LoanApprovalActions from './LoanApprovalActions';

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

type ApplicationStatus = 'menunggu' | 'disetujui' | 'ditolak' | 'dicairkan';

interface ApprovalStep {
  role: string;
  status: 'pending' | 'approved' | 'rejected';
  name?: string;
  date?: string;
  catatan?: string;
}

interface LoanApplication {
  id: string;
  memberId: string;
  memberName: string;
  jumlahPinjaman: number;
  tenor: number;
  status: ApplicationStatus;
  tanggalPengajuan: string;
  approvalSteps: ApprovalStep[];
}

const mockApplications: LoanApplication[] = [
  {
    id: 'PJM-2026-001',
    memberId: 'M001',
    memberName: 'Ahmad Subarjo',
    jumlahPinjaman: 25000000,
    tenor: 24,
    status: 'dicairkan',
    tanggalPengajuan: '2026-01-05',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Ahmad Subarjo',
        date: '2026-01-05',
        catatan: 'Pengajuan pinjaman',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-06',
        catatan: 'Dokumen lengkap',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-07',
        catatan: 'Disetujui',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-08',
        catatan: 'ACC pencairan',
      },
    ],
  },
  {
    id: 'PJM-2026-002',
    memberId: 'M002',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 15000000,
    tenor: 12,
    status: 'disetujui',
    tanggalPengajuan: '2026-01-08',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Siti Rahayu',
        date: '2026-01-08',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-09',
        catatan: 'OK',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-10',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-11',
        catatan: 'Disetujui',
      },
    ],
  },
  {
    id: 'PJM-2026-003',
    memberId: 'M003',
    memberName: 'Budi Santoso',
    jumlahPinjaman: 50000000,
    tenor: 36,
    status: 'menunggu',
    tanggalPengajuan: '2026-01-10',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Budi Santoso',
        date: '2026-01-10',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-11',
      },
      { role: 'Pengurus', status: 'pending' },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-004',
    memberId: 'M004',
    memberName: 'Dewi Lestari',
    jumlahPinjaman: 10000000,
    tenor: 12,
    status: 'ditolak',
    tanggalPengajuan: '2026-01-12',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Dewi Lestari',
        date: '2026-01-12',
      },
      {
        role: 'Verifikator',
        status: 'rejected',
        name: 'Hendra W.',
        date: '2026-01-13',
        catatan: 'Dokumen tidak lengkap',
      },
      { role: 'Pengurus', status: 'pending' },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-005',
    memberId: 'M005',
    memberName: 'Eko Prasetyo',
    jumlahPinjaman: 30000000,
    tenor: 24,
    status: 'disetujui',
    tanggalPengajuan: '2026-01-14',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Eko Prasetyo',
        date: '2026-01-14',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-15',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-16',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-17',
      },
    ],
  },
  {
    id: 'PJM-2026-006',
    memberId: 'M001',
    memberName: 'Ahmad Subarjo',
    jumlahPinjaman: 20000000,
    tenor: 18,
    status: 'menunggu',
    tanggalPengajuan: '2026-01-16',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Ahmad Subarjo',
        date: '2026-01-16',
      },
      { role: 'Verifikator', status: 'pending' },
      { role: 'Pengurus', status: 'pending' },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-007',
    memberId: 'M002',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 8000000,
    tenor: 6,
    status: 'dicairkan',
    tanggalPengajuan: '2026-01-03',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Siti Rahayu',
        date: '2026-01-03',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-04',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-04',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-05',
      },
    ],
  },
  {
    id: 'PJM-2026-008',
    memberId: 'M003',
    memberName: 'Budi Santoso',
    jumlahPinjaman: 12000000,
    tenor: 12,
    status: 'disetujui',
    tanggalPengajuan: '2026-01-18',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Budi Santoso',
        date: '2026-01-18',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-19',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-20',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-21',
      },
    ],
  },
  {
    id: 'PJM-2026-009',
    memberId: 'M004',
    memberName: 'Dewi Lestari',
    jumlahPinjaman: 40000000,
    tenor: 36,
    status: 'menunggu',
    tanggalPengajuan: '2026-01-20',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Dewi Lestari',
        date: '2026-01-20',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-21',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-22',
      },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-010',
    memberId: 'M005',
    memberName: 'Eko Prasetyo',
    jumlahPinjaman: 5000000,
    tenor: 6,
    status: 'ditolak',
    tanggalPengajuan: '2026-01-22',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Eko Prasetyo',
        date: '2026-01-22',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-23',
      },
      {
        role: 'Pengurus',
        status: 'rejected',
        name: 'Susilo B.',
        date: '2026-01-24',
        catatan: 'Pinjaman sebelumnya belum lunas',
      },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-011',
    memberId: 'M001',
    memberName: 'Ahmad Subarjo',
    jumlahPinjaman: 35000000,
    tenor: 24,
    status: 'disetujui',
    tanggalPengajuan: '2026-01-24',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Ahmad Subarjo',
        date: '2026-01-24',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-25',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-26',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-27',
      },
    ],
  },
  {
    id: 'PJM-2026-012',
    memberId: 'M002',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 18000000,
    tenor: 18,
    status: 'dicairkan',
    tanggalPengajuan: '2026-01-06',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Siti Rahayu',
        date: '2026-01-06',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-07',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-08',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-09',
      },
    ],
  },
  {
    id: 'PJM-2026-013',
    memberId: 'M003',
    memberName: 'Budi Santoso',
    jumlahPinjaman: 22000000,
    tenor: 24,
    status: 'disetujui',
    tanggalPengajuan: '2026-01-26',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Budi Santoso',
        date: '2026-01-26',
      },
      {
        role: 'Verifikator',
        status: 'approved',
        name: 'Hendra W.',
        date: '2026-01-27',
      },
      {
        role: 'Pengurus',
        status: 'approved',
        name: 'Susilo B.',
        date: '2026-01-28',
      },
      {
        role: 'Ketua',
        status: 'approved',
        name: 'Ir. Bambang',
        date: '2026-01-29',
      },
    ],
  },
  {
    id: 'PJM-2026-014',
    memberId: 'M004',
    memberName: 'Dewi Lestari',
    jumlahPinjaman: 7000000,
    tenor: 6,
    status: 'menunggu',
    tanggalPengajuan: '2026-01-28',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Dewi Lestari',
        date: '2026-01-28',
      },
      { role: 'Verifikator', status: 'pending' },
      { role: 'Pengurus', status: 'pending' },
      { role: 'Ketua', status: 'pending' },
    ],
  },
  {
    id: 'PJM-2026-015',
    memberId: 'M005',
    memberName: 'Eko Prasetyo',
    jumlahPinjaman: 60000000,
    tenor: 48,
    status: 'ditolak',
    tanggalPengajuan: '2026-01-30',
    approvalSteps: [
      {
        role: 'Anggota',
        status: 'approved',
        name: 'Eko Prasetyo',
        date: '2026-01-30',
      },
      {
        role: 'Verifikator',
        status: 'rejected',
        name: 'Hendra W.',
        date: '2026-01-31',
        catatan: 'Melebihi batas maksimum pinjaman',
      },
      { role: 'Pengurus', status: 'pending' },
      { role: 'Ketua', status: 'pending' },
    ],
  },
];

const statusBadgeVariant: Record<
  ApplicationStatus,
  'warning' | 'success' | 'destructive' | 'info'
> = {
  menunggu: 'warning',
  disetujui: 'success',
  ditolak: 'destructive',
  dicairkan: 'info',
};

const statusLabel: Record<ApplicationStatus, string> = {
  menunggu: 'Menunggu',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  dicairkan: 'Dicairkan',
};

const ITEMS_PER_PAGE = 5;

export default function LoanApprovalDashboard() {
  const [activeTab, setActiveTab] = useState('semua');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const pendingCount = mockApplications.filter(
    a => a.status === 'menunggu',
  ).length;

  const filtered = useMemo(() => {
    let data = mockApplications;
    if (activeTab !== 'semua') {
      data = data.filter(a => a.status === activeTab);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      data = data.filter(
        a =>
          a.memberName.toLowerCase().includes(q) ||
          a.memberId.toLowerCase().includes(q) ||
          a.id.toLowerCase().includes(q),
      );
    }
    return data;
  }, [activeTab, search]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice(
    (page - 1) * ITEMS_PER_PAGE,
    page * ITEMS_PER_PAGE,
  );

  const selectedApp = selectedId
    ? mockApplications.find(a => a.id === selectedId)
    : null;

  const currentPendingStep = (app: LoanApplication) => {
    const pendingStep = app.approvalSteps.find(s => s.status === 'pending');
    return pendingStep?.role || '-';
  };

  return (
    <div className='space-y-4'>
      <Tabs
        value={activeTab}
        onValueChange={v => {
          setActiveTab(v);
          setPage(1);
          setSelectedId(null);
        }}
      >
        <TabsList>
          <TabsTrigger value='semua'>Semua</TabsTrigger>
          <TabsTrigger value='menunggu' className='relative'>
            Menunggu
            {pendingCount > 0 && (
              <Badge
                variant='default'
                className='ml-2 h-5 min-w-[20px] px-1.5 text-[10px]'
              >
                {pendingCount}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value='disetujui'>Disetujui</TabsTrigger>
          <TabsTrigger value='ditolak'>Ditolak</TabsTrigger>
          <TabsTrigger value='dicairkan'>Dicairkan</TabsTrigger>
        </TabsList>

        <TabsContent value={activeTab}>
          <Card>
            <CardHeader className='pb-3'>
              <div className='flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3'>
                <CardTitle className='text-base'>
                  Daftar Pengajuan Pinjaman
                </CardTitle>
                <Input
                  placeholder='Cari nama, no. anggota, atau no. pengajuan...'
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
                    <TableHead>No. Anggota</TableHead>
                    <TableHead>Nama</TableHead>
                    <TableHead className='text-right'>Jumlah</TableHead>
                    <TableHead className='text-center'>Tenor</TableHead>
                    <TableHead className='text-center'>Status</TableHead>
                    <TableHead className='text-center'>Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginated.length === 0 ? (
                    <TableRow>
                      <TableCell
                        colSpan={8}
                        className='text-center py-8 text-muted-foreground'
                      >
                        Tidak ada data pengajuan
                      </TableCell>
                    </TableRow>
                  ) : (
                    paginated.map((app, idx) => (
                      <TableRow
                        key={app.id}
                        className={
                          selectedId === app.id
                            ? 'bg-orange-50 dark:bg-orange-950/20'
                            : ''
                        }
                      >
                        <TableCell>
                          {(page - 1) * ITEMS_PER_PAGE + idx + 1}
                        </TableCell>
                        <TableCell>{app.tanggalPengajuan}</TableCell>
                        <TableCell>{app.memberId}</TableCell>
                        <TableCell className='font-medium'>
                          {app.memberName}
                        </TableCell>
                        <TableCell className='text-right'>
                          {formatRupiah(app.jumlahPinjaman)}
                        </TableCell>
                        <TableCell className='text-center'>
                          {app.tenor} bln
                        </TableCell>
                        <TableCell className='text-center'>
                          <Badge variant={statusBadgeVariant[app.status]}>
                            {statusLabel[app.status]}
                          </Badge>
                        </TableCell>
                        <TableCell className='text-center'>
                          <Button
                            variant='outline'
                            size='sm'
                            onClick={() =>
                              setSelectedId(
                                selectedId === app.id ? null : app.id,
                              )
                            }
                          >
                            {selectedId === app.id ? 'Tutup' : 'Lihat Detail'}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>

              {/* Pagination */}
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
        </TabsContent>
      </Tabs>

      {/* Detail Section */}
      {selectedApp && (
        <Card>
          <CardHeader>
            <CardTitle className='text-base'>
              Detail Pengajuan - {selectedApp.id}
            </CardTitle>
          </CardHeader>
          <CardContent className='space-y-6'>
            <div className='grid grid-cols-2 md:grid-cols-4 gap-4'>
              <div>
                <p className='text-xs text-muted-foreground'>Nama Anggota</p>
                <p className='text-sm font-medium'>{selectedApp.memberName}</p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground'>No. Anggota</p>
                <p className='text-sm font-medium'>{selectedApp.memberId}</p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground'>Jumlah Pinjaman</p>
                <p className='text-sm font-medium'>
                  {formatRupiah(selectedApp.jumlahPinjaman)}
                </p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground'>Tenor</p>
                <p className='text-sm font-medium'>{selectedApp.tenor} Bulan</p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground'>
                  Tanggal Pengajuan
                </p>
                <p className='text-sm font-medium'>
                  {selectedApp.tanggalPengajuan}
                </p>
              </div>
              <div>
                <p className='text-xs text-muted-foreground'>Status</p>
                <Badge variant={statusBadgeVariant[selectedApp.status]}>
                  {statusLabel[selectedApp.status]}
                </Badge>
              </div>
            </div>

            <div>
              <h4 className='text-sm font-semibold mb-4'>Alur Persetujuan</h4>
              <LoanApprovalTimeline steps={selectedApp.approvalSteps} />
            </div>

            {selectedApp.status === 'menunggu' && (
              <LoanApprovalActions
                applicationId={selectedApp.id}
                currentStep={currentPendingStep(selectedApp)}
                onApprove={() => setSelectedId(null)}
                onReject={() => setSelectedId(null)}
              />
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
