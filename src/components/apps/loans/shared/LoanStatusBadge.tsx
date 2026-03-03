'use client';

import React from 'react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface LoanStatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<
  string,
  {
    label: string;
    variant:
      | 'default'
      | 'secondary'
      | 'destructive'
      | 'outline'
      | 'success'
      | 'warning'
      | 'info';
  }
> = {
  pending: { label: 'Menunggu', variant: 'secondary' },
  verifikasi: { label: 'Verifikasi', variant: 'info' },
  disetujui: { label: 'Disetujui', variant: 'success' },
  ditolak: { label: 'Ditolak', variant: 'destructive' },
  dicairkan: { label: 'Dicairkan', variant: 'default' },
  lunas: { label: 'Lunas', variant: 'success' },
  belum_bayar: { label: 'Belum Bayar', variant: 'destructive' },
  terlambat: { label: 'Terlambat', variant: 'warning' },
  sudah_bayar: { label: 'Sudah Bayar', variant: 'success' },
};

const LoanStatusBadge: React.FC<LoanStatusBadgeProps> = ({
  status,
  className,
}) => {
  const normalizedStatus = status?.toLowerCase();
  const config = statusConfig[normalizedStatus];

  if (!config) {
    return (
      <Badge variant='outline' className={cn(className)}>
        {status}
      </Badge>
    );
  }

  return (
    <Badge variant={config.variant} className={cn(className)}>
      {config.label}
    </Badge>
  );
};

export default LoanStatusBadge;
