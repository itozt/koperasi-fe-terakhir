import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { DepositTypeCodeRow } from '@/hooks/taxation/master_data/tax_rates_code/deposit_type_code/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: DepositTypeCodeRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: DepositTypeCodeRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: DepositTypeCodeRow) => void | Promise<void>;
  hardDeleteFunc?: (row: DepositTypeCodeRow) => void | Promise<void>;
  restoreFunc?: (row: DepositTypeCodeRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: DepositTypeCodeRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const DepositTypeCodeTable = ({
  data,
  isLoading,
  refetch,
  exportCSV,
  onEditRow,
  onBulkInsert,
  onPrint,
  tableRef,
  filterDropdown,
  deleteFunc,
  hardDeleteFunc,
  restoreFunc,
}: IProps) => {
  const { t } = getTranslation();

  const cols = [
    {
      accessor: 'code',
      title: t('code') || 'Code',
      render: (row: DepositTypeCodeRow) => (
        <span
          style={{ minWidth: 140, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'name',
      title: t('name') || 'Name',
      render: (row: DepositTypeCodeRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.name}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: DepositTypeCodeRow) => (
        <span
          style={{ minWidth: 220, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxType
            ? `${row.taxType.code} - ${row.taxType.name}`
            : row.tax_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'description',
      title: t('description') || 'Description',
      render: (row: DepositTypeCodeRow) => (
        <span
          style={{ minWidth: 240, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.description || '-'}
        </span>
      ),
    },
    // --- Action
    {
      accessor: 'action',
      title: t('action') || 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<DepositTypeCodeRow>
      title={t('deposit_type_code') || 'Deposit Type Code'}
      data={data}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      exportCSV={exportCSV}
      toolbarButtons={[
        { key: 'export-txt', show: false },
        { key: 'create', show: false },
      ]}
      action='RUD'
      detailPath='/taxation/master_data/tax_rates_codes/deposit_type_code'
      primaryKeyField='code'
      onEditRow={onEditRow}
      onBulkInsert={onBulkInsert}
      onPrint={onPrint}
      tableRef={tableRef}
      leftSection={filterDropdown}
      deleteFunc={deleteFunc}
      hardDeleteFunc={hardDeleteFunc}
      restoreFunc={restoreFunc}
      sectionOrder={['toolbar', 'leftSection', 'columns', 'search']}
    />
  );
};

export default DepositTypeCodeTable;
