'use client';

import {
  ColumnDef,
  ColumnFiltersState,
  flexRender,
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  SortingState,
  useReactTable,
  VisibilityState,
} from '@tanstack/react-table';
import {
  ArrowUpDown,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  Download,
  Edit,
  Eye,
  File,
  Filter,
  MoreHorizontal,
  Printer,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import Link from 'next/link';
import {
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toast } from 'sonner';

import { getTranslation } from '@/lib/lang/i18n';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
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
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

import { IRootState } from '@/store';
import { setModalEdit, setPkid } from '@/store/themeConfigSlice';

import { WorkflowStatus } from '@/helpers/utils/global/listStatus';

import { ApiError, ApiResponse } from '@/types/api/core';

// ============================================================================
// TYPES & INTERFACES
// ============================================================================

export interface LegacyMyData {
  [key: string]: unknown;
}

export interface MyData {
  [key: string]: string | number | boolean | undefined;
}

export type RowId = string | number;

export interface DataTableColumn<T> {
  accessor: string;
  title: string;
  sortable?: boolean;
  hidden?: boolean;
  sticky?: 'left' | 'right';
  render?: (record: T, index: number) => React.ReactNode;
}

export interface ToolbarButtonConfig {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  show?: boolean;
  className?: string;
  disabled?: boolean;
  key: string;
}

export interface FilterField {
  key: string;
  label: string;
  type: 'text' | 'select' | 'date' | 'daterange' | 'checkbox' | 'number';
  options?: { value: string; label: string }[];
  placeholder?: string;
  defaultValue?: unknown;
}

interface PrintConfig {
  title?: string;
  subtitle?: string;
  companyName?: string;
  showTimestamp?: boolean;
  orientation?: 'portrait' | 'landscape';
  excludeColumns?: string[];
  customHeader?: ReactNode;
}

interface FilterConfig {
  fields: FilterField[];
  values: Record<string, unknown>;
  onApply: (filters: Record<string, unknown>) => void;
  onReset: () => void;
}

export interface ApiResponseMeta {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

interface ErrorState {
  message: string;
  onRetry?: () => void;
}

type SectionOrderItem =
  | 'leftSection'
  | 'toolbar'
  | 'columns'
  | 'search'
  | 'filter'
  | 'rightSection';

interface DataTableProps<T> {
  // Core Props
  title?: string;
  data?: T[];
  columns?: DataTableColumn<T>[];
  isLoading?: boolean;
  isFetching?: boolean;
  loadingText?: string;
  primaryKeyField?: string;

  // CRUD Operations
  deleteFunc?: (id: RowId) => Promise<ApiResponse<unknown>>;
  hardDeleteFunc?: (id: RowId) => Promise<ApiResponse<unknown>>;
  restoreFunc?: (id: RowId) => Promise<ApiResponse<unknown>>;
  approveFunc?: unknown;

  // Navigation
  detailPath?: string;
  customDetailPath?: string;

  // Data Management
  refetch?: () => void;
  hide_columns?: string[];
  action?: string;
  onEditRow?: (data: T) => void;
  handleDownloadRow?: (...args: unknown[]) => void;

  // Export Functions
  exportCSV?: () => void;
  exportTXT?: () => void;
  exportExcel?: () => void;
  onPrint?: () => void;

  // Bulk Operations
  onBulkInsert?: () => void;
  onBulkCsvInsert?: () => void;
  onBulkTxtInsert?: () => void;

  // Toolbar
  toolbarButtons?: Partial<ToolbarButtonConfig>[];
  onCreate?: () => void;

  // Layout
  tableRef?: React.Ref<HTMLDivElement>;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  sectionOrder?: SectionOrderItem[];

  // Pagination
  paginationMode?: 'client' | 'server';
  serverTotalRecords?: number;
  serverPage?: number;
  serverPageSize?: number;
  onServerPageChange?: (page: number) => void;
  onServerPageSizeChange?: (pageSize: number) => void;

  onServerSortChange?: (accessor: string, direction: 'asc' | 'desc') => void;
  serverSortBy?: string;
  serverSortOrder?: 'asc' | 'desc';
  meta?: ApiResponseMeta;

  // Search
  searchDebounce?: number;
  searchPlaceholder?: string;
  onServerSearch?: (query: string) => void;
  disableSearch?: boolean;

  // Filter & Print Config
  filterConfig?: FilterConfig;
  printConfig?: PrintConfig;

  // States
  emptyStateContent?: ReactNode;
  errorState?: ErrorState;
  noSearchResultsText?: string;

  // Table Customization
  minHeight?: number;
  maxHeight?: number;
  striped?: boolean;
  bordered?: boolean;
  disableColumnToggle?: boolean;
  disablePagination?: boolean;

  // Row Customization
  rowKey?: (row: T) => string | number;
  rowHeight?: number;
  rowClassName?: (row: T) => string;

  // Row Selection
  enableRowSelection?: boolean;
  onRowSelectionChange?: (selectedRows: T[]) => void;
  rowSelection?: Record<string, boolean>;
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

const noop = () => undefined;

function getRowPrimaryKey<T>(
  row: T,
  primaryKeyField?: string,
  fallbackIndex?: number,
): string | number {
  const record = row as Record<string, unknown>;

  if (primaryKeyField && record[primaryKeyField] !== undefined) {
    return record[primaryKeyField] as string | number;
  }

  const keyFields = ['id', 'pkid', 'code'];
  for (const field of keyFields) {
    if (field in record && record[field] !== undefined) {
      return record[field] as string | number;
    }
  }

  if (typeof fallbackIndex === 'number') return fallbackIndex;

  const entry = Object.entries(record).find(
    ([, v]) => typeof v === 'string' || typeof v === 'number',
  );
  return entry ? (entry[1] as string | number) : '';
}

function getNestedValue<T>(obj: T, accessor: string): unknown {
  const keys = accessor.split(/[[\].]+/).filter(Boolean);
  return keys.reduce((acc: unknown, key: string) => {
    if (acc && typeof acc === 'object' && key in acc) {
      return (acc as Record<string, unknown>)[key];
    }
    return undefined;
  }, obj);
}

function formatDate(date: string): string {
  if (!date) return '';

  const cleanDate = date.split('T')[0];
  const dt = new Date(cleanDate);
  const month = String(dt.getMonth() + 1).padStart(2, '0');
  const day = String(dt.getDate()).padStart(2, '0');

  return `${day}/${month}/${dt.getFullYear()}`;
}

function formatNumber(value: string | number): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '-';
  return new Intl.NumberFormat('id-ID').format(num);
}

// ============================================================================
// CUSTOM HOOKS
// ============================================================================

function useThemeConfig() {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const isDark = useSelector(
    (state: IRootState) =>
      state.themeConfig.theme === 'dark' || state.themeConfig.isDarkMode,
  );
  return { isRtl, isDark };
}

function useDebouncedValue<T>(value: T, delay: number): T {
  const [debouncedValue, setDebouncedValue] = useState<T>(value);

  useEffect(() => {
    const handler = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
}

// ============================================================================
// SUB-COMPONENTS
// ============================================================================

interface PaginationProps<T> {
  table: ReturnType<typeof useReactTable<T>>;
  pageSizeOptions?: number[];
  t: (key: string) => string;
  meta?: ApiResponseMeta;
}

function DataTablePagination<T>({
  table,
  pageSizeOptions = [10, 20, 30, 50, 100],
  t,
  meta,
}: PaginationProps<T>) {
  const { pageIndex, pageSize } = table.getState().pagination;

  return (
    <div className='flex flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between'>
      {/* Page Size Selector */}
      <div className='flex items-center gap-3 text-sm font-medium text-[var(--font-teks-standar)]'>
        <span>{t('rows_per_page') || 'Rows per page'}</span>
        <Select
          value={`${pageSize}`}
          onValueChange={value => table.setPageSize(Number(value))}
        >
          <SelectTrigger className='h-8 w-[72px] border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] text-[var(--font-teks-tebal)]'>
            <SelectValue placeholder={pageSize} />
          </SelectTrigger>
          <SelectContent
            side='top'
            className='bg-[var(--color-background-panel)] border-[var(--garis-tabel-stroke-button)]'
          >
            {pageSizeOptions.map(size => (
              <SelectItem key={size} value={`${size}`}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Page Info */}
      <div className='flex items-center gap-2 text-sm font-medium text-[var(--font-teks-standar)]'>
        <span className='text-[var(--add-save-button)] font-bold'>
          {t('page') || 'Page'} {meta ? meta.page : pageIndex + 1}
        </span>
        <span>
          {t('of') || 'of'} {meta ? meta.total_pages : table.getPageCount()}
        </span>
        <span className='mx-1 text-[var(--font-teks-tipis)]'>|</span>
        <span className='text-[var(--font-teks-tipis)]'>
          {meta ? meta.total : table.getFilteredRowModel().rows.length}{' '}
          {t('total_rows') || 'total'}
        </span>
      </div>

      {/* Navigation Buttons */}
      <div className='flex items-center gap-1'>
        {[
          {
            icon: ChevronsLeft,
            onClick: () => table.setPageIndex(0),
            disabled: !table.getCanPreviousPage(),
          },
          {
            icon: ChevronLeft,
            onClick: () => table.previousPage(),
            disabled: !table.getCanPreviousPage(),
          },
          {
            icon: ChevronRight,
            onClick: () => table.nextPage(),
            disabled: !table.getCanNextPage(),
          },
          {
            icon: ChevronsRight,
            onClick: () => table.setPageIndex(table.getPageCount() - 1),
            disabled: !table.getCanNextPage(),
          },
        ].map((btn, idx) => (
          <Button
            key={idx}
            variant='outline'
            size='icon'
            className='h-8 w-8 border-[var(--garis-tabel-stroke-button)] text-[var(--font-teks-standar)] bg-[var(--color-background-panel)] hover:bg-[var(--add-save-button)]/10 hover:border-[var(--add-save-button)] hover:text-[var(--add-save-button)] disabled:opacity-40'
            onClick={btn.onClick}
            disabled={btn.disabled}
          >
            <btn.icon className='h-4 w-4' />
          </Button>
        ))}
      </div>
    </div>
  );
}

interface ToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  disableSearch?: boolean;
  columns: {
    id: string;
    title: string;
    getIsVisible: () => boolean;
    toggleVisibility: (value: boolean) => void;
  }[];
  disableColumnToggle?: boolean;
  filterConfig?: FilterConfig;
  activeFilterCount: number;
  onFilterClick: () => void;
  toolbarButtons: ToolbarButtonConfig[];
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  sectionOrder: SectionOrderItem[];
  isRtl: boolean;
  t: (key: string) => string;
}

function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  disableSearch,
  columns,
  disableColumnToggle,
  filterConfig,
  activeFilterCount,
  onFilterClick,
  toolbarButtons,
  leftSection,
  rightSection,
  sectionOrder,
  isRtl,
  t,
}: ToolbarProps) {
  const renderSection = (section: SectionOrderItem) => {
    switch (section) {
      case 'leftSection':
        return leftSection ? (
          <div key='leftSection' className='max-w-full'>
            {leftSection}
          </div>
        ) : null;

      case 'toolbar':
        return toolbarButtons.length > 0 ? (
          <div key='toolbar' className='flex flex-wrap items-center gap-2'>
            {toolbarButtons.map(btn => (
              <Button
                key={btn.key}
                variant={btn.key === 'create' ? 'default' : 'outline'}
                onClick={btn.onClick}
                disabled={btn.disabled}
                className={
                  btn.key === 'create'
                    ? 'bg-[var(--add-save-button)] text-white hover:brightness-110 border-none'
                    : 'border-[var(--garis-tabel-stroke-button)] text-[var(--font-teks-standar)] bg-[var(--color-background-panel)] hover:bg-[var(--add-save-button)]/5 hover:border-[var(--add-save-button)]/30'
                }
              >
                {btn.icon}
                <span className='hidden sm:inline ml-1.5'>{btn.label}</span>
              </Button>
            ))}
          </div>
        ) : null;

      case 'columns':
        return !disableColumnToggle ? (
          <div key='columns'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant='outline'
                  className='border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] text-[var(--font-teks-standar)] hover:bg-[var(--add-save-button)]/5 hover:border-[var(--add-save-button)]/30'
                >
                  <span className={isRtl ? 'ml-1.5' : 'mr-1.5'}>
                    {t('columns') || 'Columns'}
                  </span>
                  <ChevronDown className='h-4 w-4 opacity-50' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align={isRtl ? 'end' : 'start'}
                className='w-48 bg-[var(--color-background-panel)] border-[var(--garis-tabel-stroke-button)]'
              >
                {columns.map(column => (
                  <DropdownMenuCheckboxItem
                    key={column.id}
                    checked={column.getIsVisible()}
                    onCheckedChange={value => column.toggleVisibility(!!value)}
                    className='text-[var(--font-teks-tebal)] focus:bg-[var(--add-save-button)]/10 focus:text-[var(--add-save-button)]'
                  >
                    {column.title}
                  </DropdownMenuCheckboxItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ) : null;

      case 'filter':
        return filterConfig ? (
          <div key='filter'>
            <Button
              variant='outline'
              onClick={onFilterClick}
              className='border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] text-[var(--font-teks-standar)] hover:bg-[var(--add-save-button)]/5 hover:border-[var(--add-save-button)]/30'
            >
              <Filter className='h-4 w-4 text-[var(--font-teks-tipis)]' />
              <span className={isRtl ? 'mr-1.5' : 'ml-1.5'}>
                {t('filter') || 'Filter'}
              </span>
              {activeFilterCount > 0 && (
                <Badge
                  variant='default'
                  className='ml-1.5 h-5 min-w-[20px] rounded-full px-1 text-xs bg-[var(--add-save-button)] text-white'
                >
                  {activeFilterCount}
                </Badge>
              )}
            </Button>
          </div>
        ) : null;

      case 'search':
        return !disableSearch ? (
          <div key='search' className='w-full sm:w-auto flex-1 min-w-[200px]'>
            <Input
              placeholder={searchPlaceholder || t('search') || 'Search...'}
              value={searchValue}
              onChange={e => onSearchChange(e.target.value)}
              className='h-9 w-full sm:max-w-xs border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] text-[var(--font-teks-tebal)] placeholder:text-[var(--font-teks-tipis)] focus:border-[var(--add-save-button)] focus:ring-[var(--add-save-button)]'
            />
          </div>
        ) : (
          <div className='flex-1' />
        ); // Spacer if search is disabled

      case 'rightSection':
        return rightSection ? (
          <div key='rightSection' className='max-w-full'>
            {rightSection}
          </div>
        ) : null;

      default:
        return null;
    }
  };

  return (
    <div className='flex flex-wrap items-center w-full gap-2 sm:gap-4 gap-y-3'>
      {sectionOrder.map(renderSection)}
    </div>
  );
}

interface FilterModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  filterConfig?: FilterConfig;
  filterValues: Record<string, unknown>;
  setFilterValues: React.Dispatch<
    React.SetStateAction<Record<string, unknown>>
  >;
  t: (key: string) => string;
}

function FilterModal({
  open,
  onOpenChange,
  filterConfig,
  filterValues,
  setFilterValues,
  t,
}: FilterModalProps) {
  if (!filterConfig) return null;

  const handleApply = () => {
    filterConfig.onApply(filterValues);
    onOpenChange(false);
  };

  const handleReset = () => {
    filterConfig.onReset();
    setFilterValues({});
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className='sm:max-w-lg'>
        <DialogHeader>
          <DialogTitle>{t('filter') || 'Filter'}</DialogTitle>
        </DialogHeader>
        <div className='max-h-[60vh] space-y-4 overflow-y-auto py-4'>
          {filterConfig.fields.map(field => (
            <div key={field.key} className='space-y-2'>
              <label className='text-sm font-medium text-[var(--font-teks-tebal)]'>
                {field.label}
              </label>
              {field.type === 'select' ? (
                <Select
                  value={String(filterValues[field.key] || '')}
                  onValueChange={value =>
                    setFilterValues(prev => ({ ...prev, [field.key]: value }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue
                      placeholder={field.placeholder || 'Select...'}
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {field.options?.map(opt => (
                      <SelectItem key={opt.value} value={opt.value}>
                        {opt.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : field.type === 'checkbox' ? (
                <div className='flex items-center gap-2'>
                  <Checkbox
                    id={field.key}
                    checked={Boolean(filterValues[field.key])}
                    onCheckedChange={checked =>
                      setFilterValues(prev => ({
                        ...prev,
                        [field.key]: checked,
                      }))
                    }
                  />
                  <label
                    htmlFor={field.key}
                    className='text-sm text-[var(--font-teks-standar)]'
                  >
                    {field.placeholder}
                  </label>
                </div>
              ) : (
                <Input
                  type={
                    field.type === 'number'
                      ? 'number'
                      : field.type === 'date'
                        ? 'date'
                        : 'text'
                  }
                  value={String(filterValues[field.key] || '')}
                  onChange={e =>
                    setFilterValues(prev => ({
                      ...prev,
                      [field.key]: e.target.value,
                    }))
                  }
                  placeholder={field.placeholder}
                />
              )}
            </div>
          ))}
        </div>
        <DialogFooter className='gap-2 sm:gap-0'>
          <Button variant='ghost' onClick={handleReset}>
            {t('reset') || 'Reset'}
          </Button>
          <Button onClick={handleApply}>{t('apply') || 'Apply Filters'}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ============================================================================
// MAIN COMPONENT
// ============================================================================

const RenderDataTable = <T,>({
  title,
  data,
  columns: propColumns,
  isLoading = false,
  deleteFunc,
  hardDeleteFunc,
  restoreFunc,
  approveFunc,
  detailPath,
  refetch,
  hide_columns = [],
  action,
  exportCSV,
  exportTXT,
  exportExcel,
  onPrint,
  onBulkInsert,
  onBulkCsvInsert,
  onBulkTxtInsert,
  handleDownloadRow,
  onEditRow,
  primaryKeyField,
  toolbarButtons,
  onCreate,
  tableRef,
  leftSection,
  rightSection,
  sectionOrder = [
    'leftSection',
    'toolbar',
    'columns',
    'filter',
    'search',
    'rightSection',
  ],
  paginationMode = 'client',
  serverTotalRecords,
  serverPage,
  serverPageSize,
  onServerPageChange,
  onServerPageSizeChange,
  onServerSortChange,
  serverSortBy,
  serverSortOrder,
  searchDebounce = 300,
  searchPlaceholder,
  onServerSearch,
  disableSearch = false,
  filterConfig,
  printConfig,
  minHeight = 400,
  striped = false,
  disableColumnToggle = false,
  disablePagination = false,
  enableRowSelection = false,
  onRowSelectionChange,

  rowSelection: propRowSelection,
  rowClassName,
  meta,
}: DataTableProps<T>) => {
  const dispatch = useDispatch();
  const { isRtl } = useThemeConfig();
  const { t } = getTranslation();
  // const swal = useSwalTheme(isDark); // Removed Swal

  // State
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [rowToDelete, setRowToDelete] = useState<T | null>(null);
  const [deleteType, setDeleteType] = useState<
    'soft' | 'hard' | 'restore' | null
  >(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [approveDialogOpen, setApproveDialogOpen] = useState(false);
  const [rowToApprove, setRowToApprove] = useState<T | null>(null);
  const [isApproving, setIsApproving] = useState(false);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebouncedValue(search, searchDebounce);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(
    () => {
      const initial: VisibilityState = {};
      hide_columns.forEach(col => {
        initial[col] = false;
      });
      return initial;
    },
  );
  const [rowSelection, setRowSelection] = useState({});
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [filterValues, setFilterValues] = useState<Record<string, unknown>>(
    filterConfig?.values || {},
  );
  const [clientPage, setClientPage] = useState(0);
  const [clientPageSize, setClientPageSize] = useState(10);

  const renderCounterRef = useRef(0);
  renderCounterRef.current += 1;

  // Computed Values
  const activeFilterCount = useMemo(() => {
    if (!filterConfig) return 0;
    return Object.values(filterConfig.values).filter(
      v => v !== undefined && v !== '' && v !== null,
    ).length;
  }, [filterConfig]);

  // Server Search Effect
  useEffect(() => {
    if (
      paginationMode === 'server' &&
      onServerSearch &&
      debouncedSearch !== undefined
    ) {
      onServerSearch(debouncedSearch);
    }
  }, [debouncedSearch, paginationMode, onServerSearch]);

  // Filtered Data
  const filteredData = useMemo(() => {
    if (!data) return [];
    if (paginationMode === 'server') return data;
    if (!debouncedSearch) return data;

    return data.filter((item: T) => {
      return propColumns?.some(col => {
        const value = getNestedValue(item, col.accessor);
        if (value !== undefined && value !== null) {
          return String(value)
            .toLowerCase()
            .includes(debouncedSearch.toLowerCase());
        }
        return false;
      });
    });
  }, [data, debouncedSearch, propColumns, paginationMode]);

  // Row Action Handlers
  const handleUpdateRow = useCallback(
    (row: T, rowIndex?: number) => {
      if (onEditRow) {
        onEditRow(row);
        return;
      }
      const pk = getRowPrimaryKey(row, primaryKeyField, rowIndex);
      dispatch(setModalEdit(true));
      const pkNum = typeof pk === 'number' ? pk : Number(pk);
      dispatch(setPkid(isNaN(pkNum) ? pk : pkNum));
    },
    [dispatch, onEditRow, primaryKeyField],
  );

  const handleDeleteRow = useCallback((row: T) => {
    setRowToDelete(row);
    setDeleteType('soft');
    setDeleteDialogOpen(true);
  }, []);

  const handleHardDeleteRow = useCallback((row: T) => {
    setRowToDelete(row);
    setDeleteType('hard');
    setDeleteDialogOpen(true);
  }, []);

  const handleRestoreRow = useCallback((row: T) => {
    setRowToDelete(row);
    setDeleteType('restore');
    setDeleteDialogOpen(true);
  }, []);

  const handleApproveRow = useCallback((row: T) => {
    setRowToApprove(row);
    setApproveDialogOpen(true);
  }, []);

  const confirmDelete = async () => {
    if (!rowToDelete || !deleteType) return;

    setIsDeleting(true);
    try {
      const rowId = getRowPrimaryKey(rowToDelete);
      let response: ApiResponse<unknown> | undefined;

      if (deleteType === 'soft' && deleteFunc) {
        response = await deleteFunc(rowId);
      } else if (deleteType === 'hard' && hardDeleteFunc) {
        response = await hardDeleteFunc(rowId);
      } else if (deleteType === 'restore' && restoreFunc) {
        response = await restoreFunc(rowId);
      }

      // Check for backend error message in response
      if (
        response &&
        typeof response === 'object' &&
        'isSuccess' in response &&
        !response.isSuccess
      ) {
        toast.error(response.message || t('error_message') || 'Action failed');
      } else {
        toast.success(
          deleteType === 'restore'
            ? t('restored_success') || 'Data restored successfully'
            : t('deleted_success') || 'Data deleted successfully',
        );
        refetch?.();
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      const responseData = apiError?.response?.data as
        | { message?: string }
        | undefined;
      const errorMessage =
        apiError?.message ||
        responseData?.message ||
        t('error_message') ||
        'Something went wrong';
      toast.error(errorMessage);
    } finally {
      setIsDeleting(false);
      setDeleteDialogOpen(false);
      setRowToDelete(null);
      setDeleteType(null);
    }
  };

  const confirmApprove = async () => {
    if (!rowToApprove || !approveFunc) return;

    setIsApproving(true);
    try {
      const rowId = getRowPrimaryKey(rowToApprove);
      // approveFunc is unknown in the interface, so we cast it or call it safely
      const response = await (
        approveFunc as (id: RowId) => Promise<ApiResponse<unknown>>
      )(rowId);

      if (
        response &&
        typeof response === 'object' &&
        'isSuccess' in response &&
        !response.isSuccess
      ) {
        toast.error(response.message || t('error_message') || 'Action failed');
      } else {
        toast.success(t('approved_success') || 'Data approved successfully');
        refetch?.();
      }
    } catch (error: unknown) {
      const apiError = error as ApiError;
      const responseData = apiError?.response?.data as
        | { message?: string }
        | undefined;
      const errorMessage =
        apiError?.message ||
        responseData?.message ||
        t('error_message') ||
        'Something went wrong';
      toast.error(errorMessage);
    } finally {
      setIsApproving(false);
      setApproveDialogOpen(false);
      setRowToApprove(null);
    }
  };

  // Cell Renderer
  const renderCellContent = useCallback(
    (
      row: T,
      accessor: string,
      index: number,
      columnDef?: DataTableColumn<T>,
    ) => {
      const rowRecord = row as Record<string, unknown>;
      const isDeleted = Boolean(rowRecord?.is_deleted);

      // Custom render
      if (columnDef?.render) {
        return columnDef.render(row, index);
      }

      // Date columns
      if (accessor.includes('date')) {
        return formatDate(rowRecord[accessor] as string);
      }

      // Status columns
      if (accessor.includes('status') || accessor.includes('is_active')) {
        const status = WorkflowStatus.find(x => x.value == rowRecord[accessor]);
        if (status) {
          const variantMap: Record<
            string,
            | 'default'
            | 'success'
            | 'warning'
            | 'destructive'
            | 'info'
            | 'secondary'
          > = {
            green: 'success',
            yellow: 'warning',
            red: 'destructive',
            blue: 'info',
            gray: 'secondary',
          };
          return (
            <Badge variant={variantMap[status.color] || 'default'}>
              {status.label}
            </Badge>
          );
        }
      }

      // Numeric columns
      const numericFields = [
        'price',
        'amount',
        'cost',
        'total',
        'balance',
        'quantity',
        'fee',
        'value',
      ];
      if (numericFields.some(field => accessor.includes(field))) {
        return (
          <div className='text-left font-mono'>
            {formatNumber(rowRecord[accessor] as string)}
          </div>
        );
      }

      // Action column
      if (accessor === 'action') {
        const rowId = getRowPrimaryKey(row, primaryKeyField, index);
        return (
          <div className='flex items-center justify-center'>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant='ghost' size='icon' className='h-8 w-8'>
                  <MoreHorizontal className='h-4 w-4' />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align={isRtl ? 'start' : 'end'}>
                <DropdownMenuLabel>
                  {t('actions') || 'Actions'}
                </DropdownMenuLabel>
                <DropdownMenuSeparator />

                {!isDeleted && action?.includes('U') && (
                  <DropdownMenuItem onClick={() => handleUpdateRow(row, index)}>
                    <Edit className='mr-2 h-4 w-4 text-blue-600' />
                    {t('edit') || 'Edit'}
                  </DropdownMenuItem>
                )}

                {!isDeleted && action?.includes('A') && (
                  <DropdownMenuItem
                    onClick={() => handleApproveRow(row)}
                    className='text-green-600 focus:text-green-600 font-medium'
                  >
                    <Check className='mr-2 h-4 w-4' />
                    {t('approve') || 'Approve'}
                  </DropdownMenuItem>
                )}

                {!isDeleted && action?.includes('R') && detailPath && (
                  <DropdownMenuItem asChild>
                    <Link href={`${detailPath}/${rowId}`}>
                      <Eye className='mr-2 h-4 w-4 text-yellow-600' />
                      {t('view') || 'View'}
                    </Link>
                  </DropdownMenuItem>
                )}

                {!isDeleted && action?.includes('D') && (
                  <DropdownMenuItem
                    onClick={() => handleDeleteRow(row)}
                    className='text-red-600 focus:text-red-600'
                  >
                    <Trash2 className='mr-2 h-4 w-4' />
                    {t('delete') || 'Delete'}
                  </DropdownMenuItem>
                )}

                {isDeleted && (
                  <>
                    <DropdownMenuItem onClick={() => handleRestoreRow(row)}>
                      <RotateCcw className='mr-2 h-4 w-4 text-green-600' />
                      {t('restore') || 'Restore'}
                    </DropdownMenuItem>
                    <DropdownMenuItem
                      onClick={() => handleHardDeleteRow(row)}
                      className='text-red-600 focus:text-red-600'
                    >
                      <Trash2 className='mr-2 h-4 w-4' />
                      {t('hard_delete') || 'Hard Delete'}
                    </DropdownMenuItem>
                  </>
                )}

                {action?.includes('X') && !isDeleted && handleDownloadRow && (
                  <DropdownMenuItem onClick={() => handleDownloadRow(rowId)}>
                    <Download className='mr-2 h-4 w-4 text-green-600' />
                    {t('download') || 'Download'}
                  </DropdownMenuItem>
                )}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        );
      }

      // Default
      const value = getNestedValue(row, accessor);
      return value !== undefined && value !== null ? String(value) : '-';
    },
    [
      action,
      detailPath,
      handleDeleteRow,
      handleDownloadRow,
      handleHardDeleteRow,
      handleRestoreRow,
      handleApproveRow,
      handleUpdateRow,
      isRtl,
      primaryKeyField,
      t,
    ],
  );

  // Build Table Columns
  const tableColumns = useMemo((): ColumnDef<T>[] => {
    const cols: ColumnDef<T>[] = [];

    if (enableRowSelection) {
      cols.push({
        id: 'select',
        header: ({ table }) => (
          <Checkbox
            checked={
              table.getIsAllPageRowsSelected() ||
              (table.getIsSomePageRowsSelected() && 'indeterminate')
            }
            onCheckedChange={value => table.toggleAllPageRowsSelected(!!value)}
            aria-label='Select all'
          />
        ),
        cell: ({ row }) => (
          <Checkbox
            checked={row.getIsSelected()}
            onCheckedChange={value => row.toggleSelected(!!value)}
            aria-label='Select row'
          />
        ),
        enableSorting: false,
        enableHiding: false,
      });
    }

    propColumns?.forEach(col => {
      cols.push({
        id: col.accessor,
        accessorFn: row => getNestedValue(row, col.accessor),
        header: ({ column }) => {
          if (col.sortable === false) {
            return <span className='font-semibold'>{col.title}</span>;
          }
          return (
            <Button
              variant='ghost'
              size='sm'
              className='-ml-3 h-8 font-semibold text-[var(--font-teks-standar)] hover:bg-[var(--add-save-button)]/5 hover:text-[var(--font-teks-tebal)]'
              onClick={() =>
                column.toggleSorting(column.getIsSorted() === 'asc')
              }
            >
              {col.title}
              <ArrowUpDown className='ml-2 h-4 w-4' />
            </Button>
          );
        },
        cell: ({ row, table }) => {
          const rowIndex = table.getSortedRowModel().rows.indexOf(row);
          return renderCellContent(row.original, col.accessor, rowIndex, col);
        },
        enableSorting: col.sortable !== false,
        enableHiding: true,
        meta: { title: col.title, sticky: col.sticky },
      });
    });

    return cols;
  }, [propColumns, enableRowSelection, renderCellContent]);

  // Table Instance
  const table = useReactTable({
    data: filteredData,
    columns: tableColumns,
    state: {
      sorting:
        paginationMode === 'server' && serverSortBy
          ? [{ id: serverSortBy, desc: serverSortOrder === 'desc' }]
          : sorting,
      columnFilters,
      columnVisibility,
      rowSelection: propRowSelection ?? rowSelection,
      pagination:
        paginationMode === 'server'
          ? { pageIndex: (serverPage ?? 1) - 1, pageSize: serverPageSize ?? 10 }
          : { pageIndex: clientPage, pageSize: clientPageSize },
    },
    onSortingChange: updater => {
      const newSorting =
        typeof updater === 'function' ? updater(sorting) : updater;
      setSorting(newSorting);
      if (
        paginationMode === 'server' &&
        onServerSortChange &&
        newSorting.length > 0
      ) {
        onServerSortChange(
          newSorting[0].id,
          newSorting[0].desc ? 'desc' : 'asc',
        );
      }
    },
    onColumnFiltersChange: setColumnFilters,
    onColumnVisibilityChange: setColumnVisibility,
    onRowSelectionChange: updater => {
      const effectiveSelection = propRowSelection ?? rowSelection;
      const newSelection =
        typeof updater === 'function' ? updater(effectiveSelection) : updater;
      setRowSelection(newSelection);
      if (onRowSelectionChange) {
        const selectedRows = Object.keys(newSelection)
          .filter(key => newSelection[key as keyof typeof newSelection])
          .map(key =>
            filteredData.find(
              (row, index) =>
                String(getRowPrimaryKey(row, primaryKeyField, index)) === key,
            ),
          )
          .filter((row): row is T => row !== undefined);
        onRowSelectionChange(selectedRows);
      }
    },
    onPaginationChange: updater => {
      if (paginationMode === 'server') {
        const newPagination =
          typeof updater === 'function'
            ? updater({
                pageIndex: (serverPage ?? 1) - 1,
                pageSize: serverPageSize ?? 10,
              })
            : updater;
        onServerPageChange?.(newPagination.pageIndex + 1);
        if (newPagination.pageSize !== serverPageSize) {
          onServerPageSizeChange?.(newPagination.pageSize);
        }
      } else {
        const newPagination =
          typeof updater === 'function'
            ? updater({ pageIndex: clientPage, pageSize: clientPageSize })
            : updater;
        setClientPage(newPagination.pageIndex);
        setClientPageSize(newPagination.pageSize);
      }
    },
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    manualPagination: paginationMode === 'server',
    pageCount:
      paginationMode === 'server'
        ? meta
          ? meta.total_pages
          : Math.ceil((serverTotalRecords ?? 0) / (serverPageSize ?? 10))
        : undefined,
    getRowId: (row, index) =>
      String(getRowPrimaryKey(row, primaryKeyField, index)),
  });

  // Toggleable Columns
  const toggleableColumns = useMemo(() => {
    return table
      .getAllColumns()
      .filter(column => column.getCanHide())
      .map(column => ({
        id: column.id,
        title:
          (column.columnDef.meta as { title?: string })?.title || column.id,
        getIsVisible: () => column.getIsVisible(),
        toggleVisibility: (value: boolean) => column.toggleVisibility(value),
      }));
  }, [table]);

  // Print Handler
  const defaultPrintHandler = useCallback(() => {
    const now = new Date().toLocaleString('id-ID');
    const printTitle = printConfig?.title || title;
    const printSubtitle = printConfig?.subtitle || '';
    const companyName = printConfig?.companyName || '';
    const orientation = printConfig?.orientation || 'landscape';
    const excludeCols = new Set(
      printConfig?.excludeColumns || ['action', 'select'],
    );

    const printableCols =
      propColumns?.filter(c => !excludeCols.has(c.accessor)) || [];
    const printData = filteredData;

    const thead = `<thead><tr>${printableCols
      .map(
        col =>
          `<th style="padding:10px 12px;text-align:left;font-weight:600;font-size:11px;color:#44403c;background:#f5f5f4;border-bottom:2px solid #e7e5e4;text-transform:uppercase;letter-spacing:0.5px;">${col.title}</th>`,
      )
      .join('')}</tr></thead>`;

    const tbody = `<tbody>${printData
      .map(
        (row, idx) =>
          `<tr style="background:${idx % 2 === 0 ? '#ffffff' : '#fafaf9'};">${printableCols
            .map(col => {
              const val = getNestedValue(row, col.accessor);
              const displayVal =
                val !== undefined && val !== null ? String(val) : '-';
              return `<td style="padding:8px 12px;border-bottom:1px solid #e7e5e4;font-size:12px;color:#44403c;">${displayVal}</td>`;
            })
            .join('')}</tr>`,
      )
      .join('')}${
      printData.length === 0
        ? `<tr><td colspan="${printableCols.length}" style="text-align:center;padding:32px;color:#78716c;font-style:italic;">No data available</td></tr>`
        : ''
    }</tbody>`;

    const html = `<!DOCTYPE html><html><head><title>${printTitle}</title><meta charset="utf-8"/>
      <style>
        @page { size: A4 ${orientation}; margin: 16mm; }
        * { box-sizing: border-box; margin: 0; padding: 0; }
        html, body { font-family: 'Nunito', system-ui, sans-serif; font-size: 12px; color: #44403c; background: #fff; }
        .header { margin-bottom: 20px; padding-bottom: 16px; border-bottom: 2px solid #ea580c; }
        .company-name { font-size: 18px; font-weight: 700; color: #0c0a09; margin-bottom: 4px; }
        .report-title { font-size: 14px; font-weight: 600; color: #44403c; }
        .report-subtitle { font-size: 11px; color: #78716c; margin-top: 4px; }
        .meta { font-size: 10px; color: #78716c; margin-top: 12px; display: flex; gap: 16px; flex-wrap: wrap; }
        .meta span { background: #f5f5f4; padding: 4px 8px; border-radius: 4px; }
        table { width: 100%; border-collapse: collapse; margin-top: 16px; border-radius: 8px; overflow: hidden; box-shadow: 0 1px 3px rgba(0,0,0,0.08); }
        tbody tr { break-inside: avoid; }
        .footer { margin-top: 24px; padding-top: 16px; border-top: 1px solid #e7e5e4; font-size: 10px; color: #a8a29e; }
        @media print { .no-print { display: none !important; } }
      </style>
    </head><body>
      <div class="header">
        ${companyName ? `<div class="company-name">${companyName}</div>` : ''}
        <div class="report-title">${printTitle}</div>
        ${printSubtitle ? `<div class="report-subtitle">${printSubtitle}</div>` : ''}
        <div class="meta">
          <span>Generated: ${now}</span>
          <span>Total Records: ${printData.length}</span>
        </div>
      </div>
      <main><table>${thead}${tbody}</table></main>
      <div class="footer">Printed from ERP System</div>
      <script>window.addEventListener('load', () => { setTimeout(() => { window.print(); }, 50); });</script>
    </body></html>`;

    const win = window.open('', '_blank');
    if (win) {
      win.document.open();
      win.document.write(html);
      win.document.close();
      win.focus();
    }
  }, [title, printConfig, propColumns, filteredData]);

  // Toolbar Buttons
  const defaultToolbarButtons: ToolbarButtonConfig[] = useMemo(
    () => [
      {
        label: t('create') || 'Create',
        icon: <File className='h-4 w-4' />,
        onClick: onCreate || noop,
        show: !!onCreate,
        key: 'create',
      },
      {
        label: t('bulk_insert') || 'Bulk Insert',
        icon: <File className='h-4 w-4' />,
        onClick: onBulkInsert || noop,
        show: !!onBulkInsert,
        key: 'bulk-insert',
      },
      {
        label: 'CSV',
        icon: <File className='h-4 w-4' />,
        onClick: onBulkCsvInsert || noop,
        show: !!onBulkCsvInsert,
        key: 'bulk-insert-csv',
      },
      {
        label: 'TXT',
        icon: <File className='h-4 w-4' />,
        onClick: onBulkTxtInsert || noop,
        show: !!onBulkTxtInsert,
        key: 'bulk-insert-txt',
      },
      {
        label: t('export_csv') || 'Export CSV',
        icon: <Download className='h-4 w-4' />,
        onClick: exportCSV || noop,
        show: !!exportCSV,
        disabled: isLoading,
        key: 'export-csv',
      },
      {
        label: t('export_txt') || 'Export TXT',
        icon: <Download className='h-4 w-4' />,
        onClick: exportTXT || noop,
        show: !!exportTXT,
        disabled: isLoading,
        key: 'export-txt',
      },
      {
        label: t('export_excel') || 'Excel',
        icon: <Download className='h-4 w-4' />,
        onClick: exportExcel || noop,
        show: !!exportExcel,
        disabled: isLoading,
        key: 'export-excel',
      },
      {
        label: t('print') || 'Print',
        icon: <Printer className='h-4 w-4' />,
        onClick: onPrint || defaultPrintHandler,
        show: !!onPrint || !!printConfig,
        disabled: isLoading,
        key: 'print',
      },
    ],
    [
      t,
      onCreate,
      onBulkInsert,
      onBulkCsvInsert,
      onBulkTxtInsert,
      exportCSV,
      exportTXT,
      exportExcel,
      onPrint,
      printConfig,
      isLoading,
      defaultPrintHandler,
    ],
  );

  const toolbarToRender = useMemo(() => {
    const processedDefaults = defaultToolbarButtons
      .map(defBtn => {
        const override = toolbarButtons?.find(btn => btn.key === defBtn.key);
        return {
          ...defBtn,
          ...override,
          show: override?.show !== undefined ? override.show : defBtn.show,
        };
      })
      .filter(btn => btn.show);

    if (!toolbarButtons) return processedDefaults;

    const defaultKeys = new Set(defaultToolbarButtons.map(b => b.key));
    const customButtons = toolbarButtons.filter(
      btn => btn.key && !defaultKeys.has(btn.key),
    );

    return [...processedDefaults, ...(customButtons as ToolbarButtonConfig[])];
  }, [defaultToolbarButtons, toolbarButtons]);

  const skeletonRows = useMemo(() => {
    return Array.from({ length: clientPageSize }).map((_, index) => ({
      id: `skeleton-${index}`,
    }));
  }, [clientPageSize]);

  // Render
  return (
    <div className='inline-grid w-full rounded-xl border border-[var(--garis-tabel-stroke-button)] bg-[var(--color-background-panel)] shadow-sm'>
      {/* Header */}
      <div className='flex flex-col gap-4 border-b border-[var(--garis-tabel-stroke-button)] p-5'>
        <div className='flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between'>
          {title && (
            <h2 className='text-xl font-bold text-[var(--font-teks-tebal)]'>
              {title}
            </h2>
          )}
          <DataTableToolbar
            searchValue={search}
            onSearchChange={setSearch}
            searchPlaceholder={searchPlaceholder}
            disableSearch={disableSearch}
            columns={toggleableColumns}
            disableColumnToggle={disableColumnToggle}
            filterConfig={filterConfig}
            activeFilterCount={activeFilterCount}
            onFilterClick={() => setShowFilterModal(true)}
            toolbarButtons={toolbarToRender}
            leftSection={leftSection}
            rightSection={rightSection}
            sectionOrder={sectionOrder}
            isRtl={isRtl}
            t={t}
          />
        </div>
      </div>

      {/* Table */}
      <div
        ref={tableRef}
        className='w-full overflow-x-auto'
        style={{ minHeight: isLoading ? minHeight : undefined }}
      >
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map(headerGroup => (
              <TableRow
                key={headerGroup.id}
                className='border-b border-[var(--garis-tabel-stroke-button)] bg-[var(--background-tabel)] text-xs font-semibold capitalize tracking-wider text-[var(--font-teks-tipis)] hover:bg-[var(--background-tabel)]'
              >
                {headerGroup.headers.map(header => {
                  const isSticky =
                    (header.column.columnDef.meta as { sticky?: string })
                      ?.sticky === 'right';
                  return (
                    <TableHead
                      key={header.id}
                      className={`px-4 py-3 text-[var(--font-teks-standar)] font-bold ${
                        isSticky
                          ? 'sticky right-0 z-20 bg-[var(--background-tabel)] shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.1)]'
                          : ''
                      }`}
                    >
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {isLoading ? (
              skeletonRows.map(row => (
                <TableRow
                  key={row.id}
                  className='border-b border-[var(--garis-tabel-stroke-button)]/50'
                >
                  {tableColumns.map((_, idx) => (
                    <TableCell key={`${row.id}-${idx}`} className='px-4 py-3'>
                      <Skeleton className='h-5 w-4/5 bg-[var(--garis-tabel-stroke-button)]/30' />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map(row => {
                const original = row.original as Record<string, unknown>;
                const isDeleted =
                  Boolean(original.is_deleted) ||
                  Boolean(original.deleted_at) ||
                  Boolean(original.isDeleted) ||
                  Boolean(original.deletedAt);
                return (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() && 'selected'}
                    className={`border-b border-[var(--garis-tabel-stroke-button)]/50 transition-colors hover:bg-[var(--background-tabel)] ${
                      isDeleted ? 'bg-red-50/80 dark:bg-red-900/10' : ''
                    } ${striped ? 'even:bg-[var(--background-tabel)]' : ''} ${
                      row.getIsSelected()
                        ? 'bg-[var(--add-save-button)]/5 shadow-[inset_3px_0_0_0_var(--add-save-button)]'
                        : ''
                    } ${rowClassName ? rowClassName(row.original) : ''}`}
                  >
                    {row.getVisibleCells().map(cell => {
                      const isSticky =
                        (cell.column.columnDef.meta as { sticky?: string })
                          ?.sticky === 'right';
                      return (
                        <TableCell
                          key={cell.id}
                          className={`px-4 py-3 text-sm text-[var(--font-teks-tebal)] ${
                            isSticky
                              ? 'sticky right-0 z-10 bg-[var(--color-background-panel)] shadow-[-2px_0_5px_-2px_rgba(0,0,0,0.1)]'
                              : ''
                          }`}
                        >
                          {flexRender(
                            cell.column.columnDef.cell,
                            cell.getContext(),
                          )}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={tableColumns.length}
                  className='h-24 text-center text-[var(--font-teks-tipis)]'
                >
                  {t('no_records') || 'No records found'}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination */}
      {!disablePagination && (
        <div className='border-t border-[var(--garis-tabel-stroke-button)]'>
          <DataTablePagination table={table} t={t} meta={meta} />
        </div>
      )}

      {/* Filter Modal */}
      <FilterModal
        open={showFilterModal}
        onOpenChange={setShowFilterModal}
        filterConfig={filterConfig}
        filterValues={filterValues}
        setFilterValues={setFilterValues}
        t={t}
      />
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {deleteType === 'hard'
                ? t('confirm_hard_delete') || 'Permanently Delete?'
                : deleteType === 'restore'
                  ? t('confirm_restore') || 'Restore Data?'
                  : t('confirm_delete') || 'Are you sure?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deleteType === 'hard'
                ? t('hard_delete_warning') ||
                  'This action cannot be undone. This will permanently delete the data.'
                : deleteType === 'restore'
                  ? t('restore_info') ||
                    'This will restore the data to active state.'
                  : t('delete_warning') ||
                    'This action will move the data to trash.'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting} className='border border-[var(--garis-tabel-stroke-button)]'>
              {t('cancel') || 'Cancel'}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={e => {
                e.preventDefault();
                confirmDelete();
              }}
              disabled={isDeleting}
              className={
                deleteType === 'restore'
                  ? 'bg-[var(--true-bool)] hover:brightness-110 text-white'
                  : 'bg-[var(--hapus-button-pos)] hover:brightness-110 text-white'
              }
            >
              {isDeleting
                ? t('processing') || 'Processing...'
                : deleteType === 'hard'
                  ? t('yes_hard_delete') || 'Yes, Delete Permanently'
                  : deleteType === 'restore'
                    ? t('yes_restore') || 'Yes, Restore'
                    : t('yes_delete') || 'Yes, Delete'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog open={approveDialogOpen} onOpenChange={setApproveDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {t('confirm_approve') || 'Approve this Data?'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {t('approve_warning') ||
                'Once approved, this action might trigger further processes (e.g., GL Journal Creation).'}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isApproving} className='border border-[var(--garis-tabel-stroke-button)]'>
              {t('cancel') || 'Cancel'}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={e => {
                e.preventDefault();
                confirmApprove();
              }}
              disabled={isApproving}
              className='bg-[var(--true-bool)] hover:brightness-110 text-white'
            >
              {isApproving
                ? t('processing') || 'Processing...'
                : t('yes_approve') || 'Yes, Approve'}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default RenderDataTable;
