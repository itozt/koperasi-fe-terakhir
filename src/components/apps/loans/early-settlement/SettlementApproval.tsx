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
import { cn } from '@/lib/utils';

const formatRupiah = (amount: number): string =>
  'Rp ' + amount.toLocaleString('id-ID');

interface SettlementApprovalProps {
  open: boolean;
  onClose: () => void;
}

const approvalSteps = [
  {
    role: 'Anggota',
    status: 'approved' as const,
    name: 'Joko Widodo',
    date: '2024-12-10',
  },
  { role: 'Bendahara', status: 'pending' as const, name: '', date: '' },
  { role: 'Ketua', status: 'pending' as const, name: '', date: '' },
];

export default function SettlementApproval({
  open,
  onClose,
}: SettlementApprovalProps) {
  const [notes, setNotes] = useState('');

  return (
    <Dialog open={open} onOpenChange={v => !v && onClose()}>
      <DialogContent className='max-w-lg'>
        <DialogHeader>
          <DialogTitle>Persetujuan Pelunasan Dipercepat</DialogTitle>
        </DialogHeader>
        <div className='space-y-4'>
          <div className='rounded-md border p-4 space-y-2 text-sm'>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Anggota</span>
              <span className='font-medium'>Joko Widodo (A-010)</span>
            </div>
            <div className='flex justify-between'>
              <span className='text-muted-foreground'>Total Pelunasan</span>
              <span className='font-bold'>{formatRupiah(8755000)}</span>
            </div>
          </div>

          <div className='space-y-3'>
            <h4 className='text-sm font-semibold'>Status Persetujuan</h4>
            <div className='flex items-center justify-between'>
              {approvalSteps.map((step, i) => (
                <div key={i} className='flex flex-col items-center gap-1'>
                  <div
                    className={cn(
                      'flex h-10 w-10 items-center justify-center rounded-full border-2 text-sm font-bold',
                      step.status === 'approved' &&
                        'border-green-500 bg-green-50 text-green-600',
                      step.status === 'pending' &&
                        'border-stone-300 bg-stone-50 text-stone-400',
                    )}
                  >
                    {step.status === 'approved' ? '✓' : i + 1}
                  </div>
                  <span className='text-xs font-medium'>{step.role}</span>
                  {step.name && (
                    <span className='text-xs text-muted-foreground'>
                      {step.name}
                    </span>
                  )}
                  {step.date && (
                    <span className='text-xs text-muted-foreground'>
                      {step.date}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className='space-y-2'>
            <label className='text-sm font-medium'>Catatan</label>
            <textarea
              className='flex min-h-[80px] w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm placeholder:text-stone-400 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-orange-500 dark:border-stone-600 dark:bg-stone-800'
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder='Tambahkan catatan persetujuan...'
            />
          </div>
        </div>
        <DialogFooter className='gap-2'>
          <Button variant='outline' onClick={onClose}>
            Batal
          </Button>
          <Button
            variant='destructive'
            onClick={() => {
              window.alert('Pengajuan ditolak');
              onClose();
            }}
          >
            Tolak
          </Button>
          <Button
            onClick={() => {
              window.alert('Pengajuan disetujui');
              onClose();
            }}
          >
            Setujui
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
