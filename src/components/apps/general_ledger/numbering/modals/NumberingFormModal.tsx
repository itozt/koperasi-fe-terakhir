'use client';

import {
  ArrowDown,
  ArrowUp,
  Eye,
  FileText,
  Loader2,
  Plus,
  Trash2,
} from 'lucide-react';
import React, { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { generateNumberingPreview } from '@/lib/utils/numbering';
import { useCreateTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering';
import type {
  AutoNumberType,
  ComponentType,
  CreateTransactionNumberingRequest,
  TransactionNumbering,
  UpdateTransactionNumberingRequest,
} from '@/hooks/general_ledger/new/transaction_numbering/types';
import { useUpdateTransactionNumbering } from '@/hooks/general_ledger/new/transaction_numbering/useUpdateTransactionNumbering';
import { useDebounce } from '@/hooks/useDebounce';

import { TransactionTypeCombobox } from '@/components/apps/general_ledger/transaction_type/TransactionTypeCombobox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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

// ============================================================================
// CONSTANTS
// ============================================================================

const AUTO_NUMBER_TYPE_LABELS: Record<AutoNumberType, string> = {
  D: 'Reset Setiap Hari',
  M: 'Reset Setiap Bulan',
  Y: 'Reset Setiap Tahun',
  C: 'Tidak Reset (Continuous)',
};

const COMPONENT_TYPE_LABELS: Record<ComponentType, string> = {
  STATIC_TEXT: 'Teks Tetap',
  YEAR: 'Tahun (4 Digit)',
  MONTH: 'Bulan (2 Digit)',
  DAY: 'Tanggal (2 Digit)',
  COUNTER: 'Nomor Urut',
  ROMAN_MONTH: 'Bulan (Romawi)',
};

const COMPONENT_TYPE_PREVIEWS: Record<ComponentType, string> = {
  STATIC_TEXT: 'ABC',
  YEAR: '2026',
  MONTH: '01',
  DAY: '16',
  COUNTER: '00001',
  ROMAN_MONTH: 'I',
};

// ============================================================================
// TYPES
// ============================================================================

interface NumberingFormModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dataToEdit?: TransactionNumbering | null;
  onSuccess?: () => void;
}

interface FormatComponent {
  id: string;
  sequence: number;
  component_type: ComponentType;
  static_value: string;
}

const DEFAULT_FORMAT_COMPONENTS: FormatComponent[] = [
  {
    id: '1',
    sequence: 1,
    component_type: 'STATIC_TEXT',
    static_value: 'INV/',
  },
  {
    id: '2',
    sequence: 2,
    component_type: 'YEAR',
    static_value: '',
  },
  {
    id: '3',
    sequence: 3,
    component_type: 'STATIC_TEXT',
    static_value: '/',
  },
  {
    id: '4',
    sequence: 4,
    component_type: 'MONTH',
    static_value: '',
  },
  {
    id: '5',
    sequence: 5,
    component_type: 'STATIC_TEXT',
    static_value: '/',
  },
  {
    id: '6',
    sequence: 6,
    component_type: 'COUNTER',
    static_value: '',
  },
];

const NumberingFormModal: React.FC<NumberingFormModalProps> = ({
  open,
  onOpenChange,
  dataToEdit,
  onSuccess,
}) => {
  const { t } = useTranslation();

  // Mutations
  const createMutation = useCreateTransactionNumbering();
  const updateMutation = useUpdateTransactionNumbering();

  // Form State
  const [name, setName] = useState('');
  const [transactionType, setTransactionType] = useState<string>('');
  const [autoNumberType, setAutoNumberType] = useState<AutoNumberType>('M');
  const [counterDigit, setCounterDigit] = useState<number>(5);
  const [isSuspended, setIsSuspended] = useState(false);
  const [formatComponents, setFormatComponents] = useState<FormatComponent[]>(
    DEFAULT_FORMAT_COMPONENTS,
  );

  const isPending = createMutation.isPending || updateMutation.isPending;

  // Initial Data
  useEffect(() => {
    if (open) {
      if (dataToEdit) {
        setName(dataToEdit.name);
        setTransactionType(String(dataToEdit.transaction_type_id));
        setAutoNumberType(dataToEdit.auto_number_type);
        setCounterDigit(dataToEdit.counter_digit);
        setIsSuspended(dataToEdit.is_suspended);

        // Map existing components
        if (dataToEdit.details && dataToEdit.details.length > 0) {
          const mappedComponents = dataToEdit.details.map(d => ({
            id: String(d.id),
            sequence: d.sequence,
            component_type: d.component_type,
            static_value: d.static_value || '',
          }));
          setFormatComponents(mappedComponents);
        } else {
          setFormatComponents(DEFAULT_FORMAT_COMPONENTS);
        }
      } else {
        // Reset for create
        setName('');
        setTransactionType('');
        setAutoNumberType('M');
        setCounterDigit(5);
        setIsSuspended(false);
        setFormatComponents(DEFAULT_FORMAT_COMPONENTS);
      }
    }
  }, [open, dataToEdit]);

  // Component Actions
  const addComponent = () => {
    setFormatComponents(prev => [
      ...prev,
      {
        id: crypto.randomUUID(),
        sequence: prev.length + 1,
        component_type: 'STATIC_TEXT',
        static_value: '',
      },
    ]);
  };

  const removeComponent = (id: string) => {
    setFormatComponents(prev => prev.filter(c => c.id !== id));
  };

  const updateComponent = (
    id: string,
    field: keyof FormatComponent,
    value: string | ComponentType,
  ) => {
    setFormatComponents(prev =>
      prev.map(c => (c.id === id ? { ...c, [field]: value } : c)),
    );
  };

  const moveComponent = (index: number, direction: -1 | 1) => {
    const newComponents = [...formatComponents];
    const targetIndex = index + direction;

    if (targetIndex >= 0 && targetIndex < newComponents.length) {
      [newComponents[index], newComponents[targetIndex]] = [
        newComponents[targetIndex],
        newComponents[index],
      ];
      setFormatComponents(newComponents);
    }
  };

  // Debounce the preview calculation to prevent input lag
  const debouncedComponents = useDebounce(formatComponents, 150);
  const debouncedCounterDigit = useDebounce(counterDigit, 150);

  const formatPreview = useMemo(() => {
    return generateNumberingPreview(debouncedComponents, debouncedCounterDigit);
  }, [debouncedComponents, debouncedCounterDigit]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !transactionType || !counterDigit) {
      toast.error(t('fill_all_required_fields'));
      return;
    }

    const details = formatComponents.map((c, idx) => ({
      sequence: idx + 1,
      component_type: c.component_type,
      static_value: c.static_value || null,
    }));

    if (dataToEdit) {
      const payload: UpdateTransactionNumberingRequest = {
        name,
        auto_number_type: autoNumberType,
        counter_digit: counterDigit,
        is_suspended: isSuspended,
        details,
      };

      updateMutation.mutate(
        { id: dataToEdit.id, data: payload },
        {
          onSuccess: () => {
            toast.success(t('numbering_updated_success'));
            onSuccess?.();
            onOpenChange(false);
          },
          onError: () => toast.error(t('numbering_update_failed')),
        },
      );
    } else {
      const payload: CreateTransactionNumberingRequest = {
        name,
        transaction_type_id: transactionType,
        auto_number_type: autoNumberType,
        counter_digit: counterDigit,
        details,
      };

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success(t('numbering_created_success'));
          onSuccess?.();
          onOpenChange(false);
        },
        onError: () => toast.error(t('numbering_create_failed')),
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[600px]'>
        <DialogHeader className='flex-none border-b border-stone-100 px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {dataToEdit ? t('edit_numbering') : t('create_numbering')}
          </DialogTitle>
        </DialogHeader>

        <form
          id='numbering-form'
          onSubmit={handleSubmit}
          className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'
        >
          {/* Basic Info Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center gap-2 border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 text-stone-600 dark:bg-stone-900 dark:text-stone-400'>
                <FileText className='h-4 w-4' />
              </div>
              <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                {t('basic_information')}
              </h3>
            </div>

            <div className='grid gap-5'>
              <div className='space-y-1.5'>
                <Label
                  htmlFor='name'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('numbering_name')} <span className='text-red-500'>*</span>
                </Label>
                <Input
                  id='name'
                  value={name}
                  onChange={e => setName(e.target.value)}
                  placeholder={t('enter_numbering_name')}
                  className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                  required
                />
              </div>

              <div className='space-y-1.5'>
                <Label
                  htmlFor='transaction_type'
                  className='text-xs font-bold uppercase tracking-wider text-stone-500'
                >
                  {t('transaction_type')}{' '}
                  <span className='text-red-500'>*</span>
                </Label>
                <TransactionTypeCombobox
                  value={transactionType}
                  onChange={val => setTransactionType(val || '')}
                  modal
                  disabled={!!dataToEdit} // Locked on edit
                  className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:bg-white hover:border-orange-200 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 justify-between px-3'
                />
              </div>

              <div className='grid grid-cols-2 gap-5'>
                <div className='space-y-1.5'>
                  <Label
                    htmlFor='reset_period'
                    className='text-xs font-bold uppercase tracking-wider text-stone-500'
                  >
                    {t('reset_period')}
                  </Label>
                  <Select
                    value={autoNumberType}
                    onValueChange={val =>
                      setAutoNumberType(val as AutoNumberType)
                    }
                  >
                    <SelectTrigger
                      id='reset_period'
                      className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                    >
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(
                        Object.keys(AUTO_NUMBER_TYPE_LABELS) as AutoNumberType[]
                      ).map(type => (
                        <SelectItem key={type} value={type}>
                          {AUTO_NUMBER_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className='space-y-1.5'>
                  <Label
                    htmlFor='counter_digit'
                    className='text-xs font-bold uppercase tracking-wider text-stone-500'
                  >
                    {t('counter_digit')}
                  </Label>
                  <Input
                    id='counter_digit'
                    type='number'
                    min={1}
                    max={10}
                    value={counterDigit}
                    onChange={e => setCounterDigit(Number(e.target.value))}
                    className='h-11 border-stone-200 bg-white font-mono font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                  />
                </div>
              </div>

              {dataToEdit && (
                <div className='flex items-center space-x-3 rounded-lg border border-stone-100 bg-stone-50/50 p-3 dark:border-stone-800 dark:bg-stone-900/50'>
                  <Checkbox
                    id='suspended'
                    checked={isSuspended}
                    onCheckedChange={checked =>
                      setIsSuspended(checked as boolean)
                    }
                    className='data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600'
                  />
                  <label
                    htmlFor='suspended'
                    className='text-sm font-bold leading-none text-stone-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 dark:text-stone-300 !mb-0 cursor-pointer'
                  >
                    {t('suspend_numbering')}
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Format Builder Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex flex-col gap-1'>
                <Label className='text-sm font-bold text-stone-900 dark:text-stone-100 !mb-0'>
                  {t('format_components')}
                </Label>
                <p className='text-[10px] text-stone-400 uppercase tracking-tighter !mb-0'>
                  {t('configure_format_components')}
                </p>
              </div>
              <Button
                type='button'
                variant='outline'
                size='sm'
                onClick={addComponent}
                className='h-8 border-dashed border-orange-400 font-bold text-orange-600 hover:border-orange-500 hover:bg-orange-50 dark:border-orange-600 dark:text-orange-400 dark:hover:bg-orange-900/20'
              >
                <Plus className='mr-1.5 h-3.5 w-3.5' />
                {t('add_component')}
              </Button>
            </div>

            <div className='flex flex-col gap-3'>
              {formatComponents.map((comp, idx) => (
                <div
                  key={comp.id}
                  className='flex items-center gap-2 rounded-lg border border-stone-100 bg-stone-50/50 p-2 transition-all hover:border-orange-100 hover:bg-white dark:border-stone-800 dark:bg-stone-900/50 dark:hover:bg-stone-900'
                >
                  <div className='flex flex-col items-center gap-1'>
                    <div className='flex h-6 w-6 items-center justify-center rounded-full bg-stone-100 text-[10px] font-bold text-stone-500 dark:bg-stone-800 dark:text-stone-400'>
                      {idx + 1}
                    </div>
                    <div className='flex flex-col'>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='h-4 w-4 rounded-none hover:bg-transparent dark:hover:bg-transparent'
                        disabled={idx === 0}
                        onClick={() => moveComponent(idx, -1)}
                      >
                        <ArrowUp className='h-3 w-3' />
                      </Button>
                      <Button
                        type='button'
                        variant='ghost'
                        size='icon'
                        className='h-4 w-4 rounded-none hover:bg-transparent dark:hover:bg-transparent'
                        disabled={idx === formatComponents.length - 1}
                        onClick={() => moveComponent(idx, 1)}
                      >
                        <ArrowDown className='h-3 w-3' />
                      </Button>
                    </div>
                  </div>

                  <Select
                    value={comp.component_type}
                    onValueChange={val =>
                      updateComponent(
                        comp.id,
                        'component_type',
                        val as ComponentType,
                      )
                    }
                  >
                    <SelectTrigger className='h-9 w-[160px] border-stone-200 bg-white text-xs font-bold text-stone-900 shadow-none focus:ring-orange-500 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {(
                        Object.keys(COMPONENT_TYPE_LABELS) as ComponentType[]
                      ).map(type => (
                        <SelectItem
                          key={type}
                          value={type}
                          className='text-xs font-bold'
                        >
                          {COMPONENT_TYPE_LABELS[type]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  {comp.component_type === 'STATIC_TEXT' ? (
                    <Input
                      value={comp.static_value}
                      onChange={e =>
                        updateComponent(comp.id, 'static_value', e.target.value)
                      }
                      placeholder='Text...'
                      className='h-9 flex-1 border-stone-200 bg-white font-mono text-xs font-bold text-stone-900 shadow-none placeholder:font-normal placeholder:text-stone-400 focus-visible:ring-orange-500 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                    />
                  ) : (
                    <div className='flex h-9 flex-1 items-center rounded-md border border-stone-200 bg-stone-100 px-3 font-mono text-xs font-bold text-stone-600 dark:border-stone-800 dark:bg-stone-800 dark:text-stone-400'>
                      {COMPONENT_TYPE_PREVIEWS[comp.component_type]}
                    </div>
                  )}

                  <Button
                    type='button'
                    variant='ghost'
                    size='icon'
                    className='h-8 w-8 text-stone-300 transition-colors hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-900/20'
                    onClick={() => removeComponent(comp.id)}
                    disabled={formatComponents.length <= 1}
                  >
                    <Trash2 className='h-4 w-4' />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Live Preview Section */}
          <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
            <div className='flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800'>
              <div className='flex items-center gap-2'>
                <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'>
                  <Eye className='h-4 w-4' />
                </div>
                <div className='flex flex-col gap-0.5'>
                  <Label className='text-sm font-bold text-stone-900 dark:text-stone-100 !mb-0'>
                    {t('preview')}
                  </Label>
                  <p className='text-[10px] font-medium text-stone-400 uppercase tracking-wider !mb-0'>
                    Live Generated Result
                  </p>
                </div>
              </div>
              <Badge
                variant='outline'
                className='border-orange-200 bg-orange-50 text-[10px] font-mono font-bold text-orange-600 dark:border-orange-900/50 dark:bg-orange-900/20 dark:text-orange-400'
              >
                LIVE
              </Badge>
            </div>

            <div className='flex items-center justify-center rounded-lg border border-dashed border-stone-200 bg-stone-50/50 py-8 dark:border-stone-800 dark:bg-stone-900/50'>
              <p className='font-mono text-3xl font-bold tracking-widest text-stone-700 dark:text-stone-300'>
                {formatPreview}
              </p>
            </div>

            <div className='flex justify-center'>
              <p className='text-[10px] font-medium text-stone-400'>
                Based on:{' '}
                <span className='text-stone-500 font-bold dark:text-stone-400'>
                  {transactionType ? 'Selected Type' : '...'}
                </span>{' '}
                •{' '}
                <span className='text-stone-500 font-bold dark:text-stone-400'>
                  {new Date().toLocaleDateString()}
                </span>
              </p>
            </div>
          </div>
        </form>

        <DialogFooter className='flex-none border-t border-stone-100 bg-white px-6 py-4 dark:border-stone-800 dark:bg-stone-950 sm:justify-end gap-3'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className='h-11 min-w-[100px] font-bold shadow-none'
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form='numbering-form'
            disabled={isPending}
            className='h-11 min-w-[140px] bg-orange-600 font-bold shadow-md  hover:bg-orange-700 dark:bg-orange-700'
          >
            {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            {dataToEdit ? t('update') : t('create')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default NumberingFormModal;
