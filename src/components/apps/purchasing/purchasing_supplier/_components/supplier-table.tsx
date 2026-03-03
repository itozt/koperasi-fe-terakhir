import { useHardDeleteSupplier } from '@/hooks/purchasing/supplier/useHardDeleteSupplier';

import RenderDataTable, {
  DataTableColumn,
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

const SupplierTable = <T extends object>({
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
  const { mutateAsync: hardDeleteSupplier } = useHardDeleteSupplier();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'name', title: 'Nama Supplier' },
    { accessor: 'contact_number', title: 'No. Telepon' },
    { accessor: 'contact_person', title: 'Contact Person' },
    { accessor: 'business_type', title: 'Business Type' },
    { accessor: 'email', title: 'Email' },
    { accessor: 'fax_number', title: 'Fax Number' },
    { accessor: 'payment_terms', title: 'Payment Terms' },
    { accessor: 'address', title: 'Alamat' },
    { accessor: 'npwp', title: 'NPWP' },
    { accessor: 'postal_code', title: 'Kode Pos' },
    { accessor: 'bank_account', title: 'Bank Account' },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDeleteRow = async (id: string | number) => {
    return await hardDeleteSupplier(Number(id));
  };

  return (
    <RenderDataTable
      title='Supplier Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      detailPath='/purchasing/supplier'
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

export default SupplierTable;
