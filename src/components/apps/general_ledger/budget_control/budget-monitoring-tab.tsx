'use client';

import React, { useMemo, useState } from 'react';

import { useGetBudgetMonitoring } from '@/hooks/general_ledger/new/account_budget/useGetBudgetMonitoring';

import BudgetMonitoringTable from '@/components/apps/general_ledger/budget_control/budget-monitoring-table';

import { getCurrentPeriod } from '@/helpers/utils/general_ledger/budget-period';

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
// BUDGET MONITORING TAB
// ============================================================================

const BudgetMonitoringTab: React.FC = () => {
  const currentPeriod = getCurrentPeriod();

  // State: Pagination & Filters
  const [selectedYear, setSelectedYear] = useState<number>(currentPeriod.year);
  const [selectedMonth, setSelectedMonth] = useState<number>(
    currentPeriod.month,
  );
  const [filterMode, setFilterMode] = useState<
    'active' | 'all' | 'deleted' | 'non_active'
  >('all');

  const { page, perPage, setPage, setPerPage, setSearch, setSort } =
    usePagination({
      page: 1,
      perPage: 25,
      search: '',
      sortBy: 'account_code',
      sortOrder: 'asc',
    });

  // Fetch Data
  const { data: response, isLoading } = useGetBudgetMonitoring({
    budget_year: selectedYear,
    budget_month: selectedMonth,
    page,
    per_page: String(perPage),
    // Note: Search and Sort not yet fully supported by API hook params?
    // Passing pagination at least.
    include_deleted: filterMode !== 'active', // rough mapping
    only_deleted: filterMode === 'deleted',
  });

  const budgetMonitoringData = response?.data ?? [];
  const total = response?.total ?? 0;

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className='space-y-4'>
      {/* Monitoring Table */}
      <BudgetMonitoringTable
        data={budgetMonitoringData}
        isLoading={isLoading}
        selectedYear={selectedYear}
        selectedMonth={selectedMonth}
        onYearChange={setSelectedYear}
        onMonthChange={setSelectedMonth}
        filterMode={filterMode}
        onFilterModeChange={setFilterMode}
        // Pagination (server-side)
        page={page}
        pageSize={perPage}
        totalRecords={total}
        onPageChange={setPage}
        onPageSizeChange={setPerPage}
        onSearch={setSearch}
        onSortChange={setSort}
      />
    </div>
  );
};

export default BudgetMonitoringTab;
