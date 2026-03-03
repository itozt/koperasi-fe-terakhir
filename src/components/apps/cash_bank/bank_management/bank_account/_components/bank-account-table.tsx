import { usePathname } from 'next/navigation';
import React from 'react';
import { useDispatch } from 'react-redux';

import { getTranslation } from '@/lib/lang/i18n';
import { useHardDeleteBankAccount } from '@/hooks/cash_bank/bank_account/useHardDeleteBankAccount';

import RenderDataTable, {
  ApiResponseMeta,
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}

interface BankAccountData extends MyData {
  pkid: number;
  code: string;
  currency_code: string;
  coa_pkid: string;
  bank_name: string;
  bank_code: string;
  bank_country: string;
  branch_name: string;
  account_number: string;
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
  data?: BankAccountData[];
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

const BankAccountTable = ({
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
  const { mutateAsync: deleteBankAccount } = useHardDeleteBankAccount();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Bank Account Code' },
    { accessor: 'currency_code', title: 'Currency Code' },
    { accessor: 'coa_pkid', title: 'COA ID' },
    { accessor: 'bank_name', title: 'Bank Name' },
    { accessor: 'bank_code', title: 'Bank Code' },
    { accessor: 'bank_country', title: 'Bank Country' },
    { accessor: 'branch_name', title: 'Branch Name' },
    {
      accessor: 'account_number',
      title: 'Account Number',
      render: (record: MyData) => <span>{String(record.account_number)}</span>,
    },
    { accessor: 'account_name', title: 'Account Name' },
    { accessor: 'account_type', title: 'Account Type' },
    { accessor: 'balance', title: 'Balance' },
    { accessor: 'status', title: 'Status' },
    { accessor: 'gl_journal_number', title: 'GL Journal Number' },
    { accessor: 'gl_journal_status', title: 'GL Journal Status' },
    { accessor: 'action', title: 'Action', sticky: 'right' },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await deleteBankAccount(Number(id));
  };

  return (
    <RenderDataTable
      title={t('bank_account')}
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      detailPath='/cash_bank/bank_account'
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

export default BankAccountTable;
