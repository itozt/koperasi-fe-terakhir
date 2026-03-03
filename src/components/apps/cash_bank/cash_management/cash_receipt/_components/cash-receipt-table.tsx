import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import { useHardDeleteCashReceipt } from '@/hooks/cash_bank/cash_receipt/useHardDeleteCashReceipt';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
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

const CashReceiptTable = <T extends object>({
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
  const { mutateAsync: deleteCashReceipt } = useHardDeleteCashReceipt();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Code' },
    { accessor: 'reference_code', title: 'Reference Code' },
    { accessor: 'receipt_date', title: 'Receipt Date' },
    { accessor: 'receipt_amount', title: 'Receipt Amount' },
    { accessor: 'payment_method', title: 'Payment Method' },
    { accessor: 'admin_fee', title: 'Admin Fee' },
    { accessor: 'total', title: 'Total' },
    { accessor: 'payment_type', title: 'Payment Type' },
    { accessor: 'payment_reference', title: 'Payment Reference' },
    { accessor: 'additional_notes', title: 'Additional Notes' },
    { accessor: 'gl_journal_number', title: 'GL Journal Number' },
    { accessor: 'gl_journal_status', title: 'GL Journal Status' },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await deleteCashReceipt(Number(id));
  };

  return (
    <RenderDataTable
      title={`${t('cash_receipt')} (${t('sales')})`}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      detailPath='/cash_bank/cash_receipt'
      action='RUD'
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

export default CashReceiptTable;
