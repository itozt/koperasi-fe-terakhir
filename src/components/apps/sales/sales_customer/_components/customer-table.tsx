import { useHardDeleteCustomer } from '@/hooks/sales/customer/useHardDeleteCustomer';

import RenderDataTable, {
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';
import { ApiResponseMeta } from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}
interface IProps<T extends object> {
  data?: T[];
  meta?: ApiResponseMeta;
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  canUpdate?: boolean;
  canDelete?: boolean;
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSearch?: (query: string) => void;
}

const CustomerTable = <T extends object>({
  data,
  meta,
  isLoading,
  refetch,
  exportCSV,
  canUpdate,
  canDelete,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearch,
}: IProps<T>) => {
  const { mutateAsync: hardDeleteCustomer } = useHardDeleteCustomer();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'name', title: 'Nama Customer' },
    { accessor: 'contact_number', title: 'No. Telepon' },
    { accessor: 'email', title: 'Email' },
    { accessor: 'address', title: 'Alamat' },
    { accessor: 'npwp', title: 'NPWP' },
    { accessor: 'postal_code', title: 'Kode Pos' },
    { accessor: 'fax_number', title: 'Fax Number' },
    { accessor: 'industry', title: 'Industry' },
    { accessor: 'customer_type', title: 'Customer Type' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'action', title: 'Action', sticky: 'right' as const },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await hardDeleteCustomer(Number(id));
  };

  return (
    <RenderDataTable<MyData>
      title='Customer Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      detailPath='/sales/customer'
      exportCSV={exportCSV}
      deleteFunc={handleDeleteRow}
      paginationMode='server'
      meta={meta}
      serverPage={page}
      serverPageSize={pageSize}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPageSizeChange}
      onServerSearch={onSearch}
    />
  );
};

export default CustomerTable;
