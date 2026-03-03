'use client';

import { Calculator, Lock, Printer } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface SHUCalculationActionsProps {
  isLocked: boolean;
  onCalculate: () => void;
  onLock: () => void;
}

const SHUCalculationActions = ({
  isLocked,
  onCalculate,
  onLock,
}: SHUCalculationActionsProps) => {
  const handleLock = () => {
    const confirmed = window.confirm(
      'Apakah Anda yakin ingin mengunci perhitungan SHU? Setelah dikunci, perhitungan tidak dapat diubah lagi.',
    );
    if (confirmed) {
      onLock();
    }
  };

  return (
    <div className='flex flex-wrap items-center gap-3'>
      <Button onClick={onCalculate} disabled={isLocked}>
        <Calculator className='h-4 w-4' />
        Hitung SHU
      </Button>

      <Button variant='destructive' onClick={handleLock} disabled={isLocked}>
        <Lock className='h-4 w-4' />
        Kunci Perhitungan
      </Button>

      <Button variant='outline'>
        <Printer className='h-4 w-4' />
        Preview Cetak
      </Button>

      {isLocked && <Badge variant='warning'>Perhitungan Terkunci</Badge>}
    </div>
  );
};

export default SHUCalculationActions;
