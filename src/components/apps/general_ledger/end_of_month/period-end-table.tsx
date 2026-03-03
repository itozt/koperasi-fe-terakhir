'use client';

import {
  CheckCircle,
  Download,
  Eye,
  Filter,
  MoreHorizontal,
  Plus,
  Printer,
  RotateCcw,
  Trash,
} from 'lucide-react';
import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import type { PeriodEnd } from '@/hooks/general_ledger/new/period_end/types';

import type {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import RenderDataTable from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

import { formatPeriod } from '@/helpers/utils/general_ledger/budget-period';

// ============================================================================
// HELPERS
// ============================================================================

const getPeriodEndStatusConfig = (status: string) => {
  switch (status) {
    case 'CLOSED':
      return {
        labelId: 'Tutup Buku',
        bg: 'bg-green-100 dark:bg-green-900/30',
        text: 'text-green-800 dark:text-green-400',
        icon: CheckCircle,
      };
    case 'LOCKED':
      return {
        labelId: 'Terkunci',
        bg: 'bg-yellow-100 dark:bg-yellow-900/30',
        text: 'text-yellow-800 dark:text-yellow-400',
        icon: CheckCircle,
      };
    case 'OPEN':
    default:
      return {
        labelId: 'Terbuka',
        bg: 'bg-stone-100 dark:bg-stone-900/30',
        text: 'text-stone-800 dark:text-stone-400',
        icon: CheckCircle,
      };
  }
};

// ============================================================================
// TYPES
// ============================================================================

interface PeriodEndTableProps {
  data: PeriodEnd[];
  isLoading: boolean;
  onOpenCreate: () => void;
  onOpenDetail: (item: PeriodEnd) => void;
  onDelete: (item: PeriodEnd) => void;
  onRestore: (item: PeriodEnd) => void;
  filterMode: 'all' | 'active' | 'deleted';
  onFilterModeChange: (mode: 'all' | 'active' | 'deleted') => void;
  serverPage: number;
  serverPageSize: number;
  serverTotalRecords: number;
  onServerPageChange: (page: number) => void;
  onServerPageSizeChange: (pageSize: number) => void;
  onServerSearch: (query: string) => void;
  onServerSortChange: (field: string, direction: 'asc' | 'desc') => void;
  meta?: ApiResponseMeta;
}

// ============================================================================
// COLUMN DEFINITIONS
// ============================================================================

function useColumns(
  onOpenDetail: (item: PeriodEnd) => void,
  onDelete: (item: PeriodEnd) => void,
  onRestore: (item: PeriodEnd) => void,
): DataTableColumn<PeriodEnd>[] {
  const { t } = useTranslation();

  return useMemo(
    () => [
      {
        accessor: 'transaction_number',
        title: t('transaction_number'),
        sortable: true,
        render: (row: PeriodEnd) => (
          <span className='font-mono text-sm font-bold text-stone-700 dark:text-orange-400'>
            {row.transaction_number || '-'}
          </span>
        ),
      },
      {
        accessor: 'period_month',
        title: t('period'),
        sortable: true,
        render: (row: PeriodEnd) => (
          <span className='text-sm text-stone-700 dark:text-stone-300'>
            {formatPeriod(row.period_year, row.period_month)}
          </span>
        ),
      },
      {
        accessor: 'status',
        title: t('status'),
        sortable: true,
        render: (row: PeriodEnd) => {
          const config = getPeriodEndStatusConfig(row.status);
          const Icon = config.icon;
          return (
            <Badge
              variant='outline'
              className={`border-0 ${config.bg} ${config.text} font-semibold`}
            >
              <Icon className='mr-1 h-3 w-3' />
              {config.labelId}
            </Badge>
          );
        },
      },
      {
        accessor: 'depreciation_journal_number',
        title: t('depreciation_journal'),
        render: (row: PeriodEnd) =>
          row.depreciation_journal_number ? (
            <span className='font-mono text-sm text-orange-600 dark:text-orange-400'>
              {row.depreciation_journal_number}
            </span>
          ) : (
            <span className='text-stone-400'>-</span>
          ),
      },
      {
        accessor: 'unrealized_journal_number',
        title: t('revaluation_journal'),
        render: (row: PeriodEnd) =>
          row.unrealized_journal_number ? (
            <span className='font-mono text-sm text-blue-600 dark:text-blue-400'>
              {row.unrealized_journal_number}
            </span>
          ) : (
            <span className='text-stone-400'>-</span>
          ),
      },
      {
        accessor: 'lock_date',
        title: t('lock_date'),
        sortable: true,
        render: (row: PeriodEnd) => (
          <span className='text-sm text-stone-700 dark:text-stone-300'>
            {row.lock_date || '-'}
          </span>
        ),
      },
      {
        accessor: 'id',
        title: t('action'),
        sortable: false,
        sticky: 'right',
        render: (row: PeriodEnd) => (
          <ActionMenu
            row={row}
            onOpenDetail={onOpenDetail}
            onDelete={onDelete}
            onRestore={onRestore}
          />
        ),
      },
    ],
    [t, onOpenDetail, onDelete, onRestore],
  );
}

// ============================================================================
// ACTION MENU COMPONENT
// ============================================================================

interface ActionMenuProps {
  row: PeriodEnd;
  onOpenDetail: (item: PeriodEnd) => void;
  onDelete: (item: PeriodEnd) => void;
  onRestore: (item: PeriodEnd) => void;
}

function ActionMenu({
  row,
  onOpenDetail,
  onDelete,
  onRestore,
}: ActionMenuProps) {
  const { t } = useTranslation();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant='ghost' className='h-8 w-8 p-0'>
          <MoreHorizontal className='h-4 w-4' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-48'>
        <DropdownMenuLabel>{t('actions')}</DropdownMenuLabel>
        <DropdownMenuSeparator />

        {/* View Details */}
        <DropdownMenuItem onClick={() => onOpenDetail(row)}>
          <Eye className='mr-2 h-4 w-4' />
          {t('view_details')}
        </DropdownMenuItem>

        {/* Print */}
        <DropdownMenuItem
          onClick={() =>
            window.open(`/print/general_ledger/period_end/${row.id}`, '_blank')
          }
        >
          <Printer className='mr-2 h-4 w-4' />
          {t('print')}
        </DropdownMenuItem>

        {!row.deleted_at && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onClick={() => onDelete(row)}
              className='text-red-600 dark:text-red-400'
            >
              <Trash className='mr-2 h-4 w-4' />
              {t('delete')}
            </DropdownMenuItem>
          </>
        )}

        {row.deleted_at && (
          <>
            <DropdownMenuItem onClick={() => onRestore(row)}>
              <RotateCcw className='mr-2 h-4 w-4 text-green-600 dark:text-green-400' />
              {t('restore')}
            </DropdownMenuItem>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// FILTER TOGGLE
// ============================================================================

interface FilterToggleProps {
  filterMode: 'all' | 'active' | 'deleted';
  onChange: (value: 'all' | 'active' | 'deleted') => void;
}

function FilterToggle({ filterMode, onChange }: FilterToggleProps) {
  const { t } = useTranslation();

  const labels = {
    all: t('all'),
    active: t('closed'),
    deleted: t('deleted'),
  };

  const icons = {
    all: <Filter className='mr-2 h-4 w-4 text-blue-600' />,
    active: <CheckCircle className='mr-2 h-4 w-4 text-green-600' />,
    deleted: <Trash className='mr-2 h-4 w-4 text-red-600' />,
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-9 min-w-[150px] justify-between border-dashed border-stone-300 bg-white px-3 text-xs font-medium text-stone-700 shadow-sm hover:bg-stone-50 dark:border-stone-700 dark:bg-stone-950 dark:text-stone-300 dark:hover:bg-stone-900'
        >
          <div className='flex items-center gap-2'>
            {icons[filterMode]}
            <span>{labels[filterMode]}</span>
          </div>
          <Filter className='ml-2 h-3.5 w-3.5 text-stone-400' />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='start' className='w-56 p-1'>
        <DropdownMenuLabel className='px-2 py-1.5 text-xs font-semibold text-stone-500 dark:text-stone-400'>
          {t('filter_by_status')}
        </DropdownMenuLabel>
        <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />

        <DropdownMenuItem
          onClick={() => onChange('all')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium focus:bg-stone-100 dark:focus:bg-stone-800'
        >
          <Filter className='mr-2 h-4 w-4 text-blue-600' />
          {t('all_items')}
          {filterMode === 'all' && (
            <CheckCircle className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>

        <DropdownMenuItem
          onClick={() => onChange('active')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium focus:bg-stone-100 dark:focus:bg-stone-800'
        >
          <CheckCircle className='mr-2 h-4 w-4 text-green-600' />
          {t('active_closed_only')}
          {filterMode === 'active' && (
            <CheckCircle className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>

        <DropdownMenuSeparator className='-mx-1 my-1 border-stone-200 dark:border-stone-800' />

        <DropdownMenuItem
          onClick={() => onChange('deleted')}
          className='flex cursor-pointer items-center rounded-sm px-2 py-1.5 text-sm font-medium text-red-600 hover:text-red-700 focus:bg-red-50 dark:focus:bg-red-900/10'
        >
          <Trash className='mr-2 h-4 w-4' />
          {t('deleted_open_only')}
          {filterMode === 'deleted' && (
            <CheckCircle className='ml-auto h-4 w-4 text-stone-600 dark:text-stone-400' />
          )}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// EXPORT MENU
// ============================================================================

interface ExportMenuProps {
  filterMode?: string;
}

function ExportMenu({ filterMode }: ExportMenuProps) {
  const { t } = useTranslation();

  const buildPrintUrl = () => {
    const params = new URLSearchParams();
    if (filterMode) params.set('filter_mode', filterMode);
    return `/print/general_ledger/period_end?${params.toString()}`;
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant='outline'
          size='sm'
          className='h-9 border-stone-200 bg-white text-stone-600 hover:bg-stone-50 dark:border-stone-800 dark:bg-stone-950 dark:text-stone-400 dark:hover:bg-stone-900 px-2 sm:px-3'
        >
          <Download className='mr-0 h-4 w-4 sm:mr-2' />
          <span className='hidden sm:inline'>{t('export')}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align='end' className='w-40'>
        <DropdownMenuItem
          onClick={() => window.open(buildPrintUrl(), '_blank')}
        >
          <Printer className='mr-2 h-4 w-4' />
          {t('print_report')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// ============================================================================
// MAIN TABLE COMPONENT
// ============================================================================

const PeriodEndTable: React.FC<PeriodEndTableProps> = ({
  data,
  isLoading,
  onOpenCreate,
  onOpenDetail,
  onDelete,
  onRestore,
  filterMode,
  onFilterModeChange,
  serverPage,
  serverPageSize,
  serverTotalRecords,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSearch,
  onServerSortChange,
  meta,
}) => {
  const { t } = useTranslation();

  const columns = useColumns(onOpenDetail, onDelete, onRestore);

  const leftSectionContent = (
    <div className='flex flex-wrap items-center gap-2'>
      <FilterToggle filterMode={filterMode} onChange={onFilterModeChange} />

      <div className='h-8 w-px bg-stone-200 dark:bg-stone-800 mx-1 hidden sm:block' />

      <ExportMenu filterMode={filterMode} />
    </div>
  );

  const rightSectionContent = (
    <Button
      onClick={onOpenCreate}
      size='sm'
      className='h-9 bg-orange-600 px-3 sm:px-4 font-semibold text-white hover:bg-orange-700 dark:bg-orange-600 dark:hover:bg-orange-700 shadow-sm'
    >
      <Plus className='mr-0 sm:mr-2 h-4 w-4' />
      <span className='hidden sm:inline'>{t('create')}</span>
    </Button>
  );

  // Row styling based on status
  const rowClassName = (row: PeriodEnd) => {
    if (row.deleted_at) {
      return 'bg-red-50/50 dark:bg-red-950/20 opacity-60';
    }
    return '';
  };

  return (
    <RenderDataTable
      data={data}
      columns={columns}
      isLoading={isLoading}
      leftSection={leftSectionContent}
      rightSection={rightSectionContent}
      sectionOrder={['search', 'columns', 'leftSection', 'rightSection']}
      serverPage={serverPage}
      serverPageSize={serverPageSize}
      serverTotalRecords={serverTotalRecords}
      onServerPageChange={onServerPageChange}
      onServerPageSizeChange={onServerPageSizeChange}
      onServerSortChange={onServerSortChange}
      onServerSearch={onServerSearch}
      searchPlaceholder={t('search_period_end')}
      rowClassName={rowClassName}
      meta={meta}
    />
  );
};

export default PeriodEndTable;
