'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type {
  ModuleCategory,
  TransactionType,
} from '@/hooks/general_ledger/new/transaction_type/types';
import { useGetAllTransactionTypes } from '@/hooks/general_ledger/new/transaction_type/useGetAllTransactionTypes';

import TransactionTypeDetailModal from './modals/TransactionTypeDetailModal';
import TransactionTypeTable from './transaction-type-table';

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

interface PaginationState {
  page: number;
  perPage: number;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

function usePagination(initialState: PaginationState) {
  const [state, setState] = useState(initialState);

  const handlers = useMemo(
    () => ({
      setPage: (page: number) => setState(prev => ({ ...prev, page })),
      setPerPage: (perPage: number) =>
        setState(prev => ({ ...prev, perPage, page: 1 })),
      setSort: (sortBy: string, sortOrder: 'asc' | 'desc') =>
        setState(prev => ({ ...prev, sortBy, sortOrder, page: 1 })),
    }),
    [],
  );

  return { ...state, ...handlers };
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const ComponentTransactionType: React.FC = () => {
  const { t } = useTranslation();

  // Pagination & Filters
  const pagination = usePagination({
    page: 1,
    perPage: 50,
    sortBy: 'id',
    sortOrder: 'asc',
  });

  // Filter States
  const [moduleFilter, setModuleFilter] = useState<ModuleCategory | 'ALL'>(
    'ALL',
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Modal States
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);

  // Data Fetching
  const { data: response, isLoading } = useGetAllTransactionTypes({
    page: pagination.page,
    per_page: pagination.perPage,
    search: searchQuery || undefined,
    module_category: moduleFilter === 'ALL' ? undefined : moduleFilter,
    sort_by: pagination.sortBy,
    sort_order: pagination.sortOrder,
  });

  const data = useMemo(() => response?.data ?? [], [response]);
  const meta = useMemo(
    () =>
      response?.meta ?? {
        page: 1,
        per_page: 50,
        total: 0,
        total_pages: 0,
      },
    [response],
  );

  // Handlers
  const handleOpenDetail = useCallback((item: TransactionType) => {
    setSelectedItemId(item.id);
    setIsDetailModalOpen(true);
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className='space-y-6'>
        <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4'>
          <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
            {t('transaction_type')}
          </h1>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('transaction_type_readonly_description')}
          </p>
        </div>

        {/* Data Table */}
        <TransactionTypeTable
          data={data}
          isLoading={isLoading}
          onOpenDetail={handleOpenDetail}
          moduleFilter={moduleFilter}
          onModuleFilterChange={setModuleFilter}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          serverPage={pagination.page}
          serverPageSize={pagination.perPage}
          serverTotalRecords={meta.total}
          onServerPageChange={pagination.setPage}
          onServerPageSizeChange={pagination.setPerPage}
          onServerSortChange={pagination.setSort}
          serverSortBy={pagination.sortBy}
          serverSortOrder={pagination.sortOrder}
        />
      </div>

      {/* Detail Modal */}
      <TransactionTypeDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={selectedItemId}
      />
    </>
  );
};

export default ComponentTransactionType;
