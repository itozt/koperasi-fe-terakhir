import { Trash } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import JournalLineInput from '@/components/apps/general_ledger/journal_management/journal-line-input';
import { DocumentUploadSection } from '@/components/apps/general_ledger/journal_management/modals/DocumentUploadSection';
import { NumberingCombobox } from '@/components/apps/general_ledger/numbering/NumberingCombobox';
import { Button } from '@/components/ui/button';
import { DatePickerInput } from '@/components/ui/date-picker-input';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

import {
  type JournalDocumentProperty,
  type JournalProperty,
} from '@/helpers/utils/general_ledger/journal';

interface JournalFormSectionProps {
  data: JournalProperty;
  onChange: (data: JournalProperty) => void;
  index?: number;
  onRemove?: (index: number) => void;
  isBulk?: boolean;
  canRemove?: boolean;
  isEditMode?: boolean;
  showCurrency?: boolean;
  onDocumentsChange?: (documents: JournalDocumentProperty[]) => void;
  onUploadDocument?: (
    file: File,
  ) => Promise<
    Omit<JournalDocumentProperty, 'id' | 'is_image' | 'is_pdf' | 'file_size_kb'>
  >;
}

export const JournalFormSection: React.FC<JournalFormSectionProps> = ({
  data,
  onChange,
  index,
  onRemove,
  isBulk = false,
  canRemove = false,
  isEditMode = false,
  showCurrency = false,
  onDocumentsChange,
  onUploadDocument,
}) => {
  const { t } = useTranslation();

  const updateField = (
    field: keyof JournalProperty,
    value: JournalProperty[keyof JournalProperty],
  ) => {
    onChange({ ...data, [field]: value });
  };

  // Calculate totals for balance display
  const totalDebit = data.details.reduce(
    (sum, item) => sum + Number(item.debit || 0),
    0,
  );
  const totalCredit = data.details.reduce(
    (sum, item) => sum + Number(item.credit || 0),
    0,
  );
  const difference = Math.abs(totalDebit - totalCredit);
  const isBalanced = difference <= 0.01;

  return (
    <div
      className={`rounded-xl border bg-white shadow-sm transition-shadow hover:shadow-md dark:bg-stone-950 ${
        isBulk
          ? 'border-stone-300 dark:border-stone-700 mb-4'
          : 'border-stone-200 dark:border-stone-800'
      }`}
    >
      {/* Header for Bulk Mode */}
      {isBulk && (
        <div className='flex items-center justify-between border-b border-stone-200 bg-stone-50 px-5 py-3 dark:border-stone-800 dark:bg-stone-900/50 rounded-t-xl'>
          <div className='flex items-center gap-3'>
            <span className='flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-sm font-bold text-orange-600 dark:bg-orange-900/30 dark:text-orange-400'>
              {typeof index === 'number' ? index + 1 : ''}
            </span>
            <h3 className='text-base font-semibold text-stone-800 dark:text-stone-200'>
              {t('journal_entry')}
            </h3>
          </div>
          {canRemove && onRemove && typeof index === 'number' && (
            <Button
              type='button'
              variant='ghost'
              size='sm'
              onClick={() => onRemove(index)}
              className='h-8 text-red-500 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
            >
              <Trash className='mr-1.5 h-3.5 w-3.5' />
              {t('remove')}
            </Button>
          )}
        </div>
      )}

      {/* Form Content */}
      <div className='p-5'>
        {/* Row 1: Tanggal dan Format Penomoran - Sesuai Accurate Online */}
        <div className='grid grid-cols-1 gap-5 sm:grid-cols-2 mb-5'>
          {/* Tanggal */}
          <div>
            <Label className='mb-2 block text-sm font-bold text-gray-900 dark:text-gray-100'>
              {t('date')}
              <span className='ml-1 text-red-600'>*</span>
            </Label>
            <DatePickerInput
              value={data.post_date ? new Date(data.post_date) : null}
              onChange={date => updateField('post_date', date)}
              className='h-11 w-full font-medium text-gray-900 dark:text-gray-50'
            />
          </div>

          {/* Format Penomoran - Pilihan Seri/Buku Nomor */}
          <div>
            <Label className='mb-2 block text-sm font-bold text-gray-900 dark:text-gray-100'>
              {t('numbering_format')}
              <span className='ml-1 text-red-600'>*</span>
            </Label>
            <NumberingCombobox
              value={data.numbering_id ?? null}
              onChange={val => updateField('numbering_id', val)}
              modal={true}
              className='h-11 w-full'
              disabled={!data.is_auto_number || isEditMode}
              placeholder={t('select_numbering_format')}
            />
            <p className='mt-1 text-xs text-stone-500 dark:text-stone-400'>
              {data.is_auto_number
                ? t('auto_number_format_helper')
                : t('manual_number_no_format_needed')}
            </p>
          </div>
        </div>

        {/* Row 2: Nomor Transaksi dengan Toggle Auto/Manual */}
        <div className='mb-5'>
          <div className='flex items-center justify-between mb-2'>
            <Label className='text-sm font-bold text-gray-900 dark:text-gray-100'>
              {t('transaction_number')}
              <span className='ml-1 text-red-600'>*</span>
            </Label>
            <div className='flex items-center gap-2'>
              <Label
                htmlFor='auto-number-toggle'
                className='text-xs font-medium text-stone-600 dark:text-stone-400'
              >
                {t('auto_numbering')}
              </Label>
              <Switch
                id='auto-number-toggle'
                checked={data.is_auto_number ?? true}
                onCheckedChange={checked =>
                  updateField('is_auto_number', checked)
                }
                disabled={isEditMode}
              />
            </div>
          </div>
          <Input
            value={data.is_auto_number ? '' : data.code || ''}
            onChange={e => updateField('code', e.target.value)}
            placeholder={
              data.is_auto_number
                ? t('will_be_generated_automatically')
                : t('enter_transaction_number_manually')
            }
            disabled={data.is_auto_number || isEditMode}
            className='h-11 font-medium text-gray-900 dark:text-gray-50 disabled:bg-stone-100 disabled:text-stone-500 dark:disabled:bg-stone-900 dark:disabled:text-stone-400'
          />
        </div>

        {/* Row 3: Keterangan/Memo */}
        <div className='mb-5'>
          <Label className='mb-2 block text-sm font-bold text-gray-900 dark:text-gray-100'>
            {t('description')}
          </Label>
          <Textarea
            value={data.notes || ''}
            onChange={e => updateField('notes', e.target.value)}
            placeholder={t('enter_description')}
            rows={3}
            className='flex min-h-[80px] w-full rounded-md border border-stone-200 bg-transparent px-3 py-2 text-sm shadow-sm font-medium text-gray-900 placeholder:text-stone-400 focus-visible:border-orange-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-offset-0 focus-visible:ring-orange-500 disabled:cursor-not-allowed disabled:opacity-50 dark:border-stone-800 dark:bg-stone-900 dark:text-gray-50 dark:placeholder:text-stone-500 dark:focus-visible:border-orange-600 dark:focus-visible:ring-orange-600'
          />
        </div>

        {/* Document Upload Section */}
        {onUploadDocument && onDocumentsChange && (
          <div className='space-y-2'>
            <Label className='text-sm font-semibold text-gray-900 dark:text-gray-100'>
              {t('attachments')}
            </Label>
            <DocumentUploadSection
              documents={data.documents || []}
              onChange={onDocumentsChange}
              disabled={false}
            />
          </div>
        )}

        {/* Journal Lines Section */}
        <div className='mt-6'>
          <div className='rounded-xl border-2 bg-gradient-to-br from-background to-muted/20 p-6 shadow-sm'>
            <div className='mb-4 flex items-center gap-2'>
              <Label className='text-base font-bold uppercase tracking-wide text-gray-900 dark:text-gray-100'>
                {t('journal_lines_details')}
                <span className='ml-1 text-red-600'>*</span>
              </Label>
            </div>
            <JournalLineInput
              details={data.details}
              onChange={(details: JournalProperty['details']) =>
                updateField('details', details)
              }
              showCurrency={showCurrency}
            />
          </div>
        </div>

        {/* Balance Summary Footer - Sticky */}
        {!isBulk && (
          <div className='mt-6 rounded-xl border-2 border-stone-300 dark:border-stone-700 bg-gradient-to-r from-stone-50 to-stone-100 dark:from-stone-900 dark:to-stone-800 p-5 shadow-sm'>
            <div className='grid grid-cols-1 sm:grid-cols-3 gap-4'>
              {/* Total Debit */}
              <div className='flex flex-col'>
                <span className='text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1'>
                  {t('total_debit')}
                </span>
                <span className='text-2xl font-bold font-mono text-blue-600 dark:text-blue-400'>
                  Rp{' '}
                  {totalDebit.toLocaleString('id-ID', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              {/* Total Credit */}
              <div className='flex flex-col'>
                <span className='text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1'>
                  {t('total_credit')}
                </span>
                <span className='text-2xl font-bold font-mono text-green-600 dark:text-green-400'>
                  Rp{' '}
                  {totalCredit.toLocaleString('id-ID', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </span>
              </div>

              {/* Selisih */}
              <div className='flex flex-col'>
                <span className='text-xs font-bold uppercase text-stone-600 dark:text-stone-400 mb-1'>
                  {t('difference')}
                </span>
                <div className='flex items-center gap-2'>
                  {isBalanced ? (
                    <>
                      <span className='h-3 w-3 rounded-full bg-green-500 animate-pulse' />
                      <span className='text-2xl font-bold font-mono text-green-600 dark:text-green-400'>
                        Rp 0
                      </span>
                    </>
                  ) : (
                    <>
                      <span className='h-3 w-3 rounded-full bg-red-500 animate-pulse' />
                      <span className='text-2xl font-bold font-mono text-red-600 dark:text-red-400'>
                        Rp{' '}
                        {difference.toLocaleString('id-ID', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </span>
                    </>
                  )}
                </div>
                {!isBalanced && (
                  <span className='text-xs text-red-500 dark:text-red-400 mt-1 font-medium'>
                    {t('journal_not_balanced')}
                  </span>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
