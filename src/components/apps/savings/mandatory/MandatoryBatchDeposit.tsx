'use client';

import { useState, useMemo, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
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

interface MandatoryBatchDepositProps {
  open: boolean;
  onClose: () => void;
}

interface BatchMember {
  id: string;
  name: string;
  jumlah: number;
  sudahBayar: boolean;
}

const allMembers: BatchMember[] = [
  { id: 'KOP-001', name: 'Budi Santoso', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-002', name: 'Siti Rahayu', jumlah: 200000, sudahBayar: false },
  { id: 'KOP-003', name: 'Ahmad Hidayat', jumlah: 250000, sudahBayar: true },
  { id: 'KOP-004', name: 'Dewi Lestari', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-005', name: 'Eko Prasetyo', jumlah: 300000, sudahBayar: false },
  { id: 'KOP-006', name: 'Fitri Handayani', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-007', name: 'Gunawan Wibowo', jumlah: 250000, sudahBayar: false },
  { id: 'KOP-008', name: 'Hesti Purnama', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-009', name: 'Irfan Hakim', jumlah: 200000, sudahBayar: false },
  { id: 'KOP-010', name: 'Joko Widodo', jumlah: 300000, sudahBayar: true },
  { id: 'KOP-011', name: 'Kartini Sari', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-012', name: 'Lukman Harun', jumlah: 250000, sudahBayar: false },
  { id: 'KOP-013', name: 'Maya Indah', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-014', name: 'Nugroho Adi', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-015', name: 'Olivia Putri', jumlah: 250000, sudahBayar: false },
  { id: 'KOP-016', name: 'Putra Ramadhan', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-017', name: 'Ratna Dewi', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-018', name: 'Surya Dharma', jumlah: 300000, sudahBayar: true },
  { id: 'KOP-019', name: 'Tri Wahyuni', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-020', name: 'Umar Faruq', jumlah: 250000, sudahBayar: false },
  { id: 'KOP-021', name: 'Vina Maharani', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-022', name: 'Wahyu Nugraha', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-023', name: 'Xena Putri', jumlah: 200000, sudahBayar: true },
  { id: 'KOP-024', name: 'Yusuf Maulana', jumlah: 250000, sudahBayar: true },
  { id: 'KOP-025', name: 'Zahra Amelia', jumlah: 200000, sudahBayar: true },
];

const monthOptions = [
  { value: '01', label: 'Januari' },
  { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' },
  { value: '04', label: 'April' },
  { value: '05', label: 'Mei' },
  { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' },
  { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' },
  { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' },
  { value: '12', label: 'Desember' },
];

const yearOptions = ['2024', '2025'];

export default function MandatoryBatchDeposit({
  open,
  onClose,
}: MandatoryBatchDepositProps) {
  const [selectedMonth, setSelectedMonth] = useState('01');
  const [selectedYear, setSelectedYear] = useState('2024');
  const [checkedMembers, setCheckedMembers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (open) {
      const unpaid = new Set(
        allMembers.filter(m => !m.sudahBayar).map(m => m.id),
      );
      setCheckedMembers(unpaid);
    }
  }, [open]);

  const isAllChecked = useMemo(() => {
    return checkedMembers.size === allMembers.length;
  }, [checkedMembers]);

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setCheckedMembers(new Set(allMembers.map(m => m.id)));
    } else {
      setCheckedMembers(new Set());
    }
  };

  const handleToggleMember = (memberId: string, checked: boolean) => {
    const next = new Set(checkedMembers);
    if (checked) {
      next.add(memberId);
    } else {
      next.delete(memberId);
    }
    setCheckedMembers(next);
  };

  const totalAmount = useMemo(() => {
    return allMembers
      .filter(m => checkedMembers.has(m.id))
      .reduce((sum, m) => sum + m.jumlah, 0);
  }, [checkedMembers]);

  const selectedCount = checkedMembers.size;

  const handleSubmit = () => {
    if (selectedCount === 0) {
      window.alert('Pilih minimal satu anggota untuk setoran massal');
      return;
    }
    const monthLabel = monthOptions.find(m => m.value === selectedMonth)?.label;
    window.alert(
      `Setoran massal berhasil diproses\n\nBulan: ${monthLabel} ${selectedYear}\nJumlah Anggota: ${selectedCount}\nTotal Setoran: ${formatRupiah(totalAmount)}`,
    );
    onClose();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className='sm:max-w-4xl max-h-[90vh] overflow-hidden flex flex-col'>
        <DialogHeader>
          <DialogTitle>Setoran Massal Simpanan Wajib</DialogTitle>
          <DialogDescription>
            Proses setoran simpanan wajib untuk beberapa anggota sekaligus.
          </DialogDescription>
        </DialogHeader>

        <div className='flex items-end gap-4 py-4'>
          <div className='space-y-2'>
            <Label>Bulan</Label>
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className='w-[180px]'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {monthOptions.map(m => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='space-y-2'>
            <Label>Tahun</Label>
            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className='w-[120px]'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {yearOptions.map(y => (
                  <SelectItem key={y} value={y}>
                    {y}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='text-sm text-muted-foreground pb-2'>
            {selectedCount} anggota dipilih
          </div>
        </div>

        <div className='flex-1 overflow-auto rounded-md border'>
          <Table>
            <TableHeader>
              <TableRow className='bg-stone-50 dark:bg-stone-800'>
                <TableHead className='w-[50px]'>
                  <Checkbox
                    checked={isAllChecked}
                    onCheckedChange={checked => handleSelectAll(!!checked)}
                  />
                </TableHead>
                <TableHead>No. Anggota</TableHead>
                <TableHead>Nama</TableHead>
                <TableHead className='text-right'>Jumlah</TableHead>
                <TableHead className='text-center'>Status Bulan Ini</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {allMembers.map(member => (
                <TableRow key={member.id}>
                  <TableCell>
                    <Checkbox
                      checked={checkedMembers.has(member.id)}
                      onCheckedChange={checked =>
                        handleToggleMember(member.id, !!checked)
                      }
                    />
                  </TableCell>
                  <TableCell className='font-mono text-sm'>
                    {member.id}
                  </TableCell>
                  <TableCell>{member.name}</TableCell>
                  <TableCell className='text-right'>
                    {formatRupiah(member.jumlah)}
                  </TableCell>
                  <TableCell className='text-center'>
                    {member.sudahBayar ? (
                      <Badge variant='success'>Sudah Bayar</Badge>
                    ) : (
                      <Badge variant='destructive'>Belum Bayar</Badge>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <div className='flex items-center justify-between border-t pt-4'>
          <div className='text-lg font-semibold'>
            Total: {formatRupiah(totalAmount)}
          </div>
          <div className='text-sm text-muted-foreground'>
            {selectedCount} dari {allMembers.length} anggota dipilih
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit} disabled={selectedCount === 0}>
            Proses Setoran Massal
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
