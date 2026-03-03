'use client';

import { useState, useMemo } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const formatRupiah = (value: number): string => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const MEMBERS = [
  { id: 'M001', name: 'Ahmad Subarjo' },
  { id: 'M002', name: 'Siti Rahayu' },
  { id: 'M003', name: 'Budi Santoso' },
  { id: 'M004', name: 'Dewi Lestari' },
  { id: 'M005', name: 'Eko Prasetyo' },
];

const TENOR_OPTIONS = [6, 12, 18, 24, 36, 48, 60];

const METODE_OPTIONS = [
  { value: 'flat', label: 'Flat' },
  { value: 'menurun', label: 'Menurun / Efektif' },
  { value: 'anuitas', label: 'Anuitas' },
];

interface LoanApplicationFormProps {
  open: boolean;
  onClose: () => void;
}

export default function LoanApplicationForm({
  open,
  onClose,
}: LoanApplicationFormProps) {
  const [memberId, setMemberId] = useState('');
  const [jumlahPinjaman, setJumlahPinjaman] = useState('');
  const [tenor, setTenor] = useState('');
  const [sukuBunga, setSukuBunga] = useState('12');
  const [metodeBunga, setMetodeBunga] = useState('flat');
  const [tujuan, setTujuan] = useState('');
  const [jaminan, setJaminan] = useState('');

  const jumlahNumber = useMemo(() => {
    const num = parseFloat(jumlahPinjaman.replace(/[^0-9]/g, ''));
    return isNaN(num) ? 0 : num;
  }, [jumlahPinjaman]);

  const tenorNumber = useMemo(() => parseInt(tenor) || 0, [tenor]);
  const bungaNumber = useMemo(() => parseFloat(sukuBunga) || 0, [sukuBunga]);

  const preview = useMemo(() => {
    if (jumlahNumber <= 0 || tenorNumber <= 0 || bungaNumber <= 0) {
      return { angsuranBulanan: 0, totalBunga: 0, totalBayar: 0 };
    }
    const bungaBulanan = bungaNumber / 100 / 12;
    if (metodeBunga === 'flat') {
      const totalBunga =
        jumlahNumber * (bungaNumber / 100) * (tenorNumber / 12);
      const totalBayar = jumlahNumber + totalBunga;
      return {
        angsuranBulanan: totalBayar / tenorNumber,
        totalBunga,
        totalBayar,
      };
    } else if (metodeBunga === 'anuitas') {
      const angsuranBulanan =
        (jumlahNumber *
          bungaBulanan *
          Math.pow(1 + bungaBulanan, tenorNumber)) /
        (Math.pow(1 + bungaBulanan, tenorNumber) - 1);
      const totalBayar = angsuranBulanan * tenorNumber;
      return {
        angsuranBulanan,
        totalBunga: totalBayar - jumlahNumber,
        totalBayar,
      };
    } else {
      const pokokBulanan = jumlahNumber / tenorNumber;
      let totalBunga = 0;
      for (let i = 0; i < tenorNumber; i++) {
        totalBunga += (jumlahNumber - pokokBulanan * i) * bungaBulanan;
      }
      const totalBayar = jumlahNumber + totalBunga;
      return {
        angsuranBulanan: totalBayar / tenorNumber,
        totalBunga,
        totalBayar,
      };
    }
  }, [jumlahNumber, tenorNumber, bungaNumber, metodeBunga]);

  const handleJumlahChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setJumlahPinjaman(e.target.value.replace(/[^0-9]/g, ''));
  };

  const handleSubmit = () => {
    if (!memberId || jumlahNumber <= 0 || tenorNumber <= 0) return;
    onClose();
  };

  const resetForm = () => {
    setMemberId('');
    setJumlahPinjaman('');
    setTenor('');
    setSukuBunga('12');
    setMetodeBunga('flat');
    setTujuan('');
    setJaminan('');
  };

  return (
    <Dialog
      open={open}
      onOpenChange={isOpen => {
        if (!isOpen) {
          resetForm();
          onClose();
        }
      }}
    >
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto'>
        <DialogHeader>
          <DialogTitle>Pengajuan Pinjaman Baru</DialogTitle>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Nama Anggota</label>
            <Select value={memberId} onValueChange={setMemberId}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih anggota' />
              </SelectTrigger>
              <SelectContent>
                {MEMBERS.map(m => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.id} - {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Jumlah Pinjaman</label>
            <div className='relative'>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                Rp
              </span>
              <Input
                type='text'
                className='pl-10'
                placeholder='0'
                value={
                  jumlahNumber > 0 ? jumlahNumber.toLocaleString('id-ID') : ''
                }
                onChange={handleJumlahChange}
              />
            </div>
          </div>
          <div className='grid grid-cols-2 gap-4'>
            <div className='grid gap-2'>
              <label className='text-sm font-medium'>Tenor</label>
              <Select value={tenor} onValueChange={setTenor}>
                <SelectTrigger>
                  <SelectValue placeholder='Pilih tenor' />
                </SelectTrigger>
                <SelectContent>
                  {TENOR_OPTIONS.map(t => (
                    <SelectItem key={t} value={t.toString()}>
                      {t} Bulan
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className='grid gap-2'>
              <label className='text-sm font-medium'>
                Suku Bunga (% per tahun)
              </label>
              <div className='relative'>
                <Input
                  type='number'
                  step='0.1'
                  min='0'
                  value={sukuBunga}
                  onChange={e => setSukuBunga(e.target.value)}
                />
                <span className='absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                  %
                </span>
              </div>
            </div>
          </div>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Metode Bunga</label>
            <Select value={metodeBunga} onValueChange={setMetodeBunga}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih metode bunga' />
              </SelectTrigger>
              <SelectContent>
                {METODE_OPTIONS.map(m => (
                  <SelectItem key={m.value} value={m.value}>
                    {m.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Tujuan Pinjaman</label>
            <Textarea
              placeholder='Jelaskan tujuan penggunaan pinjaman...'
              value={tujuan}
              onChange={e => setTujuan(e.target.value)}
              rows={3}
            />
          </div>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Jaminan</label>
            <Input
              type='text'
              placeholder='Contoh: BPKB Motor, Sertifikat Tanah...'
              value={jaminan}
              onChange={e => setJaminan(e.target.value)}
            />
          </div>
          {jumlahNumber > 0 && tenorNumber > 0 && (
            <div className='rounded-lg border bg-stone-50 p-4 dark:bg-stone-900'>
              <h4 className='text-sm font-semibold mb-3'>
                Estimasi Perhitungan
              </h4>
              <div className='grid grid-cols-3 gap-4'>
                <div>
                  <p className='text-xs text-muted-foreground'>
                    Angsuran per Bulan
                  </p>
                  <p className='text-sm font-semibold text-orange-600'>
                    {formatRupiah(Math.round(preview.angsuranBulanan))}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-muted-foreground'>Total Bunga</p>
                  <p className='text-sm font-semibold'>
                    {formatRupiah(Math.round(preview.totalBunga))}
                  </p>
                </div>
                <div>
                  <p className='text-xs text-muted-foreground'>
                    Total Pengembalian
                  </p>
                  <p className='text-sm font-semibold'>
                    {formatRupiah(Math.round(preview.totalBayar))}
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!memberId || jumlahNumber <= 0 || tenorNumber <= 0}
          >
            Ajukan Pinjaman
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
