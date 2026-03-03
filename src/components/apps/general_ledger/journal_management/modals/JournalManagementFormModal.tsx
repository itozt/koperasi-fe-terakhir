'use client';

import { BookOpen } from 'lucide-react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useUploadDocument } from '@/hooks/general_ledger/new/cloudinary/useUploadDocument';
import {
  CreateGLJournalVoucherRequest,
  type GLJournalVoucher,
  UpdateGLJournalVoucherRequest,
  useCreateJournalVoucher,
  useGetJournalVoucherById,
  useUpdateJournalVoucher,
} from '@/hooks/general_ledger/new/journal';
import { useSessionStorage } from '@/hooks/useSessionStorage';

import { JournalFormSection } from '@/components/apps/general_ledger/journal_management/modals/JournalFormSection';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import {
  journalInitialState,
  type JournalProperty,
} from '@/helpers/utils/general_ledger/journal';
import { validateJournalForm } from '@/helpers/utils/general_ledger/journal-validation';
import { journalDetailInitialState } from '@/helpers/utils/general_ledger/journalDetail';

// ============================================================================
// TYPES
// ============================================================================

interface JournalFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: GLJournalVoucher | null;
  onSuccess?: () => void; // ← Add callback for auto-refetch
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const JournalFormModal: React.FC<JournalFormModalProps> = ({
  open,
  onOpenChange,
  dataToEdit,
  onSuccess, // ← Destructure callback
}) => {
  const { t } = useTranslation();

  // --------------------------------------------------------------------------
  // SESSION STORAGE
  // --------------------------------------------------------------------------
  const sessionKey = useMemo(
    () => `journal-form-${dataToEdit?.id || 'new'}`,
    [dataToEdit?.id],
  );

  const [sessionData, saveToSession, clearSession] =
    useSessionStorage<JournalProperty>(sessionKey, journalInitialState);

  // --------------------------------------------------------------------------
  // FORM STATE
  // --------------------------------------------------------------------------
  const [formData, setFormData] =
    useState<JournalProperty>(journalInitialState);
  const [isInitialized, setIsInitialized] = useState(false);

  // --------------------------------------------------------------------------
  // API HOOKS
  // --------------------------------------------------------------------------
  const { mutate: createJournal, isPending: isCreating } =
    useCreateJournalVoucher();
  const { mutate: updateJournal, isPending: isUpdating } =
    useUpdateJournalVoucher();

  const isPending = isCreating || isUpdating;

  // Document upload hook
  const { mutateAsync: uploadDocument } = useUploadDocument();

  // Fetch full details if editing
  const { data: fullJournalData } = useGetJournalVoucherById(
    dataToEdit?.id || 0,
    {
      enabled: !!dataToEdit?.id && open,
    },
  );

  // --------------------------------------------------------------------------
  // INITIALIZATION - Only runs once when modal opens
  // --------------------------------------------------------------------------
  useEffect(() => {
    if (open && !isInitialized) {
      if (dataToEdit) {
        const sourceData = fullJournalData || dataToEdit;

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const editData = sourceData as any;
        setFormData({
          // New API fields
          transaction_number: dataToEdit.transaction_number || '',
          trans_date: dataToEdit.trans_date || new Date().toISOString(),
          source_transaction_type: dataToEdit.source_transaction_type || 'JV',
          source_transaction_id: dataToEdit.source_transaction_id || null,
          description: dataToEdit.description || '',
          status: dataToEdit.status || 'DRAFT',
          numbering_format_id: dataToEdit.numbering_format_id || null,
          department_id: dataToEdit.department_id || null,
          branch_id: dataToEdit.branch_id || null,
          documents:
            dataToEdit.documents?.map(doc => ({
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
          // Legacy fields
          code: dataToEdit.transaction_number,
          transaction_type_id: editData.transaction_type_id,
          post_date: new Date(dataToEdit.trans_date),
          notes: dataToEdit.description || '',
          ref: editData.ref || '',
          amount: Number(dataToEdit.total_amount),
          approval_status: false,
          post_status: dataToEdit.status === 'POSTED',
          accounting_period_id: null,
          numbering_id: dataToEdit.numbering_format_id || null,
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          details: dataToEdit.details.map((d: any, idx: number) => ({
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
            coa_id: d.account_id,
            debit: parseFloat(d.debit_amount || '0'),
            credit: parseFloat(d.credit_amount || '0'),
            debit_curr: parseFloat(d.debit_amount || '0'),
            credit_curr: parseFloat(d.credit_amount || '0'),
            description: d.memo || '',
            rate: parseFloat(d.exchange_rate || '1'),
          })),
          work_centre_id: null,
          journal_source_id: null,
          is_auto_number: dataToEdit.transaction_number === 'AUTO',
          attachments: [],
        });
      } else {
        // Create mode: Check session first, then initialize with defaults
        if (sessionData && Object.keys(sessionData).length > 0) {
          setFormData({
            ...sessionData,
            post_date: sessionData.post_date
              ? new Date(sessionData.post_date)
              : null,
          });
        } else {
          setFormData({
            ...journalInitialState,
            post_date: new Date(), // Today's date
            is_auto_number: true, // Auto number ON by default
            details: [
              { ...journalDetailInitialState, sequence: 1 },
              { ...journalDetailInitialState, sequence: 2 },
            ],
            attachments: [],
          });
        }
      }
      setIsInitialized(true);
    }

    // Reset initialization flag when modal closes
    if (!open && isInitialized) {
      setIsInitialized(false);
    }
  }, [open, dataToEdit, fullJournalData, sessionData, isInitialized]);

  // --------------------------------------------------------------------------
  // SESSION STORAGE AUTO-SAVE
  // --------------------------------------------------------------------------
  useEffect(() => {
    // Only auto-save after initialization and in create mode
    if (isInitialized && formData && open && !dataToEdit) {
      saveToSession(formData);
    }
  }, [formData, open, dataToEdit, saveToSession, isInitialized]);

  // --------------------------------------------------------------------------
  // API PAYLOAD TRANSFORMATION
  // --------------------------------------------------------------------------
  const transformToApiPayload = useCallback(
    (
      data: JournalProperty,
    ): CreateGLJournalVoucherRequest | UpdateGLJournalVoucherRequest => {
      return {
        transaction_number: data.is_auto_number
          ? undefined
          : data.code || data.transaction_number || undefined,
        trans_date:
          data.post_date?.toISOString() ||
          data.trans_date ||
          new Date().toISOString(),
        source_transaction_type: data.source_transaction_type || 'JV',
        source_transaction_id: data.source_transaction_id,
        description: data.notes || data.description || undefined,
        status: data.status,
        numbering_format_id: data.numbering_id || data.numbering_format_id,
        department_id: data.department_id,
        branch_id: data.branch_id,
        details: data.details.map((detail, idx) => {
          const debFinal =
            parseFloat(detail.debit_amount || '0') || detail.debit || 0;
          const credFinal =
            parseFloat(detail.credit_amount || '0') || detail.credit || 0;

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
        documents: data.documents?.map((doc, idx) => ({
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
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate using utility
    const validationErrors = validateJournalForm(formData);
    if (validationErrors.length > 0) {
      toast.error(validationErrors[0].message);
      return;
    }

    // Transform to API payload
    const payload = transformToApiPayload(formData);

    if (dataToEdit) {
      // Update mode
      updateJournal(
        {
          id: dataToEdit.id,
          data: payload as UpdateGLJournalVoucherRequest,
        },
        {
          onSuccess: () => {
            toast.success(t('journal_updated_successfully'));
            clearSession();
            onSuccess?.();
            onOpenChange(false);
          },
          onError: () => {
            toast.error(t('failed_to_update_journal'));
          },
        },
      );
    } else {
      // Create mode
      createJournal(payload as CreateGLJournalVoucherRequest, {
        onSuccess: () => {
          toast.success(t('journal_created_successfully'));
          clearSession();
          onSuccess?.();
          onOpenChange(false);
        },
        onError: () => {
          toast.error(t('failed_to_create_journal'));
        },
      });
    }
  };

  // Calculate balance for button state
  const totalDebit = formData.details.reduce(
    (sum, line) => sum + Number(line.debit || 0),
    0,
  );
  const totalCredit = formData.details.reduce(
    (sum, line) => sum + Number(line.credit || 0),
    0,
  );
  const isBalanced = Math.abs(totalDebit - totalCredit) <= 0.01;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='max-w-4xl max-h-[90vh] overflow-hidden flex flex-col p-6'>
        <DialogHeader>
          <div className='flex items-center gap-3'>
            <div className='flex h-10 w-10 items-center justify-center rounded-lg bg-orange-100 dark:bg-orange-900/30'>
              <BookOpen className='h-5 w-5 text-orange-600 dark:text-orange-400' />
            </div>
            <DialogTitle className='text-2xl font-bold text-gray-900 dark:text-gray-50'>
              {dataToEdit ? t('edit_journal') : t('create_journal')}
            </DialogTitle>
          </div>
        </DialogHeader>

        <form
          id='journal-form'
          onSubmit={handleSubmit}
          className='flex-1 overflow-y-auto space-y-6 px-1 mt-4'
        >
          <JournalFormSection
            data={formData}
            onChange={setFormData}
            isEditMode={!!dataToEdit}
            onDocumentsChange={documents => {
              setFormData(prev => ({ ...prev, documents }));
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
                sequence: (formData.documents?.length || 0) + 1,
              };
            }}
          />
        </form>

        <DialogFooter>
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
            type='submit'
            form='journal-form'
            className='h-11 bg-orange-600 px-6 font-semibold shadow-md hover:bg-orange-700 hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed'
            disabled={isPending || !isBalanced}
            title={!isBalanced ? t('journal_must_be_balanced_to_save') : ''}
          >
            {isPending ? t('saving') : dataToEdit ? t('update') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default JournalFormModal;
