import React from 'react';

import { useGeneratePDFPurchaseInvoice } from '@/hooks/account_payable/purchase_invoice/useGeneratePDFPurchaseInvoice';
import { useHardDeletePurchaseInvoice } from '@/hooks/account_payable/purchase_invoice/useHardDeletePurchaseInvoice';

import { GLStatusBadge } from '@/components/apps/account_payable/_shared';
import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';

import type {
  GLJournalInfo,
  GLStatus,
} from '@/helpers/utils/account_payable/gl_integration';

interface MyData {
  [key: string]: unknown;
  gl_journal?: GLJournalInfo;
  gl_journal_number?: string | null;
  gl_journal_status?: string | null;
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

const PurchaseInvoiceTable = <T extends object>({
  data,
  meta,
  isLoading,
  refetch = () => undefined,
  exportCSV,
  canUpdate,
  canDelete,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearch,
}: IProps<T>) => {
  const { generatePDF } = useGeneratePDFPurchaseInvoice();
  const { mutateAsync: deletePurchaseInvoice } = useHardDeletePurchaseInvoice();

  const truncateDescription = (text: string, maxLength: number) => {
    if (text.length > maxLength) {
      return text.substring(0, maxLength) + '...';
    }
    return text;
  };

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'code', title: 'Invoice Code' },
    { accessor: 'purchase_order_pkid', title: 'Purchase Order ID' },
    { accessor: 'currency_code', title: 'Currency' },
    { accessor: 'invoice_number', title: 'Invoice Number' },
    { accessor: 'invoice_date', title: 'Invoice Date' },
    { accessor: 'due_date', title: 'Due Date' },
    { accessor: 'received_date', title: 'Received Date' },
    { accessor: 'sub_total', title: 'Sub Total' },
    { accessor: 'total', title: 'Total' },
    {
      accessor: 'description',
      title: 'Description',
      render: (record: MyData) =>
        record.description ? (
          <div
            style={{
              maxWidth: '100px',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              cursor: 'default',
            }}
            title={record.description as string}
          >
            {truncateDescription(record.description as string, 30)}
          </div>
        ) : (
          ''
        ),
    },
    { accessor: 'payment_status', title: 'Payment Status' },
    { accessor: 'gl_journal_number', title: 'GL Journal Number' },
    {
      accessor: 'gl_status',
      title: 'GL Status',
      render: (row: MyData) => {
        const statusRaw =
          row.gl_journal_status || row.gl_journal?.status || 'not_posted';
        const status = statusRaw.toLowerCase() as GLStatus;
        const journalCode =
          row.gl_journal_number || row.gl_journal?.journal_code;

        return (
          <GLStatusBadge
            status={status}
            journalCode={journalCode}
            error={row.gl_journal?.error}
            showLabel={true}
          />
        );
      },
    },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDownloadRow = (...args: unknown[]) => {
    generatePDF(Number(args[0]));
  };

  const handleDeleteRow = async (id: RowId) => {
    const result = await deletePurchaseInvoice(Number(id));
    refetch();
    return result;
  };

  return (
    <RenderDataTable
      title='Purchase Invoice Table'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      action={`R${canUpdate ? 'U' : ''} ${canDelete ? 'D' : ''}`}
      detailPath='/account_payable/purchase_invoice'
      exportCSV={exportCSV}
      deleteFunc={handleDeleteRow}
      handleDownloadRow={handleDownloadRow}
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

export default PurchaseInvoiceTable;
