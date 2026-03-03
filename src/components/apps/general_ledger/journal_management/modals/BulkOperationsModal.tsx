'use client';

import { BookOpen, Plus } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useUploadDocument } from '@/hooks/general_ledger/new/cloudinary/useUploadDocument';
import {
  CreateGLJournalVoucherRequest,
  type GLJournalVoucher,
  UpdateGLJournalVoucherRequest,
  useCreateJournalVoucher,
  useUpdateJournalVoucher,
} from '@/hooks/general_ledger/new/journal';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import { JournalFormSection } from '@/components/apps/general_ledger/journal_management/modals/JournalFormSection';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';
import {
  journalInitialState,
  type JournalProperty,
} from '@/helpers/utils/general_ledger/journal';
import { validateJournalForm } from '@/helpers/utils/general_ledger/journal-validation';
import { journalDetailInitialState } from '@/helpers/utils/general_ledger/journalDetail';

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems?: GLJournalVoucher[];
  onSuccess?: () => void;
}

interface ExtendedJournalProperty extends JournalProperty {
  _id: string;
  id?: number;
}

export default function BulkOperationsModal({
  open,
  onOpenChange,
  mode,
  selectedItems = [],
  onSuccess,
}: BulkOperationsModalProps) {
  const { t } = useTranslation();

  // --------------------------------------------------------------------------
  // SESSION STORAGE
  // --------------------------------------------------------------------------
  const sessionKey = 'journal-bulk-operations';
  const [sessionRows, saveRowsToSession, clearSession] = useSessionStorage<
    ExtendedJournalProperty[]
  >(sessionKey, []);

  // --------------------------------------------------------------------------
  // API HOOKS
  // --------------------------------------------------------------------------
  const { mutateAsync: createJournal, isPending: isCreating } =
    useCreateJournalVoucher();
  const { mutateAsync: updateJournal, isPending: isUpdating } =
    useUpdateJournalVoucher();

  // Document upload hook
  const { mutateAsync: uploadDocument } = useUploadDocument();

  const isPending = isCreating || isUpdating;

  // --------------------------------------------------------------------------
  // FORM STATE
  // --------------------------------------------------------------------------
  const [rows, setRows] = useState<ExtendedJournalProperty[]>([]);

  // Initialize Data
  // Initialization Guard
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize Data
  useEffect(() => {
    if (open) {
      if (isInitialized) return;

      if (mode === 'update' && selectedItems.length > 0) {
        const initialRows: ExtendedJournalProperty[] = selectedItems.map(jv => {
          return {
            _id: crypto.randomUUID(),
            id: jv.id,
            // Map to new API fields
            transaction_number: jv.transaction_number || '',
            trans_date: jv.trans_date || new Date().toISOString(),
            source_transaction_type: jv.source_transaction_type || 'JV',
            source_transaction_id: jv.source_transaction_id || null,
            description: jv.description || '',
            status: jv.status || 'DRAFT',
            numbering_format_id: jv.numbering_format_id || null,
            department_id: jv.department_id || null,
            branch_id: jv.branch_id || null,
            documents:
              jv.documents?.map(doc => ({
                id: doc.id,
                cloudinary_public_id: doc.cloudinary_public_id,
                cloudinary_url: doc.cloudinary_url,
                original_filename: doc.original_filename,
                file_type: doc.file_type,
                file_size: doc.file_size,
                file_size_kb: Math.round(doc.file_size / 1024),
                description: doc.description || '',
                sequence: doc.sequence,
                is_image: doc.file_type.startsWith('image/'),
                is_pdf: doc.file_type === 'application/pdf',
              })) || [],
            // Legacy fields for backward compatibility
            code: jv.transaction_number || null,
            ref: jv.description || null,
            post_date: jv.trans_date ? new Date(jv.trans_date) : null,
            notes: jv.description || null,
            amount: parseFloat(jv.total_amount || '0'),
            approval_status: jv.status === 'POSTED',
            post_status: jv.status === 'POSTED',
            accounting_period_id: null,
            numbering_id: jv.numbering_format_id || null,
            details:
              jv.details?.map((d, idx) => ({
                ...journalDetailInitialState,
                sequence: d.sequence || idx + 1,
                account_id: d.account_id || 0,
                debit_amount: d.debit_amount || '0',
                credit_amount: d.credit_amount || '0',
                currency_id: d.currency_id || 50,
                exchange_rate: d.exchange_rate || '1',
                prime_amount: d.prime_amount || '0',
                base_amount: d.base_amount || '0',
                subsidiary_type: d.subsidiary_type || null,
                subsidiary_id: d.subsidiary_id || null,
                memo: d.memo || null,
                // Legacy fields
                coa_id: d.account_id || 0,
                debit: parseFloat(d.debit_amount || '0'),
                credit: parseFloat(d.credit_amount || '0'),
                debit_curr: parseFloat(d.debit_amount || '0'),
                credit_curr: parseFloat(d.credit_amount || '0'),
                rate: parseFloat(d.exchange_rate || '1'),
                description: d.memo || null,
              })) || [],
            work_centre_id: null,
            transaction_type_id: null,
            journal_source_id: null,
            is_auto_number: false,
            attachments: [],
          };
        });
        setRows(initialRows);
      } else {
        // Create mode: Check session first
        if (sessionRows && sessionRows.length > 0) {
          const hydratedRows = sessionRows.map(row => ({
            ...row,
            post_date: row.post_date ? new Date(row.post_date) : null,
          }));
          setRows(hydratedRows);
        } else {
          setRows([
            {
              _id: crypto.randomUUID(),
              ...journalInitialState,
              post_date: new Date(),
              is_auto_number: true,
              details: [
                { ...journalDetailInitialState, sequence: 1 },
                { ...journalDetailInitialState, sequence: 2 },
              ],
            },
          ]);
        }
      }
      setIsInitialized(true);
    } else {
      setIsInitialized(false);
      setRows([]);
    }
  }, [open, mode, selectedItems, sessionRows, isInitialized]);

  // --------------------------------------------------------------------------
  // SESSION STORAGE AUTO-SAVE
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (rows.length > 0 && open) {
      // Auto-save in both create and update modes
      saveRowsToSession(rows);
    }
  }, [rows, open, saveRowsToSession]);

  // Row Handlers
  const handleUpdateRow = useCallback(
    (id: string, newData: Partial<ExtendedJournalProperty>) => {
      setRows(prev =>
        prev.map(row =>
          row._id === id ? { ...row, ...newData, _id: id, id: row.id } : row,
        ),
      );
    },
    [],
  );

  const handleAddRow = useCallback(() => {
    setRows(prev => [
      ...prev,
      {
        _id: crypto.randomUUID(),
        ...journalInitialState,
        post_date: new Date(),
        is_auto_number: true,
        details: [
          { ...journalDetailInitialState, sequence: 1 },
          { ...journalDetailInitialState, sequence: 2 },
        ],
        attachmentFiles: [], // New files to upload
      },
    ]);
  }, []);

  const handleRemoveRow = useCallback((index: number) => {
    setRows(prev => {
      if (prev.length <= 1) {
        toast.error('Minimum one row required');
        return prev;
      }
      return prev.filter((_, i) => i !== index);
    });
  }, []);

  // --------------------------------------------------------------------------
  // VALIDATION
  // --------------------------------------------------------------------------
  const validateAllRows = useCallback(() => {
    const allRowErrors: Array<{ rowIndex: number; errors: string[] }> = [];

    rows.forEach((row, index) => {
      const validationErrors = validateJournalForm(row);
      if (validationErrors.length > 0) {
        allRowErrors.push({
          rowIndex: index + 1,
          errors: validationErrors.map(e => e.message),
        });
      }
    });

    if (allRowErrors.length > 0) {
      const firstError = allRowErrors[0];
      toast.error(`Row ${firstError.rowIndex}: ${firstError.errors[0]}`);
      return false;
    }

    return true;
  }, [rows]);

  // --------------------------------------------------------------------------
  // API PAYLOAD TRANSFORMATION
  // --------------------------------------------------------------------------
  const transformRowToApiPayload = useCallback(
    (
      row: ExtendedJournalProperty,
    ): CreateGLJournalVoucherRequest | UpdateGLJournalVoucherRequest => {
      return {
        transaction_number: row.is_auto_number
          ? undefined
          : row.code || row.transaction_number || undefined,
        trans_date:
          row.post_date?.toISOString() ||
          row.trans_date ||
          new Date().toISOString(),
        source_transaction_type: row.source_transaction_type || 'JV',
        source_transaction_id: row.source_transaction_id,
        description: row.notes || row.description || undefined,
        status: row.status,
        numbering_format_id: row.numbering_id || row.numbering_format_id,
        department_id: row.department_id,
        branch_id: row.branch_id,
        details: row.details.map((detail, idx) => {
          const debStr = parseFloat(detail.debit_amount || '0');
          const debNum =
            typeof detail.debit === 'number'
              ? detail.debit
              : parseFloat((detail.debit as string) || '0') || 0;
          const debFinal = Math.max(debStr, debNum);

          const credStr = parseFloat(detail.credit_amount || '0');
          const credNum =
            typeof detail.credit === 'number'
              ? detail.credit
              : parseFloat((detail.credit as string) || '0') || 0;
          const credFinal = Math.max(credStr, credNum);

          return {
            sequence: detail.sequence || idx + 1,
            account_id: detail.account_id || detail.coa_id || 0,
            debit_amount: debFinal.toString(),
            credit_amount: credFinal.toString(),
            currency_id: detail.currency_id || 50,
            exchange_rate:
              detail.exchange_rate || detail.rate?.toString() || '1',
            prime_amount: detail.prime_amount || '0',
            base_amount: detail.base_amount || '0',
            subsidiary_type: detail.subsidiary_type,
            subsidiary_id: detail.subsidiary_id,
            memo: detail.memo || detail.description || undefined,
          };
        }),
        documents: row.documents?.map((doc, idx) => ({
          cloudinary_public_id: doc.cloudinary_public_id,
          cloudinary_url: doc.cloudinary_url,
          original_filename: doc.original_filename,
          file_type: doc.file_type,
          file_size: doc.file_size,
          description: doc.description || '',
          sequence: doc.sequence || idx + 1,
        })),
      };
    },
    [],
  );

  // --------------------------------------------------------------------------
  // SUBMIT HANDLER
  // --------------------------------------------------------------------------
  const handleSubmit = async () => {
    if (!validateAllRows()) return;

    try {
      if (mode === 'create') {
        // Transform all rows to API payloads
        const payloads = rows.map(
          row => transformRowToApiPayload(row) as CreateGLJournalVoucherRequest,
        );

        // Batch create
        for (const payload of payloads) {
          await createJournal(payload);
        }

        toast.success(t('journals_created_successfully'));
        clearSession();
        onSuccess?.();
        onOpenChange(false);
      } else {
        // Update mode - transform and update each row
        for (const row of rows) {
          if (row.id) {
            const payload = transformRowToApiPayload(
              row,
            ) as UpdateGLJournalVoucherRequest;
            await updateJournal({ id: row.id, data: payload });
          }
        }

        toast.success(t('journals_updated_successfully'));
        clearSession();
        onSuccess?.();
        onOpenChange(false);
      }
    } catch {
      toast.error(t('failed_to_save_journals'));
    }
  };

  // Grand Totals
  const grandTotal = useMemo(() => {
    return rows.reduce(
      (acc, row) => {
        const rowDebit = row.details.reduce(
          (sum, d) => sum + Number(d.debit || 0),
          0,
        );
        const rowCredit = row.details.reduce(
          (sum, d) => sum + Number(d.credit || 0),
          0,
        );
        return {
          debit: acc.debit + rowDebit,
          credit: acc.credit + rowCredit,
        };
      },
      { debit: 0, credit: 0 },
    );
  }, [rows]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-6xl max-h-[90vh] overflow-hidden flex flex-col p-6'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30'>
              <BookOpen className='h-5 w-5 text-orange-600 dark:text-orange-400' />
            </div>
            <div>
              <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
                {mode === 'create'
                  ? t('bulk_create_journals')
                  : t('bulk_update_journals')}
              </DialogTitle>
              <DialogDescription className='mt-1'>
                {mode === 'create'
                  ? t('bulk_create_journal_desc')
                  : t('bulk_update_journal_desc')}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className='flex-1 overflow-y-auto px-1 mt-4 space-y-4'>
          {/* Summary Stats */}
          <div className='grid grid-cols-1 sm:grid-cols-2 gap-4'>
            <div className='rounded-lg border-2 border-blue-100 bg-blue-50 p-4 dark:border-blue-900/20 dark:bg-blue-900/10'>
              <p className='text-sm text-blue-600 dark:text-blue-400 font-semibold mb-1'>
                {t('total_debit_all')}
              </p>
              <p className='text-lg font-mono font-bold text-blue-700 dark:text-blue-300'>
                {formatNumberDisplay(grandTotal.debit)}
              </p>
            </div>
            <div className='rounded-lg border-2 border-green-100 bg-green-50 p-4 dark:border-green-900/20 dark:bg-green-900/10'>
              <p className='text-sm text-green-600 dark:text-green-400 font-semibold mb-1'>
                {t('total_credit_all')}
              </p>
              <p className='text-lg font-mono font-bold text-green-700 dark:text-green-300'>
                {formatNumberDisplay(grandTotal.credit)}
              </p>
            </div>
          </div>

          {/* Rows */}
          <div className='space-y-6'>
            {rows.map((row, index) => (
              <JournalFormSection
                key={row._id}
                data={row}
                onChange={newData => handleUpdateRow(row._id, newData)}
                index={index}
                onRemove={handleRemoveRow}
                isBulk={true}
                canRemove={rows.length > 1}
                isEditMode={mode === 'update'}
                onDocumentsChange={documents => {
                  handleUpdateRow(row._id, { documents });
                }}
                onUploadDocument={async file => {
                  const result = await uploadDocument({
                    file,
                    folder: 'erp/general_ledger/journal',
                  });
                  return {
                    cloudinary_public_id: result.public_id,
                    cloudinary_url: result.secure_url,
                    original_filename: file.name,
                    file_type: file.type,
                    file_size: file.size,
                    description: '',
                    sequence: (row.documents?.length || 0) + 1,
                  };
                }}
              />
            ))}
          </div>

          {/* Add Row Button */}
          {mode === 'create' && (
            <Button
              type='button'
              onClick={handleAddRow}
              disabled={isPending}
              className='w-full border-2 border-dashed border-stone-300 bg-stone-50 py-8 text-stone-600 hover:bg-stone-100 hover:border-stone-400 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400 dark:hover:bg-stone-800'
            >
              <Plus className='mr-2 h-5 w-5' />
              <span className='font-bold'>
                {t('add_another_journal_entry')}
              </span>
            </Button>
          )}
        </div>

        <DialogFooter className='pt-4 border-t border-stone-200 dark:border-stone-800 gap-3'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className='h-11 border-2 px-6 font-semibold'
          >
            {t('cancel')}
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={isPending}
            className='h-11 bg-orange-600 px-6 font-semibold shadow-md hover:bg-orange-700 hover:shadow-lg'
          >
            {isPending
              ? t('saving')
              : mode === 'create'
                ? t('create_all_journals', { count: rows.length })
                : t('update_all_journals', { count: rows.length })}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
