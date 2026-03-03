'use client';

import React, { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import type { AccountType } from '@/hooks/general_ledger/new/account_type/types';
import { useGetAllAccountTypes } from '@/hooks/general_ledger/new/account_type/useGetAllAccountTypes';

import AccountTypeDetailModal from '@/components/apps/general_ledger/account_type/modals/AccountTypeDetailModal';

import AccountTypeTable from './account-type-table';

// ============================================================================
// TYPES
// ============================================================================

interface PaginationState {
  page: number;
  perPage: number;
  search: string;
  sortBy: string;
  sortOrder: 'asc' | 'desc';
}

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

function usePagination(initialState: PaginationState) {
  const [state, setState] = useState(initialState);

  const handlers = useMemo(
    () => ({
      setPage: (page: number) => setState(prev => ({ ...prev, page })),
      setPerPage: (perPage: number) =>
        setState(prev => ({ ...prev, perPage, page: 1 })),
      setSearch: (search: string) =>
        setState(prev => ({ ...prev, search, page: 1 })),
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

const ComponentAccountType: React.FC = () => {
  const { t } = useTranslation();

  // Pagination
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'id',
    sortOrder: 'asc',
  });

  // Modal States
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailPkid, setDetailPkid] = useState<string | number | null>(null);

  // Data Fetching
  const { data: response, isLoading } = useGetAllAccountTypes({
    page: pagination.page,
    per_page: pagination.perPage,
    search: pagination.search || undefined,
    sort_by: pagination.sortBy,
    sort_order: pagination.sortOrder,
  });

  const data = useMemo(() => {
    return response?.data ?? [];
  }, [response]);

  const meta = useMemo(
    () =>
      response?.meta ?? {
        page: 1,
        per_page: 10,
        total: 0,
        total_pages: 0,
      },
    [response],
  );

  // Handlers
  const handleOpenDetail = useCallback((item: AccountType) => {
    setDetailPkid(item.id || '');
    setIsDetailModalOpen(true);
  }, []);

  return (
    <>
      {/* Page Header */}
      <div className='space-y-6'>
        <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4'>
          <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
            {t('account_type')}
          </h1>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('account_type_description')}
          </p>
        </div>

        {/* Data Table */}
        <AccountTypeTable
          data={data}
          isLoading={isLoading}
          onOpenDetail={handleOpenDetail}
          serverPage={pagination.page}
          serverPageSize={pagination.perPage}
          serverTotalRecords={meta.total}
          onServerPageChange={pagination.setPage}
          onServerPageSizeChange={pagination.setPerPage}
          onServerSearch={pagination.setSearch}
          onServerSortChange={pagination.setSort}
          serverSortBy={pagination.sortBy}
          serverSortOrder={pagination.sortOrder}
          meta={meta}
        />
      </div>

      {/* Modals */}
      <AccountTypeDetailModal
        open={isDetailModalOpen}
        onOpenChange={setIsDetailModalOpen}
        id={detailPkid}
      />
    </>
  );
};

export default ComponentAccountType;
