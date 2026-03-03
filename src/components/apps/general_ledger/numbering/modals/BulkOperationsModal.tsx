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
import React, { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'sonner';

import { generateNumberingPreview } from '@/lib/utils/numbering';
import type {
  AutoNumberType,
  ComponentType,
  CreateTransactionNumberingRequest,
  TransactionNumbering,
  UpdateTransactionNumberingRequest,
} from '@/hooks/general_ledger/new/transaction_numbering/types';
import { useBulkCreateTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkCreateTransactionNumberings';
import { useBulkUpdateTransactionNumberings } from '@/hooks/general_ledger/new/transaction_numbering/useBulkUpdateTransactionNumberings';
import { useDebounce } from '@/hooks/useDebounce';

import { TransactionTypeCombobox } from '@/components/apps/general_ledger/transaction_type/TransactionTypeCombobox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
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

interface BulkOperationsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: 'create' | 'update';
  selectedItems: TransactionNumbering[];
  onSuccess?: () => void;
}

interface FormatComponent {
  id: string;
  sequence: number;
  component_type: ComponentType;
  static_value: string;
}

interface FormRow {
  tempId: number;
  id?: number; // Real ID for update mode
  name: string;
  transaction_type: string;
  auto_number_type: AutoNumberType;
  counter_digit: number;
  is_suspended: boolean;
  format_components: FormatComponent[];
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

const BulkOperationsModal: React.FC<BulkOperationsModalProps> = ({
  open,
  onOpenChange,
  mode,
  selectedItems,
  onSuccess,
}) => {
  const { t } = useTranslation();

  // Mutations
  const createMutation = useBulkCreateTransactionNumberings();
  const updateMutation = useBulkUpdateTransactionNumberings();

  // Form State
  const [rows, setRows] = useState<FormRow[]>([]);
  const isPending = createMutation.isPending || updateMutation.isPending;

  // Initialize rows based on mode
  useEffect(() => {
    if (open) {
      if (mode === 'update') {
        const mappedRows = selectedItems.map(item => ({
          tempId: Math.random(), // Unique key
          id: item.id,
          name: item.name,
          transaction_type: item.transaction_type_id,
          auto_number_type: item.auto_number_type,
          counter_digit: item.counter_digit,
          is_suspended: item.is_suspended,
          format_components: (item.details?.map((d, idx) => ({
            id: String(d.id || Math.random()),
            sequence: d.sequence || idx + 1,
            component_type: d.component_type,
            static_value: d.static_value || '',
          })) as FormatComponent[]) || [...DEFAULT_FORMAT_COMPONENTS],
        }));
        setRows(mappedRows);
      } else {
        // Create mode - start with 1 empty row
        setRows([
          {
            tempId: Math.random(),
            name: '',
            transaction_type: '',
            auto_number_type: 'M',
            counter_digit: 5,
            is_suspended: false,
            format_components: [...DEFAULT_FORMAT_COMPONENTS],
          },
        ]);
      }
    } else {
      setRows([]);
    }
  }, [open, mode, selectedItems]);

  const addRow = useCallback(() => {
    setRows(prev => [
      ...prev,
      {
        tempId: Math.random(),
        name: '',
        transaction_type: '',
        auto_number_type: 'M',
        counter_digit: 5,
        is_suspended: false,
        format_components: [...DEFAULT_FORMAT_COMPONENTS],
      },
    ]);
  }, []);

  const removeRow = useCallback((tempId: number) => {
    setRows(prev => prev.filter(row => row.tempId !== tempId));
  }, []);

  const updateRow = useCallback(
    <K extends keyof FormRow>(tempId: number, field: K, value: FormRow[K]) => {
      setRows(prev =>
        prev.map(row =>
          row.tempId === tempId ? { ...row, [field]: value } : row,
        ),
      );
    },
    [],
  );

  // Component Management within a Row
  const handleComponentChange = useCallback(
    (
      rowId: number,
      compId: string,
      field: keyof FormatComponent,
      value: string | ComponentType,
    ) => {
      setRows(prev =>
        prev.map(row => {
          if (row.tempId !== rowId) return row;
          return {
            ...row,
            format_components: row.format_components.map(comp =>
              comp.id === compId ? { ...comp, [field]: value } : comp,
            ),
          };
        }),
      );
    },
    [],
  );

  const handleAddComponent = useCallback((rowId: number) => {
    setRows(prev =>
      prev.map(row => {
        if (row.tempId !== rowId) return row;
        const newComp: FormatComponent = {
          id: crypto.randomUUID(),
          sequence: row.format_components.length + 1,
          component_type: 'STATIC_TEXT',
          static_value: '',
        };
        return {
          ...row,
          format_components: [...row.format_components, newComp],
        };
      }),
    );
  }, []);

  const handleRemoveComponent = useCallback((rowId: number, compId: string) => {
    setRows(prev =>
      prev.map(row => {
        if (row.tempId !== rowId) return row;
        return {
          ...row,
          format_components: row.format_components.filter(c => c.id !== compId),
        };
      }),
    );
  }, []);

  const handleMoveComponent = useCallback(
    (rowId: number, compId: string, direction: 'up' | 'down') => {
      setRows(prev =>
        prev.map(row => {
          if (row.tempId !== rowId) return row;
          const index = row.format_components.findIndex(c => c.id === compId);
          if (index === -1) return row;

          const newComponents = [...row.format_components];
          const swapIndex = direction === 'up' ? index - 1 : index + 1;

          if (swapIndex >= 0 && swapIndex < newComponents.length) {
            [newComponents[index], newComponents[swapIndex]] = [
              newComponents[swapIndex],
              newComponents[index],
            ];
            // Update sequences
            newComponents.forEach((c, i) => (c.sequence = i + 1));
          }

          return { ...row, format_components: newComponents };
        }),
      );
    },
    [],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validation
    const invalidRows = rows.filter(
      row => !row.name || !row.transaction_type || !row.counter_digit,
    );
    if (invalidRows.length > 0) {
      toast.error(t('fill_all_required_fields'));
      return;
    }

    if (mode === 'update') {
      const payload = {
        items: rows
          .filter(row => row.id !== undefined)
          .map(row => ({
            id: row.id!,
            data: {
              name: row.name,
              // transaction_type_id: row.transaction_type, // Transaction Type usually cannot be changed easily or depends on logic
              auto_number_type: row.auto_number_type,
              counter_digit: row.counter_digit,
              is_suspended: row.is_suspended,
              details: row.format_components.map(c => ({
                sequence: c.sequence,
                component_type: c.component_type,
                static_value: c.static_value || null,
              })),
            } as UpdateTransactionNumberingRequest,
          })),
      };

      updateMutation.mutate(payload, {
        onSuccess: () => {
          toast.success(t('bulk_update_success'));
          onSuccess?.();
          onOpenChange(false);
        },
        onError: () => {
          toast.error(t('bulk_update_failed'));
        },
      });
    } else {
      const payload = {
        items: rows.map(
          row =>
            ({
              name: row.name,
              transaction_type_id: row.transaction_type,
              auto_number_type: row.auto_number_type,
              counter_digit: row.counter_digit,
              details: row.format_components.map(c => ({
                sequence: c.sequence,
                component_type: c.component_type,
                static_value: c.static_value || null,
              })),
            }) as CreateTransactionNumberingRequest,
        ),
      };

      createMutation.mutate(payload, {
        onSuccess: () => {
          toast.success(t('bulk_create_success'));
          onSuccess?.();
          onOpenChange(false);
        },
        onError: () => {
          toast.error(t('bulk_create_failed'));
        },
      });
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='flex max-h-[90vh] w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-[95vw]'>
        <DialogHeader className='flex-none border-b border-stone-100 px-6 py-4 dark:border-stone-800 dark:bg-stone-950'>
          <DialogTitle className='text-2xl font-bold text-stone-900 dark:text-stone-100'>
            {mode === 'create'
              ? t('bulk_create_numbering')
              : t('bulk_update_numbering')}
          </DialogTitle>
          <DialogDescription className='text-sm text-stone-500 dark:text-stone-400'>
            {mode === 'create'
              ? t('bulk_create_description')
              : t('bulk_update_description')}
          </DialogDescription>
        </DialogHeader>

        <form
          id='bulk-numbering-form'
          onSubmit={handleSubmit}
          className='flex flex-1 flex-col gap-6 overflow-y-auto bg-stone-50/50 p-6 dark:bg-stone-900/10'
        >
          <div className='flex flex-col gap-6'>
            {rows.map((row, index) => (
              <div
                key={row.tempId}
                className='flex flex-col gap-5 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'
              >
                {/* Row Header */}
                <div className='flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800'>
                  <div className='flex items-center gap-2'>
                    <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-900/20 dark:text-orange-400'>
                      <FileText className='h-4 w-4' />
                    </div>
                    <div className='flex flex-col gap-0.5'>
                      <h3 className='font-bold text-stone-900 dark:text-stone-100'>
                        {t('item')} #{index + 1}
                      </h3>
                      <p className='text-[10px] font-medium text-stone-400 uppercase tracking-wider !mb-0'>
                        ID: {row.tempId.toString().slice(-4)}
                      </p>
                    </div>
                  </div>
                  {mode === 'create' && rows.length > 1 && (
                    <Button
                      type='button'
                      variant='ghost'
                      size='icon'
                      className='h-8 w-8 text-stone-400 hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-900/20'
                      onClick={() => removeRow(row.tempId)}
                    >
                      <Trash2 className='h-4 w-4' />
                    </Button>
                  )}
                </div>

                {/* Form Fields */}
                <div className='grid gap-5'>
                  {/* Name */}
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor={`name-${row.tempId}`}
                      className='text-xs font-bold uppercase tracking-wider text-stone-500'
                    >
                      {t('numbering_name')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <Input
                      id={`name-${row.tempId}`}
                      value={row.name}
                      onChange={e =>
                        updateRow(row.tempId, 'name', e.target.value)
                      }
                      placeholder={t('enter_numbering_name')}
                      className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                      required
                    />
                  </div>

                  {/* Transaction Type */}
                  <div className='space-y-1.5'>
                    <Label
                      htmlFor={`transaction-type-${row.tempId}`}
                      className='text-xs font-bold uppercase tracking-wider text-stone-500'
                    >
                      {t('transaction_type')}{' '}
                      <span className='text-red-500'>*</span>
                    </Label>
                    <TransactionTypeCombobox
                      value={row.transaction_type}
                      onChange={val =>
                        updateRow(row.tempId, 'transaction_type', val || '')
                      }
                      modal
                      disabled={mode === 'update'}
                      className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:bg-white hover:border-orange-200 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100 justify-between px-3'
                    />
                  </div>

                  <div className='grid grid-cols-2 gap-5'>
                    {/* Reset Period */}
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor={`reset-period-${row.tempId}`}
                        className='text-xs font-bold uppercase tracking-wider text-stone-500'
                      >
                        {t('reset_period')}
                      </Label>
                      <Select
                        value={row.auto_number_type}
                        onValueChange={val =>
                          updateRow(
                            row.tempId,
                            'auto_number_type',
                            val as AutoNumberType,
                          )
                        }
                      >
                        <SelectTrigger
                          id={`reset-period-${row.tempId}`}
                          className='h-11 border-stone-200 bg-white font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                        >
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(
                            Object.keys(
                              AUTO_NUMBER_TYPE_LABELS,
                            ) as AutoNumberType[]
                          ).map(type => (
                            <SelectItem key={type} value={type}>
                              {AUTO_NUMBER_TYPE_LABELS[type]}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Counter Digit */}
                    <div className='space-y-1.5'>
                      <Label
                        htmlFor={`counter-digit-${row.tempId}`}
                        className='text-xs font-bold uppercase tracking-wider text-stone-500'
                      >
                        {t('counter_digit')}
                      </Label>
                      <Input
                        id={`counter-digit-${row.tempId}`}
                        type='number'
                        min={1}
                        max={10}
                        value={row.counter_digit}
                        onChange={e =>
                          updateRow(
                            row.tempId,
                            'counter_digit',
                            Number(e.target.value),
                          )
                        }
                        className='h-11 border-stone-200 bg-white font-mono font-bold text-stone-900 shadow-sm transition-all hover:border-orange-200 focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-100'
                      />
                    </div>
                  </div>

                  {/* Suspended Checkbox (Update Only) */}
                  {mode === 'update' && (
                    <div className='flex items-center space-x-3 rounded-lg border border-stone-100 bg-stone-50/50 p-3 dark:border-stone-800 dark:bg-stone-900/50'>
                      <Checkbox
                        id={`suspend-${row.tempId}`}
                        checked={row.is_suspended}
                        onCheckedChange={checked =>
                          updateRow(
                            row.tempId,
                            'is_suspended',
                            checked as boolean,
                          )
                        }
                        className='data-[state=checked]:bg-orange-600 data-[state=checked]:border-orange-600'
                      />
                      <label
                        htmlFor={`suspend-${row.tempId}`}
                        className='text-sm font-bold leading-none text-stone-700 peer-disabled:cursor-not-allowed peer-disabled:opacity-70 dark:text-stone-300 !mb-0 cursor-pointer'
                      >
                        {t('suspend_numbering')}
                      </label>
                    </div>
                  )}
                </div>

                {/* Format Builder */}
                <FormatBuilder
                  rowId={row.tempId}
                  components={row.format_components}
                  counterDigit={row.counter_digit}
                  onUpdate={handleComponentChange}
                  onAdd={handleAddComponent}
                  onRemove={handleRemoveComponent}
                  onMoveUp={(rid, cid) => handleMoveComponent(rid, cid, 'up')}
                  onMoveDown={(rid, cid) =>
                    handleMoveComponent(rid, cid, 'down')
                  }
                  t={t}
                />
              </div>
            ))}
          </div>

          {mode === 'create' && (
            <Button
              type='button'
              onClick={addRow}
              variant='outline'
              className='h-11 w-full border-2 border-dashed border-stone-300 font-bold text-stone-600 transition-all hover:border-orange-500 hover:bg-orange-50 hover:text-orange-600 dark:border-stone-700 dark:text-stone-400 dark:hover:border-orange-500 dark:hover:bg-orange-900/20 dark:hover:text-orange-400'
            >
              <Plus className='mr-2 h-4 w-4' />
              {t('add_another_row')}
            </Button>
          )}
        </form>

        <DialogFooter className='flex-none border-t border-stone-100 bg-stone-50 px-6 py-4 dark:border-stone-800 dark:bg-stone-900'>
          <Button
            type='button'
            variant='outline'
            onClick={() => onOpenChange(false)}
            disabled={isPending}
            className='h-11 min-w-[120px] border-stone-300 font-bold text-stone-700 hover:bg-stone-100 dark:border-stone-700 dark:text-stone-300 dark:hover:bg-stone-800'
          >
            {t('cancel')}
          </Button>
          <Button
            type='submit'
            form='bulk-numbering-form'
            disabled={isPending}
            className='h-11 min-w-[140px] bg-orange-600 font-bold text-white shadow-sm hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700'
          >
            {isPending && <Loader2 className='mr-2 h-4 w-4 animate-spin' />}
            {mode === 'create' ? t('create_all') : t('save_changes')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Sub-component for Format Builder to keep main component cleaner
const FormatBuilder: React.FC<{
  rowId: number;
  components: FormatComponent[];
  counterDigit: number;
  onUpdate: (
    rowId: number,
    compId: string,
    field: keyof FormatComponent,
    value: string | ComponentType,
  ) => void;
  onAdd: (rowId: number) => void;
  onRemove: (rowId: number, compId: string) => void;
  onMoveUp: (rowId: number, compId: string) => void;
  onMoveDown: (rowId: number, compId: string) => void;
  t: (key: string) => string;
}> = ({
  rowId,
  components,
  counterDigit,
  onUpdate,
  onAdd,
  onRemove,
  onMoveUp,
  onMoveDown,
  t,
}) => {
  // Debounce the preview calculation to prevent input lag
  const debouncedComponents = useDebounce(components, 150);
  const debouncedCounterDigit = useDebounce(counterDigit, 150);

  const preview = React.useMemo(() => {
    return generateNumberingPreview(debouncedComponents, debouncedCounterDigit);
  }, [debouncedComponents, debouncedCounterDigit]);

  return (
    <div className='flex flex-col gap-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
      {/* Header */}
      <div className='flex items-center justify-between border-b border-stone-100 pb-3 dark:border-stone-800'>
        <div className='flex items-center gap-2'>
          <div className='flex h-8 w-8 items-center justify-center rounded-lg bg-stone-100 dark:bg-stone-800'>
            <FileText className='h-4 w-4 text-stone-600 dark:text-stone-400' />
          </div>
          <div className='flex flex-col gap-0.5'>
            <Label className='text-sm font-bold text-stone-900 dark:text-stone-100 !mb-0'>
              {t('format_components')}
            </Label>
            <p className='text-[10px] font-medium text-stone-400 uppercase tracking-wider !mb-0'>
              {t('configure_format_components')}
            </p>
          </div>
        </div>
        <Button
          type='button'
          size='sm'
          variant='outline'
          onClick={() => onAdd(rowId)}
          className='h-8 border-stone-200 bg-white px-3 text-xs font-bold text-orange-600 shadow-sm hover:border-orange-200 hover:bg-orange-50 hover:text-orange-700 dark:border-stone-700 dark:bg-stone-900 dark:hover:bg-stone-800'
        >
          <Plus className='mr-1.5 h-3.5 w-3.5' />
          {t('add')}
        </Button>
      </div>

      {/* Component List */}
      <div className='flex max-h-[400px] flex-col gap-3 overflow-y-auto pr-1'>
        {components.map((comp, idx) => (
          <div
            key={comp.id}
            className='flex items-center gap-2 rounded-lg border border-stone-100 bg-stone-50/50 p-2.5 shadow-sm transition-all hover:border-orange-200 hover:bg-white dark:border-stone-800 dark:bg-stone-900/50 dark:hover:border-orange-900/50'
          >
            {/* Index & Move Controls */}
            <div className='flex flex-col items-center gap-1'>
              <div className='flex h-5 w-5 items-center justify-center rounded-full bg-white text-[10px] font-bold text-stone-600 shadow-sm dark:bg-stone-800 dark:text-stone-400'>
                {idx + 1}
              </div>
              <div className='flex flex-col gap-0.5'>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='h-4 w-4 rounded-sm p-0 hover:bg-stone-200 disabled:opacity-30 dark:hover:bg-stone-700'
                  disabled={idx === 0}
                  onClick={() => onMoveUp(rowId, comp.id)}
                >
                  <ArrowUp className='h-3 w-3 text-stone-600 dark:text-stone-400' />
                </Button>
                <Button
                  type='button'
                  variant='ghost'
                  size='icon'
                  className='h-4 w-4 rounded-sm p-0 hover:bg-stone-200 disabled:opacity-30 dark:hover:bg-stone-700'
                  disabled={idx === components.length - 1}
                  onClick={() => onMoveDown(rowId, comp.id)}
                >
                  <ArrowDown className='h-3 w-3 text-stone-600 dark:text-stone-400' />
                </Button>
              </div>
            </div>

            {/* Component Type */}
            <Select
              value={comp.component_type}
              onValueChange={val =>
                onUpdate(rowId, comp.id, 'component_type', val as ComponentType)
              }
            >
              <SelectTrigger className='h-9 w-[140px] border-stone-200 bg-white text-xs font-bold text-stone-900 shadow-sm hover:border-orange-200 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {(Object.keys(COMPONENT_TYPE_LABELS) as ComponentType[]).map(
                  type => (
                    <SelectItem key={type} value={type} className='text-xs'>
                      {COMPONENT_TYPE_LABELS[type]}
                    </SelectItem>
                  ),
                )}
              </SelectContent>
            </Select>

            {/* Value / Preview */}
            <div className='flex-1'>
              {comp.component_type === 'STATIC_TEXT' ? (
                <Input
                  value={comp.static_value}
                  onChange={e =>
                    onUpdate(rowId, comp.id, 'static_value', e.target.value)
                  }
                  placeholder='Text...'
                  className='h-9 border-stone-200 bg-white text-xs font-mono font-bold text-stone-900 shadow-sm hover:border-orange-200 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/10 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-100'
                />
              ) : (
                <div className='flex h-9 items-center rounded-md border border-stone-200 bg-white px-3 text-xs font-mono font-medium text-stone-500 shadow-sm dark:border-stone-700 dark:bg-stone-900 dark:text-stone-400'>
                  {COMPONENT_TYPE_PREVIEWS[comp.component_type]}
                </div>
              )}
            </div>

            {/* Delete */}
            <Button
              type='button'
              variant='ghost'
              size='icon'
              className='h-8 w-8 text-stone-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 dark:hover:bg-red-900/20'
              onClick={() => onRemove(rowId, comp.id)}
              disabled={components.length <= 1}
            >
              <Trash2 className='h-4 w-4' />
            </Button>
          </div>
        ))}
      </div>

      {/* Live Preview Card */}
      <div className='mt-2 flex flex-col gap-3 rounded-lg border border-dashed border-stone-200 bg-stone-50/50 p-4 dark:border-stone-700 dark:bg-stone-900/50'>
        <div className='flex items-center justify-between'>
          <div className='flex items-center gap-2'>
            <Eye className='h-3.5 w-3.5 text-stone-400' />
            <span className='text-[10px] font-bold uppercase tracking-wider text-stone-500'>
              {t('preview')}
            </span>
          </div>
          <Badge
            variant='outline'
            className='h-5 border-orange-200 bg-orange-50 px-1.5 text-[9px] font-mono font-bold text-orange-600 dark:border-orange-900/50 dark:bg-orange-900/20 dark:text-orange-400'
          >
            LIVE
          </Badge>
        </div>
        <div className='flex items-center justify-center rounded border border-stone-100 bg-white py-3 shadow-sm dark:border-stone-800 dark:bg-stone-950'>
          <p className='font-mono text-lg font-bold tracking-widest text-stone-700 dark:text-stone-300'>
            {preview}
          </p>
        </div>
      </div>
    </div>
  );
};

export default BulkOperationsModal;
