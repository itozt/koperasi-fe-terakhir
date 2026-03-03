import { Menu, Transition } from '@headlessui/react';
import sortBy from 'lodash/sortBy';
import {
  ChevronDown,
  Download,
  Edit,
  Eye,
  File,
  Printer,
  Trash2,
} from 'lucide-react';
import { DataTable, DataTableSortStatus } from 'mantine-datatable';
import Link from 'next/link';
import { ChangeEvent, useEffect, useMemo, useState } from 'react';
import { Fragment } from 'react';
import { HiOutlineDotsVertical } from 'react-icons/hi';
import { useDispatch, useSelector } from 'react-redux';
import { Tooltip } from 'react-tooltip';
import Swal from 'sweetalert2';

import Dropdown from '@/components/dropdown';
import Skeleton from '@/components/Skeleton';

import { IRootState } from '@/store';
import { setModalEdit, setPkid } from '@/store/themeConfigSlice';
interface MyData {
  [key: string]: unknown;
}
interface DataTableColumn<T extends MyData> {
  accessor: string;
  title: string;
  sortable?: boolean;
  hidden?: boolean;
  render?: (record: T, index: number) => React.ReactNode;
}
interface IProps<T extends MyData> {
  title: string;
  data?: T[];
  columns?: DataTableColumn<T>[];
  isLoading?: boolean;
  deleteFunc?: (id: number) => void;
  detailPath?: string;
  refetch?: () => void;
  hide_columns?: string[];
  action?: string;
  exportCSV?: () => void;
  handleDownloadRow?: (id: number) => void;
}
const RenderHRMDataTable = <T extends MyData>({
  title,
  data,
  columns,
  isLoading,
  deleteFunc,
  detailPath,
  refetch,
  hide_columns = [],
  action,
  exportCSV,
  handleDownloadRow, // Destructure handleDownloadRow
}: IProps<T>) => {
  const isRtl =
    useSelector((state: IRootState) => state.themeConfig.rtlClass) === 'rtl';
  const dispatch = useDispatch();
  useEffect(() => {
    if (refetch) {
      refetch();
    }
  }, [refetch]);
  const [page, setPage] = useState(1);
  const PAGE_SIZES = [10, 20, 30, 50, 100];
  const [pageSize, setPageSize] = useState(PAGE_SIZES[0]);
  const [initialRecords, setInitialRecords] = useState(data ? data : []);
  const [, setRecordsData] = useState(initialRecords);
  const [search, setSearch] = useState('');
  const [sortStatus, setSortStatus] = useState<DataTableSortStatus>({
    columnAccessor: 'id',
    direction: 'asc',
  });
  const [hideCols, setHideCols] = useState<string[]>(hide_columns);
  const showHideColumns = (col: string) => {
    if (hideCols.includes(col)) {
      setHideCols((prevCols: string[]) =>
        prevCols.filter((d: string) => d !== col),
      );
    } else {
      setHideCols((prevCols: string[]) => [...prevCols, col]);
    }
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
    const sortedData = sortBy(initialRecords, [sortStatus.columnAccessor]);
    if (sortStatus.direction === 'desc') {
      sortedData.reverse();
    }
    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    return sortedData.slice(from, to);
  }, [initialRecords, sortStatus, page, pageSize]);
  useEffect(() => {
    setInitialRecords(data || []);
  }, [data]);
  useEffect(() => {
    setPage(1);
  }, [pageSize]);
  useEffect(() => {
    const from = (page - 1) * pageSize;
    const to = from + pageSize;
    setRecordsData([...initialRecords.slice(from, to)]);
  }, [page, pageSize, initialRecords]);
  useEffect(() => {
    if (data && columns) {
      setInitialRecords(
        data.filter((item: MyData) => {
          return columns?.some(col => {
            const columnValue = item[col.accessor];
            if (columnValue) {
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
  }, [search, data, columns]);
  const handleUpdateRow = (id: number) => {
    dispatch(setModalEdit(true));
    dispatch(setPkid(id));
  };
  const handleDeleteRow = (id: number) => {
    Swal.fire({
      title: 'Are you sure to delete?',
      text: 'You will not be able to revert this!',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, Delete it!',
      cancelButtonText: 'No, cancel!',
    }).then(async result => {
      if (result.isConfirmed) {
        try {
          deleteFunc?.(id);
          Swal.fire('Deleted!', 'Your data has been deleted.', 'success').then(
            () => {
              refetch?.();
            },
          );
        } catch {
          Swal.fire('Error!', 'Something went wrong', 'error');
        }
      }
    });
  };

  const getNestedValue = <T extends MyData>(obj: T, accessor: string) => {
    // Split the accessor by the keys
    const keys = accessor.split(/[[\].]+/).filter(Boolean);

    // Iterate through the keys and access the nested properties
    return keys.reduce((acc: unknown, key: string) => {
      if (acc && typeof acc === 'object' && key in acc) {
        return (acc as MyData)[key];
      }
      return undefined;
    }, obj);
  };

  if (isLoading) {
    return <Skeleton className='h-full w-full' />;
  }
  return (
    <div className='panel mt-6'>
      <div className='mb-5 flex flex-col gap-5 px-5 md:flex-row md:items-center'>
        {title && <h2 className='text-xl font-semibold'>{title}</h2>}
        <div className='flex items-center gap-5 ltr:ml-auto rtl:mr-auto'>
          <div className='flex flex-wrap items-center'>
            <button type='button' className='btn btn-dark btn-sm m-1 '>
              <File className='h-5 w-5 ltr:mr-2 rtl:ml-2' />
              Bulk Insert
            </button>
            <button
              type='button'
              onClick={exportCSV}
              className='btn btn-success btn-sm m-1 '
            >
              <File className='h-5 w-5 ltr:mr-2 rtl:ml-2' />
              CSV
            </button>
            <button
              type='button'
              // onClick={() => exportTable('txt')}
              className='btn btn-info btn-sm m-1'
            >
              <File className='h-5 w-5 ltr:mr-2 rtl:ml-2' />
              TXT
            </button>
            <button
              type='button'
              // onClick={() => exportTable('print')}
              className='btn btn-primary btn-sm m-1'
            >
              <Printer className='ltr:mr-2 rtl:ml-2' />
              PRINT
            </button>
          </div>
          <div className='z-10 flex flex-col gap-5 md:flex-row md:items-center'>
            <div className='dropdown'>
              <Dropdown
                placement={`${isRtl ? 'bottom-end' : 'bottom-start'}`}
                btnClassName='!flex items-center border font-semibold border-white-light dark:border-[#253b5c] rounded-md px-4 py-2 text-sm dark:bg-[#1b2e4b] dark:text-white-dark'
                button={
                  <>
                    <span className='ltr:mr-1 rtl:ml-1'>Columns</span>
                    <ChevronDown className='h-5 w-5' />
                  </>
                }
              >
                <ul className='!min-w-[140px]'>
                  {columns?.map((col, i) => {
                    return (
                      <li
                        key={i}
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
                              onChange={(
                                event: ChangeEvent<HTMLInputElement>,
                              ) => {
                                setHideCols(
                                  hideCols.filter(
                                    (d: string) =>
                                      d !== event.target.defaultValue,
                                  ),
                                );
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
          <div className='text-right'>
            <input
              type='text'
              className='form-input'
              placeholder='Search...'
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>
      </div>
      <div className='datatables'>
        <DataTable
          className='table-hover whitespace-nowrap'
          records={sortedAndPaginatedRecords}
          columns={
            columns
              ? (columns.map((col, i) => {
                  return {
                    accessor: col.accessor,
                    title: col.title,
                    sortable: true,
                    hidden: hideCols.includes(col.accessor),
                    cellsClassName: `{ ${
                      i === columns.length - 1
                        ? 'sticky right-0 shadow-md bg-white dark:!border-[#191e3a] dark:bg-black'
                        : ''
                    }`,
                    titleClassName: `relative  ${
                      i === columns.length - 1 ? 'sticky right-0 z-10' : ''
                    }`,
                    render: (record: T, index: number) =>
                      col.render ? (
                        col.render(record, index)
                      ) : String(col.accessor).includes('date') ? (
                        formatDate(record[col.accessor] as string)
                      ) : col.accessor === 'action' ? (
                        <div className='opa z-10 mx-auto flex w-max items-center gap-4'>
                          <div className='relative'>
                            <div className='dropdown'>
                              <div className='relative inline-block text-left'>
                                <Menu>
                                  {({ open }) => (
                                    <>
                                      <span className='rounded-md shadow-sm'>
                                        <Menu.Button className='focus:shadow-outline-blue inline-flex w-full justify-center rounded-md border border-gray-300 bg-white px-2 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 focus:border-blue-300 focus:outline-none active:bg-gray-50 active:text-gray-800 dark:bg-black'>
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
                                          className='absolute right-full z-10 -mt-10 mr-2 origin-top-right rounded-md bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none'
                                        >
                                          <div className='flex space-x-2 px-4 py-1'>
                                            {action?.includes('U') && (
                                              <>
                                                <Menu.Item data-tooltip-id='my-tooltip-edit'>
                                                  {({ active }) => (
                                                    <button
                                                      className={`${
                                                        active
                                                          ? 'bg-gray-100'
                                                          : 'text-gray-900'
                                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                                      onClick={() => {
                                                        handleUpdateRow?.(
                                                          record.pkid as number,
                                                        );
                                                      }}
                                                    >
                                                      <Edit className='h-4.5 w-4.5 text-blue-600' />
                                                    </button>
                                                  )}
                                                </Menu.Item>
                                                <Tooltip
                                                  id='my-tooltip-edit'
                                                  content='Edit'
                                                  events={['hover']}
                                                  place={
                                                    isRtl ? 'left' : 'right'
                                                  }
                                                  style={{
                                                    backgroundColor:
                                                      'rgb(255, 255, 255)',
                                                    color: '#4361ee',
                                                  }}
                                                  className='z-50'
                                                />
                                              </>
                                            )}
                                            {action?.includes('R') && (
                                              <>
                                                <Menu.Item data-tooltip-id='my-tooltip-read'>
                                                  {({ active }) => (
                                                    <Link
                                                      href={`${detailPath}/${record.pkid}`}
                                                      className={`${
                                                        active
                                                          ? 'bg-gray-100'
                                                          : 'text-gray-900'
                                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                                    >
                                                      <Eye className='h-4.5 w-4.5 text-yellow-600' />
                                                    </Link>
                                                  )}
                                                </Menu.Item>
                                                <Tooltip
                                                  id='my-tooltip-read'
                                                  content='Read'
                                                  events={['hover']}
                                                  place={
                                                    isRtl ? 'left' : 'right'
                                                  }
                                                  style={{
                                                    backgroundColor:
                                                      'rgb(255, 255, 255)',
                                                    color: '#4361ee',
                                                    zIndex: 99,
                                                  }}
                                                />
                                              </>
                                            )}
                                            {action?.includes('D') && (
                                              <>
                                                <Menu.Item data-tooltip-id='my-tooltip-delete'>
                                                  {({ active }) => (
                                                    <button
                                                      className={`${
                                                        active
                                                          ? 'bg-gray-100'
                                                          : 'text-gray-900'
                                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                                      onClick={() => {
                                                        handleDeleteRow(
                                                          record.pkid as number,
                                                        );
                                                      }}
                                                    >
                                                      <Trash2 className='h-4.5 w-4.5 text-red-600' />
                                                    </button>
                                                  )}
                                                </Menu.Item>
                                                <Tooltip
                                                  id='my-tooltip-delete'
                                                  content='Delete'
                                                  events={['hover']}
                                                  place={
                                                    isRtl ? 'left' : 'right'
                                                  }
                                                  style={{
                                                    backgroundColor:
                                                      'rgb(255, 255, 255)',
                                                    color: '#4361ee',
                                                    zIndex: 99,
                                                  }}
                                                />
                                              </>
                                            )}
                                            {action?.includes('X') && (
                                              <>
                                                <Menu.Item data-tooltip-id='my-tooltip-download'>
                                                  {({ active }) => (
                                                    <button
                                                      className={`${
                                                        active
                                                          ? 'bg-gray-100'
                                                          : 'text-gray-900'
                                                      } flex items-center rounded-xl px-2 py-2 text-sm`}
                                                      onClick={() => {
                                                        handleDownloadRow?.(
                                                          record.pkid as number,
                                                        ); // Call handleDownloadRow
                                                      }}
                                                    >
                                                      <Download className='h-4.5 w-4.5 text-green-600' />
                                                    </button>
                                                  )}
                                                </Menu.Item>
                                                <Tooltip
                                                  id='my-tooltip-download'
                                                  content='Download'
                                                  events={['hover']}
                                                  place={
                                                    isRtl ? 'left' : 'right'
                                                  }
                                                  style={{
                                                    backgroundColor:
                                                      'rgb(255, 255, 255)',
                                                    color: '#4361ee',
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
                      ) : getNestedValue(record, col.accessor) !== undefined &&
                        getNestedValue(record, col.accessor) !== null ? (
                        String(getNestedValue(record, col.accessor))
                      ) : (
                        '-'
                      ),
                  };
                }) as import('mantine-datatable').DataTableColumn<
                  Record<string, unknown>
                >[])
              : []
          }
          highlightOnHover
          noRecordsText='No records found'
          totalRecords={initialRecords.length}
          recordsPerPage={pageSize}
          page={page}
          fetching={isLoading}
          onPageChange={p => setPage(p)}
          recordsPerPageOptions={PAGE_SIZES}
          onRecordsPerPageChange={setPageSize}
          sortStatus={sortStatus}
          onSortStatusChange={setSortStatus}
          minHeight={400}
          paginationText={({ from, to, totalRecords }) =>
            `Showing  ${from} to ${to} of ${totalRecords} entries`
          }
          recordsPerPageLabel='Records per page'
        />
      </div>
    </div>
  );
};
export default RenderHRMDataTable;
