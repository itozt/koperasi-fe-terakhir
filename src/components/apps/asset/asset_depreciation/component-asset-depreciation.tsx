'use client';

import { Play } from 'lucide-react';
import { useCallback, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { useGetAllAssetDepreciation } from '@/hooks/fixed_asset/asset_depreciation/useGetAllAssetDepreciation';

import DownloadDropdown from '@/components/kop-ui/DownloadDropdown';
import ReportPanel from '@/components/kop-ui/ReportPanel';

import DepreciationTable from '@/components/apps/asset/asset_depreciation/_components/depreciation-table';
import RunDepreciationModal from '@/components/apps/asset/asset_depreciation/_components/modals/RunDepreciationModal';
import { Button } from '@/components/ui/button';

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

const ComponentAssetDepreciation: React.FC = () => {
  const { t } = useTranslation();

  // Pagination State
  const pagination = usePagination({
    page: 1,
    perPage: 10,
    search: '',
    sortBy: 'year',
    sortOrder: 'desc',
  });

  // Modal States
  const [isRunModalOpen, setIsRunModalOpen] = useState(false);

  // Data Fetching
  const { data, isLoading, refetch } = useGetAllAssetDepreciation(
    pagination.page,
    pagination.perPage,
    pagination.search,
  );

  const handleRunSuccess = useCallback(() => {
    setIsRunModalOpen(false);
    refetch(); // Use the hook's refetch directly
  }, [refetch]);

  // Export data for DownloadDropdown
  const exportHeaders = useMemo(
    () => [
      t('year') || 'Year',
      t('annual_depreciation') || 'Annual',
      t('monthly_depreciation') || 'Monthly',
      t('accumulated_depreciation') || 'Accumulated',
      t('book_value') || 'Book Value',
    ],
    [t],
  );
  const exportRows = useMemo(
    () =>
      (data?.data || []).map((row: Record<string, unknown>) => [
        (row.year as string) ?? '',
        (row.annual_depreciation as string) ?? '',
        (row.monthly_depreciation as string) ?? '',
        (row.accumulated_depreciation as string) ?? '',
        (row.book_value as string) ?? '',
      ]),
    [data],
  );

  return (
    <div className='p-2 md:p-3 space-y-2'>
      {/* Report Panel */}
      <ReportPanel
        title={t('asset_depreciation')}
        items={[
          {
            label: t('common.total') || 'Total',
            value: data?.meta?.total ?? 0,
            color: 'var(--subjudul-laporan-blue)',
          },
        ]}
      />

      {/* Table Section */}
      <div className='bg-panel border border-stroke rounded-xl p-2.5 space-y-2.5'>
        {/* Toolbar */}
        <div className='flex items-center justify-between gap-3'>
          <div className='text-lg font-semibold text-font-teks-tebal whitespace-nowrap'>
            {t('asset_depreciation')}
          </div>
          <div className='flex items-center gap-2'>
            <DownloadDropdown
              filenameBase='penyusutan-aset'
              headers={exportHeaders}
              rows={exportRows}
            />
            <Button
              onClick={() => setIsRunModalOpen(true)}
              className='kop-btn kop-btn-primary'
            >
              <Play className='mr-2 h-4 w-4' />
              {t('run_depreciation')}
            </Button>
          </div>
        </div>

        {/* Table */}
        <DepreciationTable
          data={data?.data || []}
          isLoading={isLoading}
          page={pagination.page}
          perPage={pagination.perPage}
          totalRecords={data?.meta?.total || 0}
          onPageChange={pagination.setPage}
          onPerPageChange={pagination.setPerPage}
          onSearch={pagination.setSearch}
          onSort={pagination.setSort}
          sortBy={pagination.sortBy}
          sortOrder={pagination.sortOrder}
        />
      </div>

      {/* Run Depreciation Modal */}
      <RunDepreciationModal
        open={isRunModalOpen}
        onOpenChange={setIsRunModalOpen}
        onSuccess={handleRunSuccess}
      />
    </div>
  );
};

export default ComponentAssetDepreciation;
