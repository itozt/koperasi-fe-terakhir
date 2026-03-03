'use client';

import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllCurrencies } from '@/hooks/general_ledger/new/currency/useGetAllCurrencies';

import CurrencyTable from './currency-table';
import CurrencyDetailModal from './modals/CurrencyDetailModal';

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

const ComponentCurrency: React.FC = () => {
  const { t } = useTranslation();

  // Pagination & Filters
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'code',
    sortOrder: 'asc',
  });

  // Modal States
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [detailPkid, setDetailPkid] = useState<number | null>(null);

  // Data Fetching - Always show active currencies only
  const { data: response, isLoading } = useGetAllCurrencies({
    page: pagination.page,
    per_page: pagination.perPage,
    search: pagination.search || undefined,
    include_deleted: false,
    only_deleted: false,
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

  // Modal Handlers
  const handleOpenDetail = (item: { id: number }) => {
    setDetailPkid(item.id);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailModalOpen(false);
    setDetailPkid(null);
  };

  return (
    <>
      {/* Page Header */}
      <div className='space-y-6'>
        <div className='flex flex-col gap-1 border-l-4 border-orange-500 pl-4'>
          <h1 className='text-2xl font-bold tracking-tight text-stone-900 dark:text-stone-100'>
            {t('currency')}
          </h1>
          <p className='text-sm text-stone-500 dark:text-stone-400'>
            {t('currency_description')}
          </p>
        </div>

        <CurrencyTable
          data={data}
          isLoading={isLoading}
          onOpenDetail={handleOpenDetail}
          serverPage={meta.page}
          serverPageSize={meta.per_page}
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

      <CurrencyDetailModal
        open={isDetailModalOpen}
        onOpenChange={handleCloseDetail}
        pkid={detailPkid}
      />
    </>
  );
};

export default ComponentCurrency;
