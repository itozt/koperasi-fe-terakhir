'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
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

function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

interface VoluntaryWithdrawFormProps {
  open: boolean;
  onClose: () => void;
}

const members = [
  { id: 'KOP-001', name: 'Budi Santoso', saldo: 15500000 },
  { id: 'KOP-002', name: 'Siti Rahayu', saldo: 8200000 },
  { id: 'KOP-003', name: 'Ahmad Hidayat', saldo: 22000000 },
  { id: 'KOP-004', name: 'Dewi Lestari', saldo: 12300000 },
  { id: 'KOP-005', name: 'Eko Prasetyo', saldo: 31500000 },
  { id: 'KOP-006', name: 'Fitri Handayani', saldo: 7800000 },
  { id: 'KOP-007', name: 'Gunawan Wibowo', saldo: 18700000 },
  { id: 'KOP-008', name: 'Hesti Purnama', saldo: 9500000 },
  { id: 'KOP-009', name: 'Irfan Hakim', saldo: 14200000 },
  { id: 'KOP-010', name: 'Joko Widodo', saldo: 45000000 },
  { id: 'KOP-011', name: 'Kartini Sari', saldo: 6500000 },
  { id: 'KOP-012', name: 'Lukman Harun', saldo: 19800000 },
  { id: 'KOP-013', name: 'Maya Indah', saldo: 11000000 },
  { id: 'KOP-014', name: 'Nugroho Adi', saldo: 16300000 },
  { id: 'KOP-015', name: 'Olivia Putri', saldo: 25600000 },
  { id: 'KOP-016', name: 'Putra Ramadhan', saldo: 8900000 },
  { id: 'KOP-017', name: 'Ratna Dewi', saldo: 13700000 },
  { id: 'KOP-018', name: 'Surya Dharma', saldo: 37200000 },
  { id: 'KOP-019', name: 'Tri Wahyuni', saldo: 10100000 },
  { id: 'KOP-020', name: 'Umar Faruq', saldo: 21400000 },
  { id: 'KOP-021', name: 'Vina Maharani', saldo: 7200000 },
  { id: 'KOP-022', name: 'Wahyu Nugraha', saldo: 14800000 },
  { id: 'KOP-023', name: 'Xena Putri', saldo: 5300000 },
  { id: 'KOP-024', name: 'Yusuf Maulana', saldo: 28900000 },
  { id: 'KOP-025', name: 'Zahra Amelia', saldo: 6000000 },
];

export default function VoluntaryWithdrawForm({
  open,
  onClose,
}: VoluntaryWithdrawFormProps) {
  const [selectedMember, setSelectedMember] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [keterangan, setKeterangan] = useState('');

  const currentMember = members.find(m => m.id === selectedMember);
  const currentSaldo = currentMember?.saldo ?? 0;
  const amount = Number(jumlah) || 0;
  const isOverHalf = amount > currentSaldo * 0.5 && amount <= currentSaldo;
  const isOverSaldo = amount > currentSaldo;

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      setTanggal(today);
      setSelectedMember('');
      setJumlah('');
      setKeterangan('');
    }
  }, [open]);

  const handleSubmit = () => {
    if (!selectedMember || !jumlah || !tanggal) {
      window.alert('Mohon lengkapi semua field yang wajib diisi');
      return;
    }

    if (amount <= 0) {
      window.alert('Jumlah penarikan harus lebih dari 0');
      return;
    }

    if (isOverSaldo) {
      window.alert(
        `Jumlah penarikan (${formatRupiah(amount)}) melebihi saldo (${formatRupiah(currentSaldo)})`,
      );
      return;
    }

    const member = members.find(m => m.id === selectedMember);
    window.alert(
      `Penarikan berhasil diproses\n\nAnggota: ${member?.name}\nJumlah: ${formatRupiah(amount)}\nSisa Saldo: ${formatRupiah(currentSaldo - amount)}`,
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
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>Penarikan Simpanan Sukarela</DialogTitle>
          <DialogDescription>
            Proses penarikan simpanan sukarela untuk anggota koperasi.
          </DialogDescription>
        </DialogHeader>

        <div className='space-y-4 py-4'>
          <div className='space-y-2'>
            <Label>
              Anggota <span className='text-red-500'>*</span>
            </Label>
            <Select value={selectedMember} onValueChange={setSelectedMember}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih anggota...' />
              </SelectTrigger>
              <SelectContent>
                {members.map(member => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.id} - {member.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {selectedMember && (
            <div className='space-y-2'>
              <Label>Saldo Saat Ini</Label>
              <Input
                value={formatRupiah(currentSaldo)}
                disabled
                className='bg-stone-100 dark:bg-stone-800 font-semibold'
              />
            </div>
          )}

          <div className='space-y-2'>
            <Label>
              Jumlah <span className='text-red-500'>*</span>
            </Label>
            <Input
              type='number'
              value={jumlah}
              onChange={e => setJumlah(e.target.value)}
              placeholder='Masukkan jumlah penarikan'
              min='0'
            />
            {jumlah && amount > 0 && (
              <p className='text-sm text-muted-foreground'>
                {formatRupiah(amount)}
              </p>
            )}
            {isOverSaldo && (
              <p className='text-sm text-red-600 font-medium'>
                Jumlah penarikan melebihi saldo yang tersedia!
              </p>
            )}
            {isOverHalf && !isOverSaldo && (
              <p className='text-sm text-yellow-600 font-medium'>
                Perhatian: Jumlah penarikan melebihi 50% dari saldo.
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label>
              Tanggal <span className='text-red-500'>*</span>
            </Label>
            <Input
              type='date'
              value={tanggal}
              onChange={e => setTanggal(e.target.value)}
            />
          </div>

          <div className='space-y-2'>
            <Label>Keterangan</Label>
            <Input
              value={keterangan}
              onChange={e => setKeterangan(e.target.value)}
              placeholder='Keterangan tambahan (opsional)'
            />
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isOverSaldo}
            variant={isOverHalf ? 'default' : 'default'}
          >
            Proses Penarikan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
