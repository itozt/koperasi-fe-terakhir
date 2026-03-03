'use client';

import { Eye, Search } from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  ModuleCategory,
  TransactionType,
} from '@/hooks/general_ledger/new/transaction_type/types';
import { useGetModuleCategories } from '@/hooks/general_ledger/new/transaction_type/useGetModuleCategories';

import type { DataTableColumn } from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

// ============================================================================
// TYPES
// ============================================================================

interface TransactionTypeTableProps {
  data: TransactionType[];
  isLoading: boolean;
  onOpenDetail: (item: TransactionType) => void;
  moduleFilter: ModuleCategory | 'ALL';
  onModuleFilterChange: (value: ModuleCategory | 'ALL') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSortChange: (field: string, direction: 'asc' | 'desc') => void;
  serverSortBy?: string;
  serverSortOrder?: 'asc' | 'desc';
}

// ============================================================================
// MODULE CATEGORY BADGE COLORS
// ============================================================================

const MODULE_BADGE_COLORS: Record<ModuleCategory, string> = {
  SALES:
    'border-blue-200 bg-blue-50 text-blue-700 dark:border-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  PURCHASE:
    'border-purple-200 bg-purple-50 text-purple-700 dark:border-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  CASH_BANK:
    'border-orange-200 bg-orange-50 text-orange-700 dark:border-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  GENERAL_LEDGER:
    'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-900/30 dark:text-amber-400',
  EXPENSE:
    'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400',
  BUDGET:
    'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400',
  PERIOD_END:
    'border-stone-200 bg-stone-50 text-stone-700 dark:border-stone-700 dark:bg-stone-900/30 dark:text-stone-400',
  INVENTORY:
    'border-green-200 bg-green-50 text-green-700 dark:border-green-800 dark:bg-green-900/30 dark:text-green-400',
  FIXED_ASSET:
    'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400',
  TAX: 'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-900/30 dark:text-rose-400',
  HR: 'border-cyan-200 bg-cyan-50 text-cyan-700 dark:border-cyan-800 dark:bg-cyan-900/30 dark:text-cyan-400',
  MASTER_DATA:
    'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-800 dark:bg-slate-900/30 dark:text-slate-400',
};

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenDetail: (item: TransactionType) => void,
): DataTableColumn<TransactionType>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'id',
        title: t('code'),
        sortable: true,
        render: (row: TransactionType) => (
          <span className='font-mono font-bold text-orange-600 dark:text-orange-400'>
            {row.id}
          </span>
        ),
      },
      {
        accessor: 'name',
        title: t('name'),
        sortable: true,
        render: (row: TransactionType) => (
          <span className='font-semibold text-stone-700 dark:text-stone-200'>
            {row.name}
          </span>
        ),
      },
      {
        accessor: 'module_category',
        title: t('module'),
        sortable: true,
        render: (row: TransactionType) => (
          <Badge
            variant='outline'
            className={MODULE_BADGE_COLORS[row.module_category]}
          >
            {row.module_category.replace(/_/g, ' ')}
          </Badge>
        ),
      },
      {
        accessor: 'action',
        title: t('action'),
        sticky: 'right',
        render: (row: TransactionType) => (
          <Button
            variant='ghost'
            size='sm'
            onClick={() => onOpenDetail(row)}
            className='h-8 px-2 text-stone-500 hover:text-orange-600'
          >
            <Eye className='h-4 w-4 mr-1' />
            {t('view')}
          </Button>
        ),
      },
    ],
    [t, onOpenDetail],
  );
}

// ============================================================================
// FILTER BAR COMPONENT
// ============================================================================

interface FilterBarProps {
  moduleFilter: ModuleCategory | 'ALL';
  onModuleFilterChange: (value: ModuleCategory | 'ALL') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categories: ModuleCategory[];
}

function FilterBar({
  moduleFilter,
  onModuleFilterChange,
  searchQuery,
  onSearchChange,
  categories,
}: FilterBarProps) {
  const { t } = useTranslation();

  return (
    <div className='flex flex-wrap items-center gap-3'>
      {/* Search Input */}
      <div className='relative flex-1 min-w-[200px] max-w-[300px]'>
        <Search className='absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400' />
        <Input
          type='text'
          placeholder={t('search_transaction_type')}
          value={searchQuery}
          onChange={e => onSearchChange(e.target.value)}
          className='pl-9 h-9 bg-white dark:bg-stone-950 border-stone-200 dark:border-stone-800'
        />
      </div>

      {/* Divider */}
      <div className='hidden h-8 w-px bg-stone-200 dark:bg-stone-800 sm:block' />

      {/* Module Category Dropdown */}
      <div className='flex items-center gap-2'>
        <span className='text-sm font-medium text-stone-600 dark:text-stone-400'>
          {t('module')}:
        </span>
        <Select
          value={moduleFilter}
          onValueChange={val =>
            onModuleFilterChange(val as ModuleCategory | 'ALL')
          }
        >
          <SelectTrigger className='h-9 w-[180px] border-stone-200 bg-white dark:border-stone-800 dark:bg-stone-950 text-stone-600 dark:text-stone-400'>
            <SelectValue placeholder={t('all_modules')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='ALL'>
              <span className='font-semibold'>{t('all_modules')}</span>
            </SelectItem>
            {categories.map(cat => (
              <SelectItem key={cat} value={cat}>
                {cat.replace(/_/g, ' ')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const TransactionTypeTable: React.FC<TransactionTypeTableProps> = ({
  data,
  isLoading,
  onOpenDetail,
  moduleFilter,
  onModuleFilterChange,
  searchQuery,
  onSearchChange,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSortChange,
  serverSortBy,
  serverSortOrder,
}) => {
  const columns = useColumns(onOpenDetail);

  const { data: categories = [] } = useGetModuleCategories();

  const toolbar = useMemo(
    () => (
      <FilterBar
        moduleFilter={moduleFilter}
        onModuleFilterChange={onModuleFilterChange}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        categories={categories}
      />
    ),
    [
      moduleFilter,
      onModuleFilterChange,
      searchQuery,
      onSearchChange,
      categories,
    ],
  );

  return (
    <RenderDataTable<TransactionType>
      data={data}
      columns={columns}
      isLoading={isLoading}
      primaryKeyField='id'
      paginationMode='server'
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSortChange={onServerSortChange}
      serverSortBy={serverSortBy}
      serverSortOrder={serverSortOrder}
      enableRowSelection={false}
      rightSection={toolbar}
      sectionOrder={['rightSection', 'columns']}
    />
  );
};

export default TransactionTypeTable;
