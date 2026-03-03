import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import { useGeneratePDFPurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useGeneratePDFPurchaseDownPaymentInvoice';
import { useHardDeletePurchaseDownPaymentInvoice } from '@/hooks/account_payable/purchase_down_payment_invoice/useHardDeletePurchaseDownPaymentInvoice';

import { GLStatusBadge } from '@/components/apps/account_payable/_shared';
import RenderDataTable, {
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';
import { ApiResponseMeta } from '@/components/commons/data-tables';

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
  page?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  onSearch?: (query: string) => void;
}

const PurchaseDownPaymentInvoiceTable = <T extends object>({
  data,
  meta,
  isLoading,
  refetch = () => undefined,
  exportCSV,
  page,
  pageSize,
  onPageChange,
  onPageSizeChange,
  onSearch,
}: IProps<T>) => {
  const { t } = getTranslation();
  const { generatePDF } = useGeneratePDFPurchaseDownPaymentInvoice();
  const { mutateAsync: deletePurchaseDownPaymentInvoice } =
    useHardDeletePurchaseDownPaymentInvoice();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'code', title: 'Invoice Code' },
    { accessor: 'currency_code', title: 'Currency' },
    { accessor: 'invoice_number', title: 'Invoice Number' },
    { accessor: 'invoice_date', title: 'Invoice Date' },
    { accessor: 'due_date', title: 'Due Date' },
    { accessor: 'received_date', title: 'Received Date' },
    { accessor: 'sub_total', title: 'Sub Total' },
    { accessor: 'total', title: 'Total' },
    { accessor: 'dp_percent', title: 'Down Payment Percent' },
    { accessor: 'dp_paid_amount', title: 'Down Payment Paid Amount' },
    { accessor: 'dp_method', title: 'Down Payment Method' },
    { accessor: 'dp_stage', title: 'Down Payment Stage' },
    { accessor: 'remaining_payments', title: 'Remaining Payments' },
    { accessor: 'paid', title: 'Paid' },
    { accessor: 'description', title: 'Description' },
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
    const result = await deletePurchaseDownPaymentInvoice(String(id));
    refetch();
    return result;
  };

  return (
    <RenderDataTable
      title={t('purchase_down_payment_invoice')}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      detailPath='/account_payable/purchase_down_payment_invoice'
      action='RUD'
      exportCSV={exportCSV}
      handleDownloadRow={handleDownloadRow}
      deleteFunc={handleDeleteRow}
      primaryKeyField='pkid'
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

export default PurchaseDownPaymentInvoiceTable;
