'use client';

import dayjs from 'dayjs';
import { Trash2 } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { useGetCurrencyById } from '@/hooks/general_ledger/new/currency/useGetCurrencyById';

import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';

// ============================================================================
// TYPES
// ============================================================================

interface CurrencyDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  pkid: number | null;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface DetailRowProps {
  label: string;
  value: React.ReactNode;
  isLoading?: boolean;
}

function DetailRow({ label, value, isLoading }: DetailRowProps) {
  return (
    <div className='flex flex-col gap-1.5'>
      <span className='text-xs font-bold uppercase tracking-wide text-stone-600 dark:text-stone-400'>
        {label}
      </span>
      {isLoading ? (
        <Skeleton className='h-5 w-3/4' />
      ) : (
        <span className='text-sm font-semibold text-stone-900 dark:text-stone-50'>
          {value}
        </span>
      )}
    </div>
  );
}

interface AccountMappingRowProps {
  label: string;
  account: {
    id: number;
    account_no: string;
    name: string;
  } | null;
}

function AccountMappingRow({ label, account }: AccountMappingRowProps) {
  if (!account) return null;

  return (
    <div className='flex flex-col gap-1.5 rounded-lg border border-stone-200 bg-stone-50/50 p-3 dark:border-stone-800 dark:bg-stone-900/30'>
      <span className='text-xs font-bold uppercase tracking-wide text-stone-600 dark:text-stone-400'>
        {label}
      </span>
      <div className='flex flex-col gap-0.5'>
        <span className='font-mono text-xs font-bold text-orange-600 dark:text-orange-400'>
          {account.account_no}
        </span>
        <span className='text-xs font-medium text-stone-700 dark:text-stone-300'>
          {account.name}
        </span>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const CurrencyDetailModal: React.FC<CurrencyDetailModalProps> = ({
  open,
  onOpenChange,
  pkid,
}) => {
  const { t } = useTranslation();
  const { data: currency, isLoading } = useGetCurrencyById(pkid ?? 0);

  if (!open) return null;

  const hasReceivablePayable =
    currency?.default_ar_account || currency?.default_ap_account;
  const hasAdvanceDiscount =
    currency?.default_adv_sales_account ||
    currency?.default_adv_purchase_account ||
    currency?.default_sales_disc_account;
  const hasExchangeRate =
    currency?.default_realized_gl_account ||
    currency?.default_unrealized_gl_account;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl rounded-xl border border-stone-200 bg-white p-6 shadow-xl dark:border-stone-800 dark:bg-stone-950'>
        <DialogHeader className='mb-4'>
          <DialogTitle className='text-xl font-bold text-stone-900 dark:text-stone-100'>
            {t('currency_details')}
          </DialogTitle>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('currency_details_description')}
          </p>
        </DialogHeader>

        {isLoading ? (
          <div className='flex h-40 items-center justify-center space-y-4'>
            <div className='h-8 w-8 animate-spin rounded-full border-4 border-orange-500 border-t-transparent' />
          </div>
        ) : currency ? (
          <div className='space-y-6 max-h-[70vh] overflow-y-auto pr-2'>
            {/* Flags Section */}
            <div className='flex flex-wrap gap-2.5'>
              {currency.is_deleted && (
                <Badge className='inline-flex items-center gap-1.5 bg-red-100 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-200'>
                  <Trash2 className='h-3.5 w-3.5' />
                  {t('deleted')}
                </Badge>
              )}
              {(currency.is_base || currency.is_base_currency) && (
                <Badge className='inline-flex items-center bg-blue-100 px-3 py-1.5 text-xs font-bold text-blue-800 hover:bg-blue-200 dark:bg-blue-900/40 dark:text-blue-200'>
                  {t('base_currency')}
                </Badge>
              )}
              {currency.is_active ? (
                <Badge className='inline-flex items-center bg-green-100 px-3 py-1.5 text-xs font-bold text-green-800 hover:bg-green-200 dark:bg-green-900/40 dark:text-green-200'>
                  {t('active')}
                </Badge>
              ) : (
                <Badge className='inline-flex items-center bg-red-100 px-3 py-1.5 text-xs font-bold text-red-800 hover:bg-red-200 dark:bg-red-900/40 dark:text-red-200'>
                  {t('inactive')}
                </Badge>
              )}
            </div>

            {/* Basic Information */}
            <div>
              <h3 className='mb-4 text-sm font-bold uppercase tracking-wide text-stone-800 dark:text-stone-200'>
                {t('basic_information')}
              </h3>
              <div className='grid grid-cols-2 gap-4'>
                <DetailRow
                  label={t('code')}
                  value={
                    <span className='font-mono font-semibold text-orange-600 dark:text-orange-400'>
                      {currency.code}
                    </span>
                  }
                />
                <DetailRow label={t('name')} value={currency.name} />
                <DetailRow
                  label={t('symbol')}
                  value={
                    <span className='font-mono font-semibold'>
                      {currency.symbol || '-'}
                    </span>
                  }
                />
              </div>
            </div>

            {/* Account Receivable & Payable Mapping */}
            {hasReceivablePayable && (
              <>
                <Separator className='bg-stone-200 dark:bg-stone-800' />
                <div>
                  <h3 className='mb-4 text-sm font-bold uppercase tracking-wide text-stone-800 dark:text-stone-200'>
                    {t('receivable_payable_accounts')}
                  </h3>
                  <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                    <AccountMappingRow
                      label={t('default_ar_account')}
                      account={currency.default_ar_account ?? null}
                    />
                    <AccountMappingRow
                      label={t('default_ap_account')}
                      account={currency.default_ap_account ?? null}
                    />
                  </div>
                </div>
              </>
            )}

            {/* Advance & Discount Mapping */}
            {hasAdvanceDiscount && (
              <>
                <Separator className='bg-stone-200 dark:bg-stone-800' />
                <div>
                  <h3 className='mb-4 text-sm font-bold uppercase tracking-wide text-stone-800 dark:text-stone-200'>
                    {t('advance_discount_accounts')}
                  </h3>
                  <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                    <AccountMappingRow
                      label={t('default_adv_sales_account')}
                      account={currency.default_adv_sales_account ?? null}
                    />
                    <AccountMappingRow
                      label={t('default_adv_purchase_account')}
                      account={currency.default_adv_purchase_account ?? null}
                    />
                    <div className='col-span-2'>
                      <AccountMappingRow
                        label={t('default_sales_disc_account')}
                        account={currency.default_sales_disc_account ?? null}
                      />
                    </div>
                  </div>
                </div>
              </>
            )}

            {/* Exchange Rate Gain/Loss Mapping */}
            {hasExchangeRate && (
              <>
                <Separator className='bg-stone-200 dark:bg-stone-800' />
                <div>
                  <h3 className='mb-4 text-sm font-bold uppercase tracking-wide text-stone-800 dark:text-stone-200'>
                    {t('exchange_rate_accounts')}
                  </h3>
                  <div className='grid grid-cols-1 gap-3 md:grid-cols-2'>
                    <AccountMappingRow
                      label={t('realized_gain_loss_account')}
                      account={currency.default_realized_gl_account ?? null}
                    />
                    <AccountMappingRow
                      label={t('unrealized_gain_loss_account')}
                      account={currency.default_unrealized_gl_account ?? null}
                    />
                  </div>
                  <p className='mt-3 rounded-md bg-blue-50 p-2.5 text-xs font-medium text-blue-700 dark:bg-blue-900/20 dark:text-blue-300'>
                    {t('exchange_rate_accounts_note')}
                  </p>
                </div>
              </>
            )}

            <Separator className='bg-stone-200 dark:bg-stone-800' />

            {/* Metadata */}
            <div className='grid grid-cols-2 gap-4 rounded-lg border border-stone-200 bg-stone-50/50 p-4 dark:border-stone-800 dark:bg-stone-900/30'>
              <div className='flex flex-col gap-1.5'>
                <span className='text-xs font-bold uppercase tracking-wide text-stone-600 dark:text-stone-400'>
                  {t('created_at')}
                </span>
                <span className='text-xs font-semibold text-stone-700 dark:text-stone-300'>
                  {currency.created_at
                    ? dayjs(currency.created_at).format('DD MMM YYYY, HH:mm')
                    : '-'}
                </span>
              </div>
              <div className='flex flex-col gap-1.5'>
                <span className='text-xs font-bold uppercase tracking-wide text-stone-600 dark:text-stone-400'>
                  {t('last_updated')}
                </span>
                <span className='text-xs font-semibold text-stone-700 dark:text-stone-300'>
                  {currency.updated_at
                    ? dayjs(currency.updated_at).format('DD MMM YYYY, HH:mm')
                    : '-'}
                </span>
              </div>
            </div>
          </div>
        ) : (
          <div className='flex h-20 items-center justify-center text-stone-500'>
            {t('no_data_found')}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default CurrencyDetailModal;
