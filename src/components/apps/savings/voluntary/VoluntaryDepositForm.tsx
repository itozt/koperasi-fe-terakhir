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

interface VoluntaryDepositFormProps {
  open: boolean;
  onClose: () => void;
}

const members = [
  { id: 'KOP-001', name: 'Budi Santoso' },
  { id: 'KOP-002', name: 'Siti Rahayu' },
  { id: 'KOP-003', name: 'Ahmad Hidayat' },
  { id: 'KOP-004', name: 'Dewi Lestari' },
  { id: 'KOP-005', name: 'Eko Prasetyo' },
  { id: 'KOP-006', name: 'Fitri Handayani' },
  { id: 'KOP-007', name: 'Gunawan Wibowo' },
  { id: 'KOP-008', name: 'Hesti Purnama' },
  { id: 'KOP-009', name: 'Irfan Hakim' },
  { id: 'KOP-010', name: 'Joko Widodo' },
  { id: 'KOP-011', name: 'Kartini Sari' },
  { id: 'KOP-012', name: 'Lukman Harun' },
  { id: 'KOP-013', name: 'Maya Indah' },
  { id: 'KOP-014', name: 'Nugroho Adi' },
  { id: 'KOP-015', name: 'Olivia Putri' },
  { id: 'KOP-016', name: 'Putra Ramadhan' },
  { id: 'KOP-017', name: 'Ratna Dewi' },
  { id: 'KOP-018', name: 'Surya Dharma' },
  { id: 'KOP-019', name: 'Tri Wahyuni' },
  { id: 'KOP-020', name: 'Umar Faruq' },
  { id: 'KOP-021', name: 'Vina Maharani' },
  { id: 'KOP-022', name: 'Wahyu Nugraha' },
  { id: 'KOP-023', name: 'Xena Putri' },
  { id: 'KOP-024', name: 'Yusuf Maulana' },
  { id: 'KOP-025', name: 'Zahra Amelia' },
];

export default function VoluntaryDepositForm({
  open,
  onClose,
}: VoluntaryDepositFormProps) {
  const [selectedMember, setSelectedMember] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [tanggal, setTanggal] = useState('');
  const [keterangan, setKeterangan] = useState('');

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

    const amount = Number(jumlah);
    if (amount <= 0) {
      window.alert('Jumlah setoran harus lebih dari 0');
      return;
    }

    const member = members.find(m => m.id === selectedMember);
    window.alert(
      `Setoran berhasil disimpan\n\nAnggota: ${member?.name}\nJumlah: ${formatRupiah(amount)}`,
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
          <DialogTitle>Setoran Simpanan Sukarela</DialogTitle>
          <DialogDescription>
            Input setoran simpanan sukarela untuk anggota koperasi.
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

          <div className='space-y-2'>
            <Label>
              Jumlah <span className='text-red-500'>*</span>
            </Label>
            <Input
              type='number'
              value={jumlah}
              onChange={e => setJumlah(e.target.value)}
              placeholder='Masukkan jumlah setoran'
              min='0'
            />
            {jumlah && Number(jumlah) > 0 && (
              <p className='text-sm text-muted-foreground'>
                {formatRupiah(Number(jumlah))}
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
          <Button onClick={handleSubmit}>Simpan Setoran</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
