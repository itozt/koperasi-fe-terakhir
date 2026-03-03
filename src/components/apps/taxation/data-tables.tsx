import { Menu, Transition } from '@headlessui/react';
import sortBy from 'lodash/sortBy';
import {
  Check as IconChecks,
  ChevronDown as IconCaretDown,
  Download as IconDownload,
  Edit as IconEdit,
  Eye as IconEye,
  FileText as IconFile,
  Printer as IconPrinter,
  Trash2 as IconTrashLines,
} from 'lucide-react';
import { DataTable, DataTableSortStatus } from 'mantine-datatable';
import Link from 'next/link';
import {
  Fragment,
  ReactNode,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { useDispatch, useSelector } from 'react-redux';
import { Tooltip } from 'react-tooltip';
import Swal from 'sweetalert2';

import Dropdown from '@/components/dropdown';
import Skeleton from '@/components/Skeleton';

import { IRootState } from '@/store';
import { setModalEdit, setPkid } from '@/store/themeConfigSlice';

import { WorkflowStatus } from '@/helpers/utils/global/listStatus';

export interface LegacyMyData {
  [key: string]: unknown;
}

export interface MyData {
  [key: string]: string | number | boolean | undefined;
}

type CompatibleMyData = MyData | LegacyMyData;

export type RowId = string | number;

interface DataTableColumn<T extends CompatibleMyData> {
  accessor: string;
  title: string;
  sortable?: boolean;
  hidden?: boolean;
  render?: (record: T, index: number) => React.ReactNode;
}

interface ToolbarButtonConfig {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  show?: boolean;
  className?: string;
  disabled?: boolean;
  key: string;
}

type DeleteFuncType<T> = (row: T) => void | Promise<void>;
type HardDeleteFuncType<T> = (row: T) => void | Promise<void>;
type RestoreFuncType<T> = (row: T) => void | Promise<void>;

interface IProps<T extends CompatibleMyData> {
  title: string;
  data?: T[];
  columns?: DataTableColumn<T>[];
  isLoading?: boolean;
  deleteFunc?: DeleteFuncType<T>;
  hardDeleteFunc?: HardDeleteFuncType<T>;
  restoreFunc?: RestoreFuncType<T>;
  approveFunc?: (row: T) => void | Promise<void>;
  detailPath?: string;
  refetch?: () => void;
  hide_columns?: string[];
  action?: string;
  exportCSV?: () => void;
  exportTXT?: () => void;
  exportExcel?: () => void;
  onPrint?: () => void;
  onBulkInsert?: () => void;
  onBulkCsvInsert?: () => void;
  onBulkTxtInsert?: () => void;
  handleDownloadRow?: (row: T) => void;
  onEditRow?: (data: T) => void;
  primaryKeyField?: string;
  toolbarButtons?: Partial<ToolbarButtonConfig>[];
  onCreate?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  sectionOrder?: Array<
    'leftSection' | 'toolbar' | 'columns' | 'search' | 'rightSection'
  >;
}

function useThemeConfig() {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const isDark = useSelector(
    (state: IRootState) =>
      state.themeConfig.theme === 'dark' || state.themeConfig.isDarkMode,
  );
  return { isRtl, isDark };
}

function useTablePagination<T>(
  data: T[] = [],
  pageSizeOptions = [10, 20, 30, 50, 100],
) {
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(pageSizeOptions[0]);
  const [initialRecords, setInitialRecords] = useState<T[]>(data);

  useEffect(() => {
    setInitialRecords(data);
  }, [data]);

  useEffect(() => {
    setPage(1);
  }, [pageSize]);

  return {
    page,
    setPage,
    pageSize,
    setPageSize,
    initialRecords,
    setInitialRecords,
  };
}

function useTableSkeleton<T extends CompatibleMyData>(
  isLoading: boolean,
  columns: DataTableColumn<T>[] | undefined,
  pageSize: number,
  primaryKeyField?: string,
) {
  const generateSkeletonData = useCallback((): T[] => {
    return Array(pageSize)
      .fill(0)
      .map((_, index) => {
        const skeletonItem: CompatibleMyData = {};
        const pkField = primaryKeyField ?? 'id';
        skeletonItem[pkField] = `skeleton-${index}`;
        columns?.forEach(col => {
          if (col.accessor !== pkField) {
            skeletonItem[col.accessor] = undefined;
          }
        });
        return skeletonItem as T;
      });
  }, [pageSize, columns, primaryKeyField]);

  return isLoading ? generateSkeletonData() : undefined;
}

function getRowPrimaryKey<T extends CompatibleMyData>(
  row: T,
  primaryKeyField?: string,
): string | number {
  if (primaryKeyField && row[primaryKeyField] !== undefined)
    return row[primaryKeyField] as string | number;
  if ('id' in row && row.id !== undefined) return row.id as string | number;
  if ('code' in row && row.code !== undefined)
    return row.code as string | number;
  if ('pkid' in row && row.pkid !== undefined)
    return row.pkid as string | number;
  const entry = Object.entries(row).find(
    ([, v]) => typeof v === 'string' || typeof v === 'number',
  );
  return entry ? (entry[1] as string | number) : '';
}

const noop = () => undefined;

const RenderDataTableTaxation = <T extends CompatibleMyData>({
  title,
  data,
  columns,
  isLoading,
  deleteFunc,
  hardDeleteFunc,
  restoreFunc,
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
    'search',
    'rightSection',
  ],
}: IProps<T>) => {
  const dispatch = useDispatch();
  const { isRtl, isDark } = useThemeConfig();

  const [hasInitialFetch, setHasInitialFetch] = useState(false);
  useEffect(() => {
    if (refetch && !hasInitialFetch) {
      refetch();
      setHasInitialFetch(true);
    }
  }, [refetch, hasInitialFetch]);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      if (isDark) {
        document.documentElement.style.setProperty(
          '--skeleton-start-color',
          '#3a3f48',
        );
        document.documentElement.style.setProperty(
          '--skeleton-middle-color',
          '#4a4f58',
        );
        document.documentElement.style.setProperty(
          '--skeleton-end-color',
          '#3a3f48',
        );
      } else {
        document.documentElement.style.setProperty(
          '--skeleton-start-color',
          '#e2e8f0',
        );
        document.documentElement.style.setProperty(
          '--skeleton-middle-color',
          '#f1f5f9',
        );
        document.documentElement.style.setProperty(
          '--skeleton-end-color',
          '#e2e8f0',
        );
      }
    }
  }, [isDark]);

  const PAGE_SIZES = [10, 20, 30, 50, 100];
  const {
    page,
    setPage,
    pageSize,
    setPageSize,
    initialRecords,
    setInitialRecords,
  } = useTablePagination<T>(data, PAGE_SIZES);
  const [search, setSearch] = useState('');
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: primaryKeyField ?? 'id',
    direction: 'asc',
  });

  const [hideCols, setHideCols] = useState<string[]>(hide_columns);

  const darkSwal = useMemo(
    () =>
      Swal.mixin({
        background: '#1e293b',
        color: '#e2e8f0',
      }),
    [],
  );
  const lightSwal = useMemo(
    () =>
      Swal.mixin({
        background: '#fff',
        color: '#000',
      }),
    [],
  );

  const skeletonData = useTableSkeleton(
    Boolean(isLoading),
    columns,
    pageSize,
    primaryKeyField,
  );

  useEffect(() => {
    if (data && columns) {
      setInitialRecords(
        data.filter((item: T) => {
          return columns?.some(col => {
            const columnValue = item[col.accessor];
            if (columnValue !== undefined && columnValue !== null) {
              return columnValue
                .toString()
                .toLowerCase()
                .includes(search.toLowerCase());
            }
            return false;
          });
        }),
      );
    }
  }, [search, data, columns, setInitialRecords]);

  useEffect(() => {
    setPage(1);
  }, [pageSize, setPage]);

  const showHideColumns = (col: string) => {
    setHideCols(prevCols =>
      prevCols.includes(col)
        ? prevCols.filter(d => d !== col)
        : [...prevCols, col],
    );
  };

  const formatDate = (date: string) => {
    if (date) {
      date = date.split('T')[0];
      const dt = new Date(date);
      const month =
        dt.getMonth() + 1 < 10 ? '0' + (dt.getMonth() + 1) : dt.getMonth() + 1;
      const day = dt.getDate() < 10 ? '0' + dt.getDate() : dt.getDate();
      return day + '/' + month + '/' + dt.getFullYear();
    }
    return '';
  };

  const sortedAndPaginatedRecords = useMemo(() => {
    if (isLoading) return skeletonData ?? [];
    const sortedData = sortBy(initialRecords, [sortStatus.columnAccessor]);
    if (sortStatus.direction === 'desc') sortedData.reverse();
    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    return sortedData.slice(from, to);
  }, [initialRecords, sortStatus, page, pageSize, isLoading, skeletonData]);

  const getNestedValue = (obj: T, accessor: string) => {
    const keys = accessor.split(/[[\].]+/).filter(Boolean);
    return keys.reduce((acc: unknown, key: string) => {
      if (acc && typeof acc === 'object' && key in acc) {
        return (acc as CompatibleMyData)[key];
      }
      return undefined;
    }, obj);
  };

  const handleUpdateRow = (row: T) => {
    if (onEditRow) {
      onEditRow(row);
      return;
    }
    const pk = getRowPrimaryKey(row, primaryKeyField);
    dispatch(setModalEdit(true));
    const pkNum = typeof pk === 'number' ? pk : Number(pk);
    dispatch(setPkid(isNaN(pkNum) ? pk : pkNum));
  };

  const handleDeleteRow = (row: T) => {
    const currentSwal = isDark ? darkSwal : lightSwal;
    currentSwal
      .fire({
        title: 'Are you sure to delete?',
        text: 'You will not be able to revert this!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Delete it!',
        cancelButtonText: 'No, cancel!',
      })
      .then(async result => {
        if (result.isConfirmed && typeof deleteFunc === 'function') {
          try {
            await deleteFunc(row);
            currentSwal
              .fire({
                title: 'Deleted!',
                text: 'Your data has been deleted (soft).',
                icon: 'success',
              })
              .then(() => {
                refetch?.();
              });
          } catch {
            currentSwal.fire({
              title: 'Error!',
              text: 'Something went wrong',
              icon: 'error',
            });
          }
        }
      });
  };

  const handleHardDeleteRow = (row: T) => {
    const currentSwal = isDark ? darkSwal : lightSwal;
    currentSwal
      .fire({
        title: 'Are you sure to permanently delete?',
        text: 'This action cannot be undone and will permanently remove the data!',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, Hard Delete!',
        cancelButtonText: 'No, cancel!',
      })
      .then(async result => {
        if (result.isConfirmed && typeof hardDeleteFunc === 'function') {
          try {
            await hardDeleteFunc(row);
            currentSwal
              .fire({
                title: 'Hard Deleted!',
                text: 'Your data has been permanently deleted.',
                icon: 'success',
              })
              .then(() => {
                refetch?.();
              });
          } catch {
            currentSwal.fire({
              title: 'Error!',
              text: 'Something went wrong',
              icon: 'error',
            });
          }
        }
      });
  };

  const handleRestoreRow = (row: T) => {
    const currentSwal = isDark ? darkSwal : lightSwal;
    currentSwal
      .fire({
        title: 'Restore this data?',
        text: 'The data will be restored to active state.',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Yes, Restore!',
        cancelButtonText: 'No, cancel!',
      })
      .then(async result => {
        if (result.isConfirmed && typeof restoreFunc === 'function') {
          try {
            await restoreFunc(row);
            currentSwal
              .fire({
                title: 'Restored!',
                text: 'Your data has been restored.',
                icon: 'success',
              })
              .then(() => {
                refetch?.();
              });
          } catch {
            currentSwal.fire({
              title: 'Error!',
              text: 'Something went wrong',
              icon: 'error',
            });
          }
        }
      });
  };

  const defaultToolbarButtons: ToolbarButtonConfig[] = [
    {
      label: 'Create',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: onCreate || noop,
      show: true,
      className: 'btn btn-primary btn-sm m-1',
      key: 'create',
    },
    {
      label: 'Bulk Insert',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: onBulkInsert || noop,
      show: true,
      className: 'btn btn-dark btn-sm m-1',
      key: 'bulk-insert',
    },
    {
      label: 'Bulk Insert CSV',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: onBulkCsvInsert || noop,
      show: !!onBulkCsvInsert,
      className: 'btn btn-primary btn-sm m-1',
      key: 'bulk-insert-csv',
    },
    {
      label: 'Bulk Insert TXT',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: onBulkTxtInsert || noop,
      show: !!onBulkTxtInsert,
      className: 'btn btn-info btn-sm m-1',
      key: 'bulk-insert-txt',
    },
    {
      label: 'Export CSV',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: exportCSV || noop,
      show: true,
      className: 'btn btn-success btn-sm m-1',
      key: 'export-csv',
      disabled: isLoading,
    },
    {
      label: 'Export TXT',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: exportTXT || noop,
      show: true,
      className: 'btn btn-info btn-sm m-1',
      key: 'export-txt',
      disabled: isLoading,
    },
    {
      label: 'Export Excel',
      icon: <IconFile className='h-5 w-5 ltr:mr-2 rtl:ml-2' />,
      onClick: exportExcel || noop,
      show: !!exportExcel,
      className: 'btn btn-warning btn-sm m-1',
      key: 'export-excel',
      disabled: isLoading,
    },
    {
      label: 'Print',
      icon: <IconPrinter className='ltr:mr-2 rtl:ml-2' />,
      onClick: onPrint || (() => window.print()),
      show: true,
      className: 'btn btn-outline-secondary btn-sm m-1',
      key: 'print',
      disabled: isLoading,
    },
  ];

  const toolbarToRender: ToolbarButtonConfig[] = toolbarButtons
    ? defaultToolbarButtons
        .map(defBtn => {
          const override = toolbarButtons.find(btn => btn.key === defBtn.key);
          return {
            ...defBtn,
            ...override,
            show:
              override && override.show !== undefined
                ? override.show
                : defBtn.show,
          };
        })
        .filter(btn => btn.show !== false)
    : defaultToolbarButtons.filter(btn => btn.show);

  const renderToolbarSections = () => {
    return (
      <div className='flex items-center gap-5 ltr:ml-auto rtl:mr-auto'>
        {sectionOrder.map(section => {
          switch (section) {
            case 'leftSection':
              return leftSection ? (
                <div key='leftSection' className='mr-2 flex-shrink-0'>
                  {leftSection}
                </div>
              ) : null;
            case 'toolbar':
              return (
                <div key='toolbar' className='flex flex-wrap items-center'>
                  {toolbarToRender.map(btn => (
                    <button
                      type='button'
                      key={btn.key}
                      className={btn.className}
                      onClick={btn.onClick}
                      disabled={btn.disabled}
                    >
                      {btn.icon}
                      {btn.label}
                    </button>
                  ))}
                </div>
              );
            case 'columns':
              return (
                <div
                  key='columns'
                  className='z-10 flex flex-col gap-5 md:flex-row md:items-center'
                >
                  <div className='dropdown'>
                    <Dropdown
                      placement={`${isRtl ? 'bottom-end' : 'bottom-start'}`}
                      btnClassName='!flex items-center border font-semibold border-white-light dark:border-gray-700 rounded-md px-4 py-2 text-sm dark:bg-gray-800 dark:text-white-dark'
                      button={
                        <>
                          <span className='ltr:mr-1 rtl:ml-1'>Columns</span>
                          <IconCaretDown className='h-5 w-5' />
                        </>
                      }
                    >
                      <ul className='!min-w-[140px] dark:bg-gray-800 dark:text-gray-200 dark:border-gray-700'>
                        {columns?.map(col => {
                          return (
                            <li
                              key={col.accessor}
                              className='flex flex-col'
                              onClick={e => {
                                e.stopPropagation();
                              }}
                            >
                              <div className='flex items-center px-4 py-1'>
                                <label className='mb-0 cursor-pointer'>
                                  <input
                                    type='checkbox'
                                    checked={!hideCols.includes(col.accessor)}
                                    className='form-checkbox'
                                    defaultValue={String(col?.accessor)}
                                    onChange={() => {
                                      showHideColumns(col.accessor);
                                    }}
                                  />
                                  <span className='ltr:ml-2 rtl:mr-2'>
                                    {col.title}
                                  </span>
                                </label>
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </Dropdown>
                  </div>
                </div>
              );
            case 'search':
              return (
                <div key='search' className='text-right'>
                  <input
                    type='text'
                    className='form-input dark:bg-gray-800 dark:border-gray-700 dark:text-gray-200'
                    placeholder='Search...'
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                  />
                </div>
              );
            case 'rightSection':
              return rightSection ? (
                <div key='rightSection' className='ml-2 flex-shrink-0'>
                  {rightSection}
                </div>
              ) : null;
            default:
              return null;
          }
        })}
      </div>
    );
  };

  const renderCellContent = (
    record: T,
    column: DataTableColumn<T>,
    index: number,
  ) => {
    if (isLoading) {
      if (column.accessor === 'action') {
        return (
          <div className='flex items-center justify-center gap-2'>
            <Skeleton className='h-6 w-6 rounded-full' />
          </div>
        );
      }
      return (
        <div className='w-full'>
          <Skeleton className='h-5 w-4/5 rounded' />
        </div>
      );
    }

    const isDeleted = Boolean((record as Record<string, unknown>)?.is_deleted);

    if (column.render) {
      return column.render(record, index);
    } else if (String(column.accessor).includes('date')) {
      return formatDate(record[column.accessor] as string);
    } else if (
      String(column.accessor).includes('status') ||
      String(column.accessor).includes('is_active')
    ) {
      return (
        <span
          className={`badge bg-${
            WorkflowStatus.find(x => x.value == record[column.accessor])?.color
          }`}
        >
          {
            WorkflowStatus.find(x => x.value == record[column.accessor])?.label
          }{' '}
        </span>
      );
    } else if (
      String(column.accessor).includes('price') ||
      String(column.accessor).includes('amount') ||
      String(column.accessor).includes('cost') ||
      String(column.accessor).includes('total') ||
      String(column.accessor).includes('balance') ||
      String(column.accessor).includes('quantity') ||
      String(column.accessor).includes('fee') ||
      String(column.accessor).includes('value')
    ) {
      return (
        <div className='text-left'>
          {new Intl.NumberFormat('id-ID').format(
            parseFloat(record[column.accessor] as string),
          )}{' '}
        </div>
      );
    } else if (
      typeof record[column.accessor] === 'string' &&
      !isNaN(parseFloat(record[column.accessor] as string))
    ) {
      return (
        <div className='text-right'>{record[column.accessor] as string}</div>
      );
    } else if (column.accessor === 'action') {
      return (
        <div className='opa z-10 mx-auto flex w-max items-center gap-4'>
          <div className='relative'>
            <div className='dropdown'>
              <div className='relative inline-block text-left'>
                <Menu>
                  {({ open }) => (
                    <>
                      <span className='rounded-md shadow-sm'>
                        <Menu.Button className='focus:shadow-outline-blue inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-2 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:border-blue-300 focus:outline-none active:bg-gray-50 active:text-gray-800 dark:border-gray-600 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700 dark:active:bg-gray-700 dark:active:text-white'>
                          <HiOutlineDotsVertical className='h-4.5 w-4.5' />
                        </Menu.Button>
                      </span>
                      <Transition
                        show={open}
                        as={Fragment}
                        enter='transition ease-out duration-100'
                        enterFrom='transform opacity-0 scale-95'
                        enterTo='transform opacity-100 scale-100'
                        leave='transition ease-in duration-75'
                        leaveFrom='transform opacity-100 scale-100'
                        leaveTo='transform opacity-0 scale-95'
                      >
                        <Menu.Items
                          static
                          className='absolute right-full z-10 -mt-10 mr-2 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none dark:bg-gray-800 dark:ring-gray-700 dark:shadow-gray-900'
                        >
                          <div className='flex space-x-2 px-4 py-1'>
                            {!isDeleted && action?.includes('U') && (
                              <>
                                <Menu.Item data-tooltip-id='my-tooltip-edit'>
                                  {({ active }) => (
                                    <button
                                      className={`${
                                        active
                                          ? 'bg-gray-100 dark:bg-gray-700'
                                          : 'text-gray-900 dark:text-gray-200'
                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      onClick={() => {
                                        handleUpdateRow(record);
                                      }}
                                    >
                                      <IconEdit className='h-4.5 w-4.5 text-blue-600 dark:text-blue-400' />
                                    </button>
                                  )}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-edit'
                                  content='Edit'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                  }}
                                  className='z-50'
                                />
                              </>
                            )}
                            {!isDeleted && action?.includes('R') && (
                              <>
                                <Menu.Item data-tooltip-id='my-tooltip-read'>
                                  {({ active }) => {
                                    const rowId = getRowPrimaryKey(
                                      record,
                                      primaryKeyField,
                                    );
                                    return (
                                      <Link
                                        href={`${detailPath}/${rowId}`}
                                        className={`${
                                          active
                                            ? 'bg-gray-100 dark:bg-gray-700'
                                            : 'text-gray-900 dark:text-gray-200'
                                        } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      >
                                        <IconEye className='h-4.5 w-4.5 text-yellow-600 dark:text-yellow-400' />
                                      </Link>
                                    );
                                  }}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-read'
                                  content='Read'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                    zIndex: 99,
                                  }}
                                />
                              </>
                            )}
                            {!isDeleted && action?.includes('D') && (
                              <>
                                <Menu.Item data-tooltip-id='my-tooltip-delete'>
                                  {({ active }) => (
                                    <button
                                      className={`${
                                        active
                                          ? 'bg-gray-100 dark:bg-gray-700'
                                          : 'text-gray-900 dark:text-gray-200'
                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      onClick={() => {
                                        handleDeleteRow(record);
                                      }}
                                    >
                                      <IconTrashLines className='h-4.5 w-4.5 text-red-600 dark:text-red-400' />
                                    </button>
                                  )}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-delete'
                                  content='Delete'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                    zIndex: 99,
                                  }}
                                />
                              </>
                            )}
                            {/* === Actions for Deleted Data === */}
                            {isDeleted && (
                              <>
                                <Menu.Item data-tooltip-id='my-tooltip-restore'>
                                  {({ active }) => (
                                    <button
                                      className={`${
                                        active
                                          ? 'bg-gray-100 dark:bg-gray-700'
                                          : 'text-gray-900 dark:text-gray-200'
                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      onClick={() => {
                                        handleRestoreRow(record);
                                      }}
                                    >
                                      <IconChecks className='h-4.5 w-4.5 text-green-600 dark:text-green-400' />
                                    </button>
                                  )}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-restore'
                                  content='Restore'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                    zIndex: 99,
                                  }}
                                />
                                <Menu.Item data-tooltip-id='my-tooltip-harddelete'>
                                  {({ active }) => (
                                    <button
                                      className={`${
                                        active
                                          ? 'bg-gray-100 dark:bg-gray-700'
                                          : 'text-gray-900 dark:text-gray-200'
                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      onClick={() => {
                                        handleHardDeleteRow(record);
                                      }}
                                    >
                                      <IconTrashLines className='h-4.5 w-4.5 text-red-700 dark:text-red-400' />
                                    </button>
                                  )}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-harddelete'
                                  content='Hard Delete'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                    zIndex: 99,
                                  }}
                                />
                              </>
                            )}
                            {/* Download and other custom actions */}
                            {action?.includes('X') && !isDeleted && (
                              <>
                                <Menu.Item data-tooltip-id='my-tooltip-download'>
                                  {({ active }) => (
                                    <button
                                      className={`${
                                        active
                                          ? 'bg-gray-100 dark:bg-gray-700'
                                          : 'text-gray-900 dark:text-gray-200'
                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                      onClick={() => {
                                        handleDownloadRow?.(record);
                                      }}
                                    >
                                      <IconDownload className='h-4.5 w-4.5 text-green-600 dark:text-green-400' />
                                    </button>
                                  )}
                                </Menu.Item>
                                <Tooltip
                                  id='my-tooltip-download'
                                  content='Download'
                                  events={['hover']}
                                  place={isRtl ? 'left' : 'right'}
                                  style={{
                                    backgroundColor: isDark
                                      ? '#1e293b'
                                      : 'rgb(255, 255, 255)',
                                    color: isDark ? '#e2e8f0' : '#4361ee',
                                  }}
                                  className='z-[999]'
                                />
                              </>
                            )}
                          </div>
                        </Menu.Items>
                      </Transition>
                    </>
                  )}
                </Menu>
              </div>
            </div>
          </div>
        </div>
      );
    } else {
      const value = getNestedValue(record, column.accessor);
      return value !== undefined && value !== null ? String(value) : '-';
    }
  };

  return (
    <div className='panel mt-6 dark:bg-gray-900'>
      <div className='mb-5 flex flex-col gap-5 px-5 md:flex-row md:items-center'>
        {title && (
          <h2 className='text-xl font-semibold dark:text-gray-200'>{title}</h2>
        )}
        {renderToolbarSections()}
      </div>
      <div className='datatables' ref={tableRef}>
        <DataTable
          idAccessor={primaryKeyField ?? 'pkid'}
          className='table-hover whitespace-nowrap dark:border-gray-700 dark:text-gray-200'
          records={sortedAndPaginatedRecords}
          columns={
            columns
              ? (columns.map((col, i) => {
                  return {
                    accessor: col.accessor,
                    title: col.title,
                    sortable: !isLoading && col.sortable !== false,
                    hidden: hideCols.includes(col.accessor),
                    cellsClassName: `${
                      i === columns.length - 1
                        ? 'sticky right-0 shadow-md bg-white dark:!bg-gray-900 dark:!border-gray-700'
                        : ''
                    } ${isLoading ? 'dark:bg-gray-900 bg-white' : ''}`.trim(),
                    titleClassName: `relative ${
                      i === columns.length - 1 ? 'sticky right-0 z-10' : ''
                    } dark:text-gray-200`,
                    render: (record: T, index: number) =>
                      renderCellContent(
                        record,
                        col as DataTableColumn<T>,
                        index,
                      ),
                  };
                }) as import('mantine-datatable').DataTableColumn<
                  Record<string, unknown>
                >[])
              : []
          }
          highlightOnHover
          noRecordsText={isLoading ? 'Loading data...' : 'No records found'}
          totalRecords={isLoading ? pageSize : initialRecords.length}
          recordsPerPage={pageSize}
          page={page}
          fetching={isLoading}
          onPageChange={setPage}
          recordsPerPageOptions={PAGE_SIZES}
          onRecordsPerPageChange={setPageSize}
          sortStatus={sortStatus}
          onSortStatusChange={setSortStatus}
          minHeight={400}
          paginationText={({ from, to, totalRecords }) =>
            isLoading
              ? 'Loading data...'
              : `Showing ${from} to ${to} of ${totalRecords} entries`
          }
          recordsPerPageLabel='Records per page'
          rowClassName={
            isLoading
              ? 'dark:bg-gray-900 bg-white'
              : (((row: Record<string, unknown>) =>
                  row?.is_deleted ? 'bg-red-100 dark:bg-red-900' : '') as (
                  record: Record<string, unknown>,
                  index: number,
                ) => string | undefined)
          }
        />
      </div>
    </div>
  );
};

export default RenderDataTableTaxation;
