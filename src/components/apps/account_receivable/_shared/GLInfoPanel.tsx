'use client';

import { ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  GLAccountBreakdown,
  GLJournalInfo,
} from '@/helpers/utils/account_receivable/gl_integration';
import { formatCurrencyDisplay } from '@/helpers/utils/common/sanitazion';

import GLStatusBadge from './GLStatusBadge';

interface GLInfoPanelProps {
  glJournal?: GLJournalInfo;
  accountBreakdown?: GLAccountBreakdown[];
  onViewJournal?: () => void;
  className?: string;
}

const GLInfoPanel: React.FC<GLInfoPanelProps> = ({
  glJournal,
  accountBreakdown,
  onViewJournal,
  className = '',
}) => {
  const { t } = useTranslation();
  const [isExpanded, setIsExpanded] = useState(false);

  if (!glJournal || glJournal.status === 'not_posted') {
    return null;
  }

  return (
    <div
      className={`rounded-lg border border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 ${className}`}
    >
      {/* Header */}
      <button
        type='button'
        onClick={() => setIsExpanded(!isExpanded)}
        className='flex w-full items-center justify-between p-4 text-left hover:bg-stone-50 dark:hover:bg-stone-900/50'
      >
        <div className='flex items-center gap-3'>
          <h3 className='text-sm font-semibold text-stone-900 dark:text-stone-100'>
            {t('gl_information') || 'General Ledger Information'}
          </h3>
          <GLStatusBadge
            status={glJournal.status}
            journalCode={glJournal.journal_code}
          />
        </div>
        {isExpanded ? (
          <ChevronUp className='h-4 w-4 text-stone-500' />
        ) : (
          <ChevronDown className='h-4 w-4 text-stone-500' />
        )}
      </button>

      {/* Content */}
      {isExpanded && (
        <div className='border-t border-stone-200 p-4 dark:border-stone-800'>
          <div className='space-y-4'>
            {/* Journal Info */}
            <div className='grid grid-cols-2 gap-4'>
              {glJournal.journal_code && (
                <div>
                  <p className='text-xs text-stone-500 dark:text-stone-400'>
                    {t('journal_code') || 'Journal Code'}
                  </p>
                  <p className='mt-1 font-mono text-sm font-medium text-stone-900 dark:text-stone-100'>
                    {glJournal.journal_code}
                  </p>
                </div>
              )}
              {glJournal.posted_at && (
                <div>
                  <p className='text-xs text-stone-500 dark:text-stone-400'>
                    {t('posted_date') || 'Posted Date'}
                  </p>
                  <p className='mt-1 text-sm text-stone-900 dark:text-stone-100'>
                    {new Date(glJournal.posted_at).toLocaleString('id-ID', {
                      dateStyle: 'medium',
                      timeStyle: 'short',
                    })}
                  </p>
                </div>
              )}
            </div>

            {/* Error Message */}
            {glJournal.status === 'failed' && glJournal.error && (
              <div className='rounded-md bg-red-50 p-3 dark:bg-red-900/10'>
                <p className='text-xs font-medium text-red-800 dark:text-red-300'>
                  {t('error') || 'Error'}
                </p>
                <p className='mt-1 text-sm text-red-700 dark:text-red-400'>
                  {glJournal.error}
                </p>
              </div>
            )}

            {/* Account Breakdown */}
            {accountBreakdown && accountBreakdown.length > 0 && (
              <div>
                <p className='mb-2 text-xs font-medium text-stone-700 dark:text-stone-300'>
                  {t('account_breakdown') || 'Account Breakdown'}
                </p>
                <div className='space-y-2'>
                  {accountBreakdown.map((account, index) => (
                    <div
                      key={index}
                      className='flex items-center justify-between rounded-md bg-stone-50 p-2 dark:bg-stone-900/50'
                    >
                      <div className='flex-1'>
                        <p className='text-xs font-medium text-stone-900 dark:text-stone-100'>
                          {account.coa_number} - {account.coa_name}
                        </p>
                      </div>
                      <div className='flex gap-4 text-xs'>
                        {account.debit > 0 && (
                          <span className='text-green-700 dark:text-green-400'>
                            DR: {formatCurrencyDisplay(account.debit, 'IDR')}
                          </span>
                        )}
                        {account.credit > 0 && (
                          <span className='text-blue-700 dark:text-blue-400'>
                            CR: {formatCurrencyDisplay(account.credit, 'IDR')}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* View Journal Button */}
            {onViewJournal && glJournal.journal_code && (
              <button
                type='button'
                onClick={onViewJournal}
                className='flex items-center gap-2 text-sm font-medium text-orange-600 hover:text-orange-700 dark:text-orange-400 dark:hover:text-orange-300'
              >
                <ExternalLink className='h-4 w-4' />
                {t('view_full_journal_entry') || 'View Full Journal Entry'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default GLInfoPanel;
