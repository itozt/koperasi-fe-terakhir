'use client';

import { CheckCircle, Circle, Clock, XCircle } from 'lucide-react';
import React from 'react';

import type { GLStatus } from '@/helpers/utils/account_receivable/gl_integration';

interface GLStatusBadgeProps {
  status: GLStatus;
  journalCode?: string;
  error?: string;
  className?: string;
  showLabel?: boolean;
  onClick?: () => void;
}

const GLStatusBadge: React.FC<GLStatusBadgeProps> = ({
  status,
  journalCode,
  error,
  className = '',
  showLabel = true,
  onClick,
}) => {
  const getStatusConfig = () => {
    const normalizedStatus = status?.toLowerCase();
    switch (normalizedStatus) {
      case 'posted':
        return {
          icon: CheckCircle,
          label: 'Posted',
          bgClass: 'bg-green-100 dark:bg-green-900/20',
          textClass: 'text-green-800 dark:text-green-300',
          borderClass: 'border-green-200 dark:border-green-800',
        };
      case 'failed':
        return {
          icon: XCircle,
          label: 'Failed',
          bgClass: 'bg-red-100 dark:bg-red-900/20',
          textClass: 'text-red-800 dark:text-red-300',
          borderClass: 'border-red-200 dark:border-red-800',
        };
      case 'pending':
        return {
          icon: Clock,
          label: 'Pending',
          bgClass: 'bg-yellow-100 dark:bg-yellow-900/20',
          textClass: 'text-yellow-800 dark:text-yellow-300',
          borderClass: 'border-yellow-200 dark:border-yellow-800',
        };
      case 'not_posted':
      default:
        return {
          icon: Circle,
          label: 'Not Posted',
          bgClass: 'bg-gray-100 dark:bg-gray-900/20',
          textClass: 'text-gray-800 dark:text-gray-300',
          borderClass: 'border-gray-200 dark:border-gray-800',
        };
    }
  };

  const config = getStatusConfig();
  const Icon = config.icon;

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${config.bgClass} ${config.textClass} ${config.borderClass} ${onClick ? 'cursor-pointer hover:opacity-80' : ''} ${className}`}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      aria-label={`General Ledger status: ${config.label}${journalCode ? `, Journal code ${journalCode}` : ''}${error ? `, Error: ${error}` : ''}`}
      title={error || journalCode || undefined}
    >
      <Icon className='h-3.5 w-3.5' />
      {showLabel && <span>{config.label}</span>}
    </div>
  );
};

export default GLStatusBadge;
