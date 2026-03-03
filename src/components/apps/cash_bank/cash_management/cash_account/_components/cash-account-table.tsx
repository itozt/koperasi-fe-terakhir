import { usePathname } from 'next/navigation';
import React from 'react';
import { useDispatch } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useHardDeleteCashAccount } from '@/hooks/cash_bank/cash_account/useHardDeleteCashAccount';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}

interface CashAccountData extends MyData {
  pkid: number;
  code: string;
  currency_code: string;
  coa_pkid: string;
  cash_name: string;
  account_name: string;
  account_type: string;
  balance: number;
  status: string;
  description: string;
  gl_journal_number?: string;
  gl_journal_status?: string;
  created_by: string;
  created_date: string;
  action?: string;
}

interface IProps {
  data?: CashAccountData[];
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

const CashAccountTable = ({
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
}: IProps) => {
  const { t } = getTranslation();
  useDispatch();
  usePathname();
  const { mutateAsync: deleteCashAccount } = useHardDeleteCashAccount();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Cash Account Code' },
    { accessor: 'currency_code', title: 'Currency Code' },
    { accessor: 'coa_pkid', title: 'COA ID' },
    { accessor: 'cash_name', title: 'Cash Name' },
    {
      accessor: 'account_name',
      title: 'Account Name',
      render: (record: MyData) => <span>{String(record.account_name)}</span>,
    },
    { accessor: 'account_type', title: 'Account Type' },
    { accessor: 'balance', title: 'Balance' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'gl_journal_number', title: 'GL Journal Number' },
    { accessor: 'gl_journal_status', title: 'GL Journal Status' },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await deleteCashAccount(Number(id));
  };

  return (
    <RenderDataTable
      title={t('cash_account')}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      detailPath='/cash_bank/cash_account'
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

export default CashAccountTable;
