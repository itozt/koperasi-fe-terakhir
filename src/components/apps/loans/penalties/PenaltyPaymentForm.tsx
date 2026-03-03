'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

interface PenaltyPaymentFormProps {
  open: boolean;
  onClose: () => void;
  penalty?: {
    memberId: string;
    memberName: string;
    totalDenda: number;
    hariTerlambat: number;
    angsuranKe: number;
  };
}

export default function PenaltyPaymentForm({
  open,
  onClose,
  penalty,
}: PenaltyPaymentFormProps) {
  if (!penalty) return null;

  const handleSubmit = () => {
    window.alert('Pembayaran denda berhasil disimpan');
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Pembayaran Denda</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <div className='rounded-md border p-4 space-y-2'>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Anggota</span>
              <span className='font-medium'>
                {penalty.memberName} ({penalty.memberId})
              </span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Angsuran Ke</span>
              <span>Ke-{penalty.angsuranKe}</span>
            </div>
            <div className='flex justify-between text-sm'>
              <span className='text-muted-foreground'>Hari Terlambat</span>
              <span>{penalty.hariTerlambat} hari</span>
            </div>
            <div className='flex justify-between text-sm font-bold border-t pt-2'>
              <span>Total Denda</span>
              <span className='text-red-600'>
                {formatRupiah(penalty.totalDenda)}
              </span>
            </div>
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium'>Tanggal Bayar</label>
            <Input
              type='date'
              defaultValue={new Date().toISOString().split('T')[0]}
            />
          </div>
          <div className='space-y-2'>
            <label className='text-sm font-medium'>Jumlah Bayar</label>
            <Input
              type='text'
              value={formatRupiah(penalty.totalDenda)}
              readOnly
              className='bg-stone-50'
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button onClick={handleSubmit}>Bayar Denda</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
