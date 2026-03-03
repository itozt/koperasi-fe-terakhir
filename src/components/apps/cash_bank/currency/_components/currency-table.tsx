import { usePathname } from 'next/navigation';
import React from 'react';
import { useDispatch } from 'react-redux';

import { useHardDeleteCurrency } from '@/hooks/cash_bank/currency/useHardDeleteCurrency';

import RenderDataTable, {
  DataTableColumn,
  RowId,
} from '@/components/commons/data-tables';

interface MyData {
  [key: string]: unknown;
}

interface IProps<T extends object> {
  data?: T[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
}

const CurrencyTable = <T extends object>({
  data,
  isLoading,
  refetch = () => undefined,
  exportCSV,
}: IProps<T>) => {
  useDispatch();
  usePathname();
  const { mutateAsync: deleteCurrency } = useHardDeleteCurrency();

  const cols: DataTableColumn<MyData>[] = [
    { accessor: 'pkid', title: 'ID' },
    { accessor: 'code', title: 'Currency Code' },
    { accessor: 'name', title: 'Currency Name' },
    { accessor: 'symbol', title: 'Currency Symbol' },
    { accessor: 'created_by', title: 'Created By' },
    { accessor: 'created_date', title: 'Created Date' },
    { accessor: 'action', title: 'Action' },
  ];

  const handleDeleteRow = async (id: RowId) => {
    return await deleteCurrency(Number(id));
  };

  return (
    <RenderDataTable
      title='Currency Management'
      data={data as MyData[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={['pkid']}
      detailPath='/cash_bank/currency'
      action='RUD'
      exportCSV={exportCSV}
      deleteFunc={handleDeleteRow}
    />
  );
};

export default CurrencyTable;
