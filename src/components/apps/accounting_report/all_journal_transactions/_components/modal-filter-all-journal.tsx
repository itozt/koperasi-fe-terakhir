'use client';

import { CalendarIcon, Filter } from 'lucide-react';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { CoaMultiCombobox } from '@/components/apps/general_ledger/coa/CoaMultiCombobox';
import { TransactionTypeMultiCombobox } from '@/components/apps/general_ledger/transaction_type/TransactionTypeMultiCombobox';
import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

export interface FilterParams {
  startDate: Date | null;
  endDate: Date | null;
  accountIds: string[]; // CoaMultiCombobox with valueKey="id" returns string[] of IDs
  transactionTypes: string[];
  refNo?: string;
  description?: string;
  minAmount?: string;
  maxAmount?: string;
  status?: 'draft' | 'posted' | 'void' | 'all';
}

interface ModalFilterAllJournalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFilter: (filters: FilterParams) => void;
  defaultFilters: FilterParams;
}

const QUICK_FILTERS = [
  { label: 'Hari Ini', key: 'today' },
  { label: 'Minggu Ini', key: 'week' },
  { label: 'Bulan Ini', key: 'month' },
  { label: 'Bulan Lalu', key: 'lastMonth' },
  { label: 'Tahun Ini', key: 'year' },
];

const getDateRange = (key: string): { start: Date; end: Date } | null => {
  const today = new Date();
  const end = new Date(today);

  switch (key) {
    case 'today':
      return { start: new Date(today), end };
    case 'week': {
      const start = new Date(today);
      start.setDate(today.getDate() - today.getDay());
      return { start, end };
    }
    case 'month': {
      const start = new Date(today.getFullYear(), today.getMonth(), 1);
      return { start, end };
    }
    case 'lastMonth': {
      const start = new Date(today.getFullYear(), today.getMonth() - 1, 1);
      const end = new Date(today.getFullYear(), today.getMonth(), 0);
      return { start, end };
    }
    case 'year': {
      const start = new Date(today.getFullYear(), 0, 1);
      return { start, end };
    }
    default:
      return null;
  }
};

const ModalFilterAllJournal: React.FC<ModalFilterAllJournalProps> = ({
  open,
  onOpenChange,
  onApplyFilter,
  defaultFilters,
}) => {
  const { t } = useTranslation();
  const [startDate, setStartDate] = useState<Date | null>(
    defaultFilters.startDate,
  );
  const [endDate, setEndDate] = useState<Date | null>(defaultFilters.endDate);
  const [selectedTypes, setSelectedTypes] = useState<string[]>(
    defaultFilters.transactionTypes || [],
  );
  const [accountIds, setAccountIds] = useState<string[]>(
    defaultFilters.accountIds || [],
  );
  const [refNo, setRefNo] = useState(defaultFilters.refNo || '');
  const [description, setDescription] = useState(
    defaultFilters.description || '',
  );
  const [minAmount, setMinAmount] = useState(defaultFilters.minAmount || '');
  const [maxAmount, setMaxAmount] = useState(defaultFilters.maxAmount || '');
  const [status, setStatus] = useState<
    'draft' | 'posted' | 'void' | 'all' | undefined
  >(defaultFilters.status);

  const handleApplyQuickFilter = useCallback((key: string) => {
    const range = getDateRange(key);
    if (range) {
      setStartDate(range.start);
      setEndDate(range.end);
    }
  }, []);

  const handleSubmit = () => {
    onApplyFilter({
      startDate,
      endDate,
      accountIds,
      transactionTypes: selectedTypes,
      refNo,
      description,
      minAmount,
      maxAmount,
      status,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0'>
        <DialogHeader className='px-6 py-5 border-b bg-stone-50 dark:bg-stone-900/50'>
          <div className='flex items-center gap-4'>
            <div className='flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 shadow-sm'>
              <Filter className='h-6 w-6 text-primary' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-extrabold text-primary tracking-tight'>
                {t('parameter_report') || 'Parameter Laporan'}
              </DialogTitle>
              <p className='text-sm font-medium text-muted-foreground mt-1'>
                {t('all_journal_transactions') || 'Semua Transaksi Jurnal'}
              </p>
            </div>
          </div>
        </DialogHeader>

        <div className='px-6 py-6 space-y-8'>
          {/* Date Range Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <CalendarIcon className='h-4 w-4 text-primary' />
              {t('period_date') || 'Periode Tanggal'}
            </h3>

            <div className='grid grid-cols-2 gap-5'>
              {/* Start Date */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('from_date') || 'Dari Tanggal'}
                </Label>
                <DatePickerInput
                  value={startDate}
                  onChange={setStartDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
                />
              </div>

              {/* End Date */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('to_date') || 'S/d Tanggal'}
                </Label>
                <DatePickerInput
                  value={endDate}
                  onChange={setEndDate}
                  placeholder={t('select_date') || 'Pilih tanggal'}
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500'
                />
              </div>
            </div>

            {/* Quick Filter Chips */}
            <div className='flex flex-wrap gap-2'>
              {QUICK_FILTERS.map(filter => (
                <button
                  key={filter.key}
                  onClick={() => handleApplyQuickFilter(filter.key)}
                  className='inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold rounded-full border border-stone-200 dark:border-stone-700 bg-white dark:bg-stone-800 text-stone-700 dark:text-stone-300 hover:bg-primary hover:text-primary-foreground hover:border-primary transition-all shadow-sm'
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Additional Filter Section */}
          <div className='space-y-4'>
            <h3 className='text-base font-bold text-foreground flex items-center gap-2 pb-2 border-b'>
              <Filter className='h-4 w-4 text-primary' />
              {t('additional_filters') || 'Filter Tambahan'}
            </h3>

            {/* Account Filter */}
            <div className='space-y-2.5'>
              <Label className='text-sm font-semibold text-foreground'>
                {t('account') || 'Akun'}
              </Label>
              <CoaMultiCombobox
                value={accountIds}
                onChange={setAccountIds}
                valueKey='id'
                placeholder={t('select_accounts') || 'Pilih Akun...'}
              />
              <p className='text-xs text-muted-foreground'>
                {t('leave_empty_for_all_accounts') ||
                  'Biarkan kosong untuk semua akun'}
              </p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 gap-5'>
              {/* Transaction Type Filter */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('transaction_type') || 'Tipe Transaksi'}
                </Label>
                <TransactionTypeMultiCombobox
                  value={selectedTypes}
                  onChange={setSelectedTypes}
                  placeholder={
                    t('all_transaction_types') || 'Semua Tipe Transaksi'
                  }
                  className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 !mt-1'
                />
              </div>

              {/* Status Filter */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('status') || 'Status'}
                </Label>
                <Select
                  value={status}
                  onValueChange={val =>
                    setStatus(val as 'draft' | 'posted' | 'void' | 'all')
                  }
                >
                  <SelectTrigger className='h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100'>
                    <SelectValue
                      placeholder={t('all_status') || 'Semua Status'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value='all'>
                      {t('all_status') || 'Semua Status'}
                    </SelectItem>
                    <SelectItem value='posted'>
                      {t('posted') || 'Posted'}
                    </SelectItem>
                    <SelectItem value='draft'>
                      {t('draft') || 'Draft'}
                    </SelectItem>
                    <SelectItem value='void'>{t('void') || 'Void'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Ref Number Filter */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('ref_number') || 'No. Bukti'}
                </Label>
                <Input
                  type='text'
                  placeholder='Cari nomor bukti...'
                  value={refNo}
                  onChange={e => setRefNo(e.target.value)}
                  className='text-sm font-normal h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>

              {/* Description Filter */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('description') || 'Keterangan'}
                </Label>
                <Input
                  type='text'
                  placeholder='Cari keterangan...'
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  className='text-sm font-normal h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>

              {/* Amount Range */}
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('min_amount') || 'Jumlah Min'}
                </Label>
                <Input
                  type='number'
                  placeholder='0'
                  value={minAmount}
                  onChange={e => setMinAmount(e.target.value)}
                  className='text-sm font-normal h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>
              <div className='space-y-2.5'>
                <Label className='text-sm font-semibold text-foreground'>
                  {t('max_amount') || 'Jumlah Max'}
                </Label>
                <Input
                  type='number'
                  placeholder='0'
                  value={maxAmount}
                  onChange={e => setMaxAmount(e.target.value)}
                  className='text-sm font-normal h-10 border-stone-300 dark:border-stone-700 bg-white dark:bg-stone-900 text-stone-900 dark:text-stone-100 placeholder:text-stone-500 dark:placeholder:text-stone-400 focus-visible:ring-primary shadow-sm'
                />
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className='p-6 pt-2 gap-3'>
          <Button
            variant='outline'
            onClick={() => onOpenChange(false)}
            className='h-11 px-8 font-semibold text-muted-foreground hover:text-foreground border-slate-200 bg-white'
          >
            {t('cancel') || 'Batal'}
          </Button>
          <Button
            onClick={handleSubmit}
            className='h-11 px-8 font-bold bg-primary hover:bg-primary/90 shadow-md text-white transition-all hover:scale-[1.02] active:scale-[0.98]'
          >
            {t('show_report') || 'Tampilkan Laporan'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ModalFilterAllJournal;
