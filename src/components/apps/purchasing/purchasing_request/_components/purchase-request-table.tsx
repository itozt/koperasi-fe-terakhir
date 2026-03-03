'use client';

import { useTranslation } from 'react-i18next';

import { useGeneratePDFPurchaseRequest } from '@/hooks/purchasing/purchase_request/useGeneratePDFPurchaseRequest';
import { useHardDeletePurchaseRequest } from '@/hooks/purchasing/purchase_request/useHardDeletePurchaseRequest';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
} from '@/components/commons/data-tables';
import { Badge } from '@/components/ui/badge';

import {
  PriorityStatus,
  WorkflowStatus,
} from '@/helpers/utils/global/listStatus';

// Interface untuk PurchaseRequest
interface PurchaseRequest {
  [key: string]: unknown;
  pkid: number;
  code: string;
  currency_code: string;
  requested_date: string;
  approval_status: string;
  approval_date: string | null;
  required_date: string | null;
  total_amount: string;
  priority: string;
  department: string;
  description: string;
  created_by: string;
  created_date: string;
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

const formatNumber = (amount: string) => {
  return new Intl.NumberFormat('id-ID', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(Number(amount));
};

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

const PurchaseRequestTable = ({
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
}: IProps<PurchaseRequest>) => {
  const { t } = useTranslation();
  const { generatePDF } = useGeneratePDFPurchaseRequest();
  const { mutateAsync: hardDeletePurchaseRequest } =
    useHardDeletePurchaseRequest();

  const handleDownloadRow = (pkid: unknown) => generatePDF(Number(pkid));

  const formatIndonesianDate = (dateString: string, includeTime = false) => {
    const date = new Date(dateString);
    const day = String(date.getDate()).padStart(2, '0');
    const monthIndex = date.getMonth();
    const months = [
      t('january'),
      t('february'),
      t('march'),
      t('april'),
      t('may'),
      t('june'),
      t('july'),
      t('august'),
      t('september'),
      t('october'),
      t('november'),
      t('december'),
    ];
    const year = date.getFullYear();

    if (includeTime) {
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      return `${day} ${months[monthIndex]} ${year}, ${hours}:${minutes} ${t(
        'timezone',
      )}`;
    }

    return `${day} ${months[monthIndex]} ${year}`;
  };

  const cols: DataTableColumn<PurchaseRequest>[] = [
    { accessor: 'code', title: t('purchase_code') },
    {
      accessor: 'requested_date',
      title: t('request_date'),
      render: (record: PurchaseRequest) =>
        formatIndonesianDate(record.requested_date),
    },
    { accessor: 'currency_code', title: t('currency') },
    {
      accessor: 'total_amount',
      title: t('total_amount'),
      render: (record: PurchaseRequest) => (
        <div className='text-right'>{formatNumber(record.total_amount)}</div>
      ),
    },
    {
      accessor: 'priority',
      title: t('priority'),
      render: (record: PurchaseRequest) => {
        const priorityStatus = PriorityStatus.find(
          x => x.value === record.priority,
        );
        return (
          <Badge
            variant={getBadgeVariant(priorityStatus?.color)}
            className='text-center'
          >
            {priorityStatus?.label}
          </Badge>
        );
      },
    },
    { accessor: 'department', title: t('department') },
    {
      accessor: 'approval_status',
      title: t('status'),
      render: (record: PurchaseRequest) => {
        const status = WorkflowStatus.find(
          x => x.value.toLowerCase() === record.approval_status.toLowerCase(),
        );
        return (
          <Badge variant={getBadgeVariant(status?.color)}>
            {status?.label}
          </Badge>
        );
      },
    },
    { accessor: 'action', title: t('action'), sticky: 'right' },
  ];

  return (
    <RenderDataTable
      title={t('purchase_request')}
      data={data as PurchaseRequest[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate && 'U'} ${canDelete && 'D'}`}
      detailPath='/purchasing/purchase_request'
      exportCSV={exportCSV}
      deleteFunc={id => hardDeletePurchaseRequest(Number(id))}
      paginationMode='server'
      meta={meta}
      serverPage={page}
      serverPageSize={pageSize}
      onServerPageChange={onPageChange}
      onServerPageSizeChange={onPageSizeChange}
      onServerSearch={onSearch}
      handleDownloadRow={handleDownloadRow}
    />
  );
};

export default PurchaseRequestTable;
