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

interface InstallmentPaymentFormProps {
  open: boolean;
  onClose: () => void;
}

const LOAN_OPTIONS = [
  {
    id: 'PJM-2026-001',
    memberName: 'Ahmad Subarjo',
    jumlahPinjaman: 25000000,
    angsuranPerBulan: 1291667,
    nextDue: 9,
    dueDate: '2025-12-15',
    isLate: true,
  },
  {
    id: 'PJM-2026-002',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 15000000,
    angsuranPerBulan: 1400000,
    nextDue: 5,
    dueDate: '2026-06-08',
    isLate: false,
  },
  {
    id: 'PJM-2026-005',
    memberName: 'Eko Prasetyo',
    jumlahPinjaman: 30000000,
    angsuranPerBulan: 1550000,
    nextDue: 3,
    dueDate: '2026-04-14',
    isLate: false,
  },
  {
    id: 'PJM-2026-007',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 8000000,
    angsuranPerBulan: 1466667,
    nextDue: 4,
    dueDate: '2026-04-03',
    isLate: false,
  },
  {
    id: 'PJM-2026-012',
    memberName: 'Siti Rahayu',
    jumlahPinjaman: 18000000,
    angsuranPerBulan: 1180000,
    nextDue: 7,
    dueDate: '2026-07-06',
    isLate: false,
  },
];

export default function InstallmentPaymentForm({
  open,
  onClose,
}: InstallmentPaymentFormProps) {
  const [selectedLoan, setSelectedLoan] = useState('');
  const [angsuranKe, setAngsuranKe] = useState('');
  const [jumlahBayar, setJumlahBayar] = useState('');
  const [tanggalBayar, setTanggalBayar] = useState(
    new Date().toISOString().split('T')[0],
  );

  const loan = useMemo(
    () => LOAN_OPTIONS.find(l => l.id === selectedLoan),
    [selectedLoan],
  );

  const denda = useMemo(() => {
    if (!loan || !loan.isLate) return 0;
    return Math.round(loan.angsuranPerBulan * 0.02);
  }, [loan]);

  const totalBayar = useMemo(() => {
    const bayar = parseFloat(jumlahBayar.replace(/[^0-9]/g, '')) || 0;
    return bayar + denda;
  }, [jumlahBayar, denda]);

  const handleLoanChange = (val: string) => {
    setSelectedLoan(val);
    const l = LOAN_OPTIONS.find(lo => lo.id === val);
    if (l) {
      setAngsuranKe(l.nextDue.toString());
      setJumlahBayar(l.angsuranPerBulan.toString());
    }
  };

  const handleSubmit = () => {
    if (!selectedLoan || !jumlahBayar) return;
    onClose();
  };

  const resetForm = () => {
    setSelectedLoan('');
    setAngsuranKe('');
    setJumlahBayar('');
    setTanggalBayar(new Date().toISOString().split('T')[0]);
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
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Pembayaran Angsuran</DialogTitle>
        </DialogHeader>
        <div className='grid gap-4 py-4'>
          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Pinjaman</label>
            <Select value={selectedLoan} onValueChange={handleLoanChange}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih pinjaman' />
              </SelectTrigger>
              <SelectContent>
                {LOAN_OPTIONS.map(l => (
                  <SelectItem key={l.id} value={l.id}>
                    {l.memberName} - {formatRupiah(l.jumlahPinjaman)} ({l.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Angsuran Ke</label>
            <Select value={angsuranKe} onValueChange={setAngsuranKe}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih angsuran' />
              </SelectTrigger>
              <SelectContent>
                {loan ? (
                  Array.from({ length: 3 }, (_, i) => loan.nextDue + i).map(
                    n => (
                      <SelectItem key={n} value={n.toString()}>
                        Angsuran ke-{n}{' '}
                        {n === loan.nextDue ? '(berikutnya)' : ''}
                      </SelectItem>
                    ),
                  )
                ) : (
                  <SelectItem value='-' disabled>
                    Pilih pinjaman terlebih dahulu
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </div>

          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Jumlah Bayar</label>
            <div className='relative'>
              <span className='absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground'>
                Rp
              </span>
              <Input
                type='text'
                className='pl-10'
                value={
                  jumlahBayar
                    ? parseFloat(
                        jumlahBayar.replace(/[^0-9]/g, ''),
                      ).toLocaleString('id-ID')
                    : ''
                }
                onChange={e =>
                  setJumlahBayar(e.target.value.replace(/[^0-9]/g, ''))
                }
              />
            </div>
          </div>

          <div className='grid gap-2'>
            <label className='text-sm font-medium'>Tanggal Bayar</label>
            <Input
              type='date'
              value={tanggalBayar}
              onChange={e => setTanggalBayar(e.target.value)}
            />
          </div>

          {denda > 0 && (
            <div className='rounded-lg border border-red-200 bg-red-50 p-3 dark:border-red-800 dark:bg-red-950'>
              <p className='text-sm font-medium text-red-600 dark:text-red-400'>
                Denda Keterlambatan
              </p>
              <p className='text-lg font-bold text-red-600 dark:text-red-400'>
                {formatRupiah(denda)}
              </p>
              <p className='text-xs text-red-500'>
                Pembayaran melebihi tanggal jatuh tempo
              </p>
            </div>
          )}

          <div className='rounded-lg border bg-stone-50 p-3 dark:bg-stone-900'>
            <div className='flex items-center justify-between'>
              <p className='text-sm font-medium'>Total Bayar</p>
              <p className='text-lg font-bold text-orange-600'>
                {formatRupiah(totalBayar)}
              </p>
            </div>
            {denda > 0 && (
              <p className='text-xs text-muted-foreground mt-1'>
                Angsuran {formatRupiah(totalBayar - denda)} + Denda{' '}
                {formatRupiah(denda)}
              </p>
            )}
          </div>
        </div>

        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!selectedLoan || !jumlahBayar}
          >
            Simpan Pembayaran
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
