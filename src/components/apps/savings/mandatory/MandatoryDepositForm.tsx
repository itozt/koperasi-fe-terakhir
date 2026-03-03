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

interface MandatoryDepositFormProps {
  open: boolean;
  onClose: () => void;
}

const members = [
  { id: 'KOP-001', name: 'Budi Santoso', wajibPerBulan: 200000 },
  { id: 'KOP-002', name: 'Siti Rahayu', wajibPerBulan: 200000 },
  { id: 'KOP-003', name: 'Ahmad Hidayat', wajibPerBulan: 250000 },
  { id: 'KOP-004', name: 'Dewi Lestari', wajibPerBulan: 200000 },
  { id: 'KOP-005', name: 'Eko Prasetyo', wajibPerBulan: 300000 },
  { id: 'KOP-006', name: 'Fitri Handayani', wajibPerBulan: 200000 },
  { id: 'KOP-007', name: 'Gunawan Wibowo', wajibPerBulan: 250000 },
  { id: 'KOP-008', name: 'Hesti Purnama', wajibPerBulan: 200000 },
  { id: 'KOP-009', name: 'Irfan Hakim', wajibPerBulan: 200000 },
  { id: 'KOP-010', name: 'Joko Widodo', wajibPerBulan: 300000 },
  { id: 'KOP-011', name: 'Kartini Sari', wajibPerBulan: 200000 },
  { id: 'KOP-012', name: 'Lukman Harun', wajibPerBulan: 250000 },
  { id: 'KOP-013', name: 'Maya Indah', wajibPerBulan: 200000 },
  { id: 'KOP-014', name: 'Nugroho Adi', wajibPerBulan: 200000 },
  { id: 'KOP-015', name: 'Olivia Putri', wajibPerBulan: 250000 },
  { id: 'KOP-016', name: 'Putra Ramadhan', wajibPerBulan: 200000 },
  { id: 'KOP-017', name: 'Ratna Dewi', wajibPerBulan: 200000 },
  { id: 'KOP-018', name: 'Surya Dharma', wajibPerBulan: 300000 },
  { id: 'KOP-019', name: 'Tri Wahyuni', wajibPerBulan: 200000 },
  { id: 'KOP-020', name: 'Umar Faruq', wajibPerBulan: 250000 },
  { id: 'KOP-021', name: 'Vina Maharani', wajibPerBulan: 200000 },
  { id: 'KOP-022', name: 'Wahyu Nugraha', wajibPerBulan: 200000 },
  { id: 'KOP-023', name: 'Xena Putri', wajibPerBulan: 200000 },
  { id: 'KOP-024', name: 'Yusuf Maulana', wajibPerBulan: 250000 },
  { id: 'KOP-025', name: 'Zahra Amelia', wajibPerBulan: 200000 },
];

const months = [
  { value: '2024-01', label: 'Januari 2024' },
  { value: '2024-02', label: 'Februari 2024' },
  { value: '2024-03', label: 'Maret 2024' },
  { value: '2024-04', label: 'April 2024' },
  { value: '2024-05', label: 'Mei 2024' },
  { value: '2024-06', label: 'Juni 2024' },
  { value: '2024-07', label: 'Juli 2024' },
  { value: '2024-08', label: 'Agustus 2024' },
  { value: '2024-09', label: 'September 2024' },
  { value: '2024-10', label: 'Oktober 2024' },
  { value: '2024-11', label: 'November 2024' },
  { value: '2024-12', label: 'Desember 2024' },
];

export default function MandatoryDepositForm({
  open,
  onClose,
}: MandatoryDepositFormProps) {
  const [selectedMember, setSelectedMember] = useState('');
  const [jenisSimpanan] = useState('Simpanan Wajib Bulanan');
  const [bulan, setBulan] = useState('');
  const [jumlah, setJumlah] = useState('');
  const [tanggalSetor, setTanggalSetor] = useState('');
  const [keterangan, setKeterangan] = useState('');

  useEffect(() => {
    if (open) {
      const today = new Date().toISOString().split('T')[0];
      setTanggalSetor(today);
      setSelectedMember('');
      setBulan('');
      setJumlah('');
      setKeterangan('');
    }
  }, [open]);

  useEffect(() => {
    if (selectedMember) {
      const member = members.find(m => m.id === selectedMember);
      if (member) {
        setJumlah(member.wajibPerBulan.toString());
      }
    }
  }, [selectedMember]);

  const handleSubmit = () => {
    if (!selectedMember || !bulan || !jumlah || !tanggalSetor) {
      window.alert('Mohon lengkapi semua field yang wajib diisi');
      return;
    }
    const member = members.find(m => m.id === selectedMember);
    const monthLabel = months.find(m => m.value === bulan)?.label;
    window.alert(
      `Setoran berhasil disimpan\n\nAnggota: ${member?.name}\nBulan: ${monthLabel}\nJumlah: ${formatRupiah(Number(jumlah))}`,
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
          <DialogTitle>Setoran Simpanan Wajib</DialogTitle>
          <DialogDescription>
            Input setoran simpanan wajib bulanan untuk anggota koperasi.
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
            <Label>Jenis Simpanan</Label>
            <Input
              value={jenisSimpanan}
              disabled
              className='bg-stone-100 dark:bg-stone-800'
            />
          </div>

          <div className='space-y-2'>
            <Label>
              Bulan <span className='text-red-500'>*</span>
            </Label>
            <Select value={bulan} onValueChange={setBulan}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih bulan...' />
              </SelectTrigger>
              <SelectContent>
                {months.map(month => (
                  <SelectItem key={month.value} value={month.value}>
                    {month.label}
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
            />
            {jumlah && (
              <p className='text-sm text-muted-foreground'>
                {formatRupiah(Number(jumlah))}
              </p>
            )}
          </div>

          <div className='space-y-2'>
            <Label>
              Tanggal Setor <span className='text-red-500'>*</span>
            </Label>
            <Input
              type='date'
              value={tanggalSetor}
              onChange={e => setTanggalSetor(e.target.value)}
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
