'use client';

import React from 'react';

import type { TransactionType } from '@/hooks/general_ledger/new/transaction_type/types';

interface TransactionTypeFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: TransactionType | null;
  initialTab?: 'single' | 'bulk';
}

export default function TransactionTypeFormModal({
  open,
  onOpenChange,
}: TransactionTypeFormModalProps) {
  // This modal is deprecated - Transaction Types are read-only
  // Close immediately if opened
  React.useEffect(() => {
    if (open) {
      onOpenChange(false);
    }
  }, [open, onOpenChange]);

  return null;
}
