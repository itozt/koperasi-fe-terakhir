'use client';

import { Loader2 } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { useRunPeriodicDepreciation } from '@/hooks/fixed_asset/asset_depreciation/useRunPeriodicDepreciation';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// ============================================================================
// TYPES
// ============================================================================

interface RunDepreciationModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const RunDepreciationModal: React.FC<RunDepreciationModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const [showConfirm, setShowConfirm] = useState(false);
  const [isPending, setIsPending] = useState(false);

  const { mutate: runDepreciation } = useRunPeriodicDepreciation();

  const handleConfirmRun = useCallback(() => {
    setIsPending(true);

    runDepreciation(undefined, {
      onSuccess: () => {
        toast.success(t('asset_depreciation_run_success'));
        setIsPending(false);
        setShowConfirm(false);
        onOpenChange(false);
        onSuccess?.();
      },
      onError: (error: Error) => {
        const errorMessage =
          (error as { response?: { data?: { message?: string } } })?.response
            ?.data?.message || t('asset_depreciation_run_failed');
        toast.error(errorMessage);
        setIsPending(false);
        setShowConfirm(false);
      },
    });
  }, [runDepreciation, onOpenChange, onSuccess, t]);

  return (
    <>
      {/* Information Dialog */}
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className='max-w-md'>
          <DialogHeader>
            <DialogTitle className='text-stone-900 dark:text-orange-400'>
              {t('run_periodic_depreciation')}
            </DialogTitle>
            <DialogDescription>
              {t('asset_depreciation_run_description')}
            </DialogDescription>
          </DialogHeader>

          <div className='my-4 rounded border border-blue-200 bg-blue-50 p-4 dark:border-blue-800 dark:bg-blue-900/20'>
            <p className='text-sm text-blue-800 dark:text-blue-300'>
              {t('asset_depreciation_process_info')}
            </p>
          </div>

          <DialogFooter>
            <Button
              variant='outline'
              onClick={() => onOpenChange(false)}
              disabled={isPending}
              className='text-stone-700 dark:text-stone-300'
            >
              {t('common.cancel')}
            </Button>
            <Button
              onClick={() => setShowConfirm(true)}
              disabled={isPending}
              className='kop-btn kop-btn-primary'
            >
              {isPending ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  {t('processing')}
                </>
              ) : (
                t('run_now')
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Confirmation Dialog */}
      <AlertDialog open={showConfirm} onOpenChange={setShowConfirm}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('asset_depreciation_confirm_title')}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('asset_depreciation_confirm_desc')}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isPending}>
              {t('common.cancel')}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmRun}
              disabled={isPending}
              className='kop-btn kop-btn-primary'
            >
              {isPending ? (
                <>
                  <Loader2 className='mr-2 h-4 w-4 animate-spin' />
                  {t('processing')}
                </>
              ) : (
                t('confirm')
              )}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default RunDepreciationModal;
