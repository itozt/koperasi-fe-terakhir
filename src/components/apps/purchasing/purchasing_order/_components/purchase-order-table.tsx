import { getTranslation } from '@/lib/lang/i18n';
import { useGeneratePDFPurchaseOrder } from '@/hooks/purchasing/purchase_order/useGeneratePDFPurchaseOrder';
import { useHardDeletePurchaseOrder } from '@/hooks/purchasing/purchase_order/useHardDeletePurchaseOrder';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';

import { formatQuantityDisplay } from '@/helpers/utils/common/sanitazion';
import { WorkflowStatus } from '@/helpers/utils/global/listStatus';
import { PurchaseOrderProperty } from '@/helpers/utils/purchasing/purchase_order';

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

const getBadgeVariant = (color: string | undefined) => {
  switch (color) {
    case 'danger':
      return 'destructive';
    case 'warning':
      return 'warning';
    case 'success':
      return 'success';
    case 'info':
      return 'info';
    case 'primary':
      return 'default';
    default:
      return 'secondary';
  }
};

const PurchaseOrderTable = <T extends PurchaseOrderProperty>({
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
  const { t } = getTranslation();
  const { generatePDF } = useGeneratePDFPurchaseOrder();
  const { mutateAsync: hardDeletePurchaseOrder } = useHardDeletePurchaseOrder();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const handleDownloadRow = (pkid: any) => generatePDF(Number(pkid));

  const cols: DataTableColumn<PurchaseOrderProperty>[] = [
    { accessor: 'code', title: 'Kode Purchase' },
    {
      accessor: 'requested_date',
      title: 'Tanggal Permintaan',
    },
    {
      accessor: 'order_date',
      title: 'Tanggal Pemesanan',
    },
    {
      accessor: 'tax',
      title: 'Pajak',
      render: (row: PurchaseOrderProperty) => (
        <div className='text-right'>
          {formatQuantityDisplay(row.tax_amount || (row.tax as number))}
        </div>
      ),
    },
    {
      accessor: 'delivery_cost',
      title: 'Biaya Pengiriman',
      render: (row: PurchaseOrderProperty) => (
        <div className='text-right'>
          {formatQuantityDisplay(
            row.delivery_fee || (row.delivery_cost as number),
          )}
        </div>
      ),
    },
    {
      accessor: 'discount_amount',
      title: 'Diskon',
      render: (row: PurchaseOrderProperty) => (
        <div className='text-right'>
          {formatQuantityDisplay(row.discount_amount as number)}
        </div>
      ),
    },
    {
      accessor: 'total_amount',
      title: 'Total Harga',
      render: (row: PurchaseOrderProperty) => (
        <div className='text-right'>
          {formatQuantityDisplay(row.total_amount as number)}
        </div>
      ),
    },
    {
      accessor: 'delivery_status',
      title: 'Status Pengiriman',
      render: (row: PurchaseOrderProperty) => {
        const status = WorkflowStatus.find(
          x =>
            x.value.toLowerCase() ===
            String(row.delivery_status || '').toLowerCase(),
        );
        return (
          <Badge variant={getBadgeVariant(status?.color)}>
            {status?.label || row.delivery_status}
          </Badge>
        );
      },
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: PurchaseOrderProperty) => {
        const status = WorkflowStatus.find(
          x => x.value.toLowerCase() === String(row.status || '').toLowerCase(),
        );
        return (
          <Badge variant={getBadgeVariant(status?.color)}>
            {status?.label || row.status}
          </Badge>
        );
      },
    },
    {
      accessor: 'payment_status',
      title: 'Status Pembayaran',
      render: (row: PurchaseOrderProperty) => {
        const status = WorkflowStatus.find(
          x =>
            x.value.toLowerCase() ===
            String(row.payment_status || '').toLowerCase(),
        );
        return (
          <Badge variant={getBadgeVariant(status?.color)}>
            {status?.label || row.payment_status}
          </Badge>
        );
      },
    },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  return (
    <RenderDataTable
      title={t('purchase_order')}
      data={data as PurchaseOrderProperty[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      detailPath='/purchasing/purchase_order'
      exportCSV={exportCSV}
      handleDownloadRow={handleDownloadRow}
      deleteFunc={id => hardDeletePurchaseOrder(Number(id))}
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

export default PurchaseOrderTable;
