'use client';

import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';

interface LoanApprovalActionsProps {
  applicationId: string;
  currentStep: string;
  onApprove: () => void;
  onReject: () => void;
}

export default function LoanApprovalActions({
  applicationId,
  currentStep,
  onApprove,
  onReject,
}: LoanApprovalActionsProps) {
  const [catatan, setCatatan] = useState('');

  const handleApprove = () => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menyetujui pengajuan pinjaman ${applicationId}?`,
    );
    if (confirmed) {
      onApprove();
    }
  };

  const handleReject = () => {
    const confirmed = window.confirm(
      `Apakah Anda yakin ingin menolak pengajuan pinjaman ${applicationId}?`,
    );
    if (confirmed) {
      onReject();
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className='text-base'>Tindakan Persetujuan</CardTitle>
        <p className='text-sm text-muted-foreground'>
          Tahap saat ini: <span className='font-medium'>{currentStep}</span>
        </p>
      </CardHeader>
      <CardContent className='space-y-4'>
        <div className='grid gap-2'>
          <label className='text-sm font-medium'>Catatan</label>
          <Textarea
            placeholder='Tambahkan catatan persetujuan atau penolakan...'
            value={catatan}
            onChange={e => setCatatan(e.target.value)}
            rows={3}
          />
        </div>
        <div className='flex gap-3'>
          <Button
            className='flex-1 bg-green-600 hover:bg-green-700 text-white'
            onClick={handleApprove}
          >
            Setujui
          </Button>
          <Button
            variant='destructive'
            className='flex-1'
            onClick={handleReject}
          >
            Tolak
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
