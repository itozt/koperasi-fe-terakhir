'use client';

import { Trash2 } from 'lucide-react';
import React from 'react';
import { useTranslation } from 'react-i18next';

import { CoaCombobox } from '@/components/apps/general_ledger/coa/CoaCombobox';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { formatNumberDisplay } from '@/helpers/utils/common/sanitazion';

// ============================================================================
// BUDGET SETUP TABLE
// ============================================================================

interface BudgetSetupTableProps {
  items: Array<{
    id?: number;
    account_id: number;
    account_number?: string;
    account_name?: string;
    amount_period: number;
  }>;
  onItemChange: (
    index: number,
    field: 'account_id' | 'amount_period',
    value: number,
  ) => void;
  onRemoveRow: (index: number) => void;
  isLoading?: boolean;
}

const BudgetSetupTable: React.FC<BudgetSetupTableProps> = ({
  items,
  onItemChange,
  onRemoveRow,
  isLoading,
}) => {
  const { t } = useTranslation();

  if (isLoading) {
    return (
      <div className='space-y-2'>
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className='h-12 w-full' />
        ))}
      </div>
    );
  }

  return (
    <div className='rounded-md border'>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className='w-[80px] text-xs font-bold uppercase tracking-wider'>
              {t('no')}
            </TableHead>
            <TableHead className='min-w-[280px] text-xs font-bold uppercase tracking-wider'>
              {t('account')}
            </TableHead>
            <TableHead className='min-w-[200px] text-xs font-bold uppercase tracking-wider'>
              {t('budget_amount')}
            </TableHead>
            <TableHead className='w-[100px] text-center text-xs font-bold uppercase tracking-wider'>
              {t('actions')}
            </TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.map((item, index) => (
            <TableRow key={index}>
              <TableCell className='py-3 font-mono text-sm font-bold text-stone-700 dark:text-stone-300'>
                {index + 1}
              </TableCell>
              <TableCell className='py-3'>
                <CoaCombobox
                  value={item.account_id || null}
                  onChange={val => onItemChange(index, 'account_id', val || 0)}
                  placeholder={t('select_account')}
                  excludeHeaders={true}
                  accountTypeId={['EXPENSE', 'COST_OF_GOODS_SOLD']}
                  className='h-10 font-medium'
                  modal={false}
                />
              </TableCell>
              <TableCell className='py-3'>
                <Input
                  type='number'
                  min='0'
                  step='0.01'
                  value={item.amount_period}
                  onChange={e =>
                    onItemChange(
                      index,
                      'amount_period',
                      parseFloat(e.target.value) || 0,
                    )
                  }
                  className='h-10 w-full font-mono text-sm'
                  placeholder='0.00'
                />
                <div className='mt-1.5 font-mono text-xs font-semibold text-orange-600 dark:text-orange-400'>
                  {formatNumberDisplay(item.amount_period)}
                </div>
              </TableCell>
              <TableCell className='py-3 text-center'>
                <Button
                  variant='ghost'
                  size='sm'
                  onClick={() => onRemoveRow(index)}
                  className='h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-900/20'
                >
                  <Trash2 className='h-4 w-4' />
                </Button>
              </TableCell>
            </TableRow>
          ))}
          {items.length === 0 && (
            <TableRow>
              <TableCell colSpan={4} className='h-32 text-center'>
                <div className='text-sm font-medium italic text-stone-500 dark:text-stone-400'>
                  {t('no_budget_items')}
                </div>
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </div>
  );
};

export default BudgetSetupTable;
