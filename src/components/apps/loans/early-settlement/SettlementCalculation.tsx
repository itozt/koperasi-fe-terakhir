'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

const members = [
  {
    id: 'A-003',
    name: 'Ahmad Hidayat',
    loans: [{ id: 'L-003', sisaPokok: 18000000, bunga: 12 }],
  },
  {
    id: 'A-005',
    name: 'Eko Prasetyo',
    loans: [{ id: 'L-005', sisaPokok: 12000000, bunga: 12 }],
  },
  {
    id: 'A-008',
    name: 'Hesti Purnamasari',
    loans: [{ id: 'L-008', sisaPokok: 35000000, bunga: 10 }],
  },
];

interface SettlementCalculationProps {
  open: boolean;
  onClose: () => void;
}

export default function SettlementCalculation({
  open,
  onClose,
}: SettlementCalculationProps) {
  const [selectedMember, setSelectedMember] = useState('');
  const member = members.find(m => m.id === selectedMember);
  const loan = member?.loans[0];

  const sisaPokok = loan?.sisaPokok || 0;
  const bungaBerjalan = (sisaPokok * ((loan?.bunga || 0) / 100)) / 12;
  const penaltyRate = 0.02;
  const penalty = sisaPokok * penaltyRate;
  const totalPelunasan = sisaPokok + bungaBerjalan + penalty;

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Kalkulasi Pelunasan Dipercepat</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <div className='space-y-2'>
            <label className='text-sm font-medium'>Pilih Anggota</label>
            <Select value={selectedMember} onValueChange={setSelectedMember}>
              <SelectTrigger>
                <SelectValue placeholder='Pilih anggota...' />
              </SelectTrigger>
              <SelectContent>
                {members.map(m => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name} ({m.id})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {loan && (
            <div className='rounded-md border p-4 space-y-3'>
              <h4 className='font-semibold'>Rincian Pelunasan</h4>
              <div className='space-y-2 text-sm'>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>Sisa Pokok</span>
                  <span>{formatRupiah(sisaPokok)}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>
                    Bunga Berjalan (bulan ini)
                  </span>
                  <span>{formatRupiah(Math.round(bungaBerjalan))}</span>
                </div>
                <div className='flex justify-between'>
                  <span className='text-muted-foreground'>
                    Penalti Pelunasan Dipercepat (2%)
                  </span>
                  <span>{formatRupiah(penalty)}</span>
                </div>
                <div className='flex justify-between border-t pt-2 font-bold text-base'>
                  <span>Total Pelunasan</span>
                  <span className='text-orange-600'>
                    {formatRupiah(Math.round(totalPelunasan))}
                  </span>
                </div>
              </div>
              <p className='text-xs text-muted-foreground'>
                Formula: Total = Sisa Pokok + Bunga Berjalan + Penalti
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button
            disabled={!loan}
            onClick={() => {
              window.alert('Pengajuan pelunasan dipercepat berhasil dikirim');
              onClose();
            }}
          >
            Ajukan Pelunasan
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
