import React, { useState } from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import { useGeneratePDFSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useGeneratePDFSalesDownPaymentInvoice';
import { useHardDeleteSalesDownPaymentInvoice } from '@/hooks/account_receivable/sales_down_payment_invoice/useHardDeleteSalesDownPaymentInvoice';

import {
  GLDeleteWarningModal,
  GLStatusBadge,
} from '@/components/apps/account_receivable/_shared';
import RenderDataTable, {
  DataTableColumn,
} from '@/components/commons/data-tables';

import type {
  GLJournalInfo,
  GLStatus,
} from '@/helpers/utils/account_receivable/gl_integration';

import { ApiResponse } from '@/types/api/core';

interface MyData {
  [key: string]: unknown;
  gl_journal?: GLJournalInfo;
  invoice_number?: string;
  gl_journal_number?: string | null;
  gl_journal_status?: string | null;
}

import { ApiResponseMeta } from '@/components/commons/data-tables';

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

const SalesDownPaymentInvoiceTable = <T extends object>({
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
  const { generatePDF } = useGeneratePDFSalesDownPaymentInvoice();
  const { mutateAsync: deleteSalesDownPaymentInvoice } =
    useHardDeleteSalesDownPaymentInvoice();

  const [showDeleteWarning, setShowDeleteWarning] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<MyData | null>(null);

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Invoice Code' },
    { accessor: 'currency_code', title: 'Currency' },
    { accessor: 'invoice_number', title: 'Invoice Number' },
    { accessor: 'invoice_date', title: 'Invoice Date' },
    { accessor: 'due_date', title: 'Due Date' },
    { accessor: 'dispatched_date', title: 'Dispatched Date' },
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
        // Support both flat field and nested object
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
    const id = args[0] as number;
    generatePDF(id);
  };

  const handleDeleteRow = async (
    id: number | string,
  ): Promise<ApiResponse<unknown>> => {
    const numericId = Number(id);
    // Find the invoice data
    const invoice = (data as MyData[])?.find(
      item => (item.pkid as number) === numericId,
    );

    // Check if invoice has GL journal posted
    // Check both nested object and flat status
    const isPosted =
      invoice?.gl_journal?.status === 'posted' ||
      invoice?.gl_journal_status === 'posted' ||
      invoice?.gl_journal_status === 'POSTED';

    if (isPosted) {
      setSelectedInvoice(invoice || null);
      setShowDeleteWarning(true);
      // Return a dummy error response to stop the data table from showing success
      return {
        status: false,
        message: t('error_gl_posted'),
        data: null,
      } as unknown as ApiResponse<unknown>;
    }

    // Proceed with normal delete if not posted to GL
    const response = await deleteSalesDownPaymentInvoice(numericId);
    refetch();
    return response;
  };

  return (
    <>
      <RenderDataTable
        title={t('sales_down_payment_invoice')}
        data={data as MyData[]}
        columns={cols}
        isLoading={isLoading}
        refetch={refetch}
        hide_columns={['pkid']}
        detailPath='/account_receivable/sales_down_payment_invoice'
        action='RUDX'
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

      {/* GL Delete Warning Modal */}
      <GLDeleteWarningModal
        open={showDeleteWarning}
        onOpenChange={setShowDeleteWarning}
        invoiceNumber={selectedInvoice?.invoice_number as string}
        journalCode={
          selectedInvoice?.gl_journal_number ||
          (selectedInvoice?.gl_journal as GLJournalInfo | undefined)
            ?.journal_code
        }
        onContactSupport={() => {
          // TODO: Implement contact support functionality
          setShowDeleteWarning(false);
        }}
      />
    </>
  );
};

export default SalesDownPaymentInvoiceTable;
