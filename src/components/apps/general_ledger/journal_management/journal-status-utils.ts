import { CheckCircle, ShieldAlert, XCircle } from 'lucide-react';

import type { JournalStatus } from '@/hooks/general_ledger/new/journal';

/**
 * Get journal status configuration for badge styling
 */
export function getJournalStatusConfig(status: JournalStatus): {
  variant: 'default' | 'secondary' | 'destructive';
  className: string;
  icon: typeof CheckCircle;
} {
  switch (status) {
    case 'POSTED':
      return {
        variant: 'default',
        className:
          'bg-green-100 text-green-700 hover:bg-green-200 dark:bg-green-900/30 dark:text-green-400',
        icon: CheckCircle,
      };
    case 'VOID':
      return {
        variant: 'destructive',
        className:
          'bg-red-100 text-red-700 hover:bg-red-200 dark:bg-red-900/30 dark:text-red-400',
        icon: XCircle,
      };
    case 'DRAFT':
    default:
      return {
        variant: 'secondary',
        className:
          'bg-stone-100 text-stone-700 hover:bg-stone-200 dark:bg-stone-800 dark:text-stone-400',
        icon: ShieldAlert,
      };
  }
}

/**
 * Get translated journal status label
 */
export function getJournalStatusLabel(
  status: JournalStatus,
  t: (key: string) => string,
): string {
  switch (status) {
    case 'POSTED':
      return t('posted');
    case 'VOID':
      return t('void');
    case 'DRAFT':
    default:
      return t('draft');
  }
}
