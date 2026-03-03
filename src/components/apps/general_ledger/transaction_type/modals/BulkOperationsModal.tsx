'use client';

import React from 'react';

import type { TransactionType } from '@/lib/mock/seed-data';

// ============================================================================
// TYPES
// ============================================================================

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems: TransactionType[];
  onSuccess?: () => void;
}

// ============================================================================
// MAIN COMPONENT (DEPRECATED - Returns null)
// ============================================================================

export default function BulkOperationsModal({
  open,
  onOpenChange,
}: BulkOperationsModalProps) {
  // This modal is deprecated - Transaction Types are read-only
  // Close immediately if opened
  React.useEffect(() => {
    if (open) {
      onOpenChange(false);
    }
  }, [open, onOpenChange]);

  return null;
}
