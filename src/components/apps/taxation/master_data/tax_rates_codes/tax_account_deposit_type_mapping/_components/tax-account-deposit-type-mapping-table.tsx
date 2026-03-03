import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxAccountDepositTypeMappingRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_deposit_type_mapping/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxAccountDepositTypeMappingRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxAccountDepositTypeMappingRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxAccountDepositTypeMappingRow) => void | Promise<void>;
  hardDeleteFunc?: (
    row: TaxAccountDepositTypeMappingRow,
  ) => void | Promise<void>;
  restoreFunc?: (row: TaxAccountDepositTypeMappingRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxAccountDepositTypeMappingRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxAccountDepositTypeMappingTable = ({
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
      accessor: 'tax_account_code',
      title: t('tax_account_code') || 'Tax Account Code',
      render: (row: TaxAccountDepositTypeMappingRow) => (
        <span
          style={{ minWidth: 180, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxAccountCode
            ? `${row.taxAccountCode.code} - ${row.taxAccountCode.name}`
            : row.tax_account_code || '-'}
        </span>
      ),
    },
    {
      accessor: 'deposit_type_code',
      title: t('deposit_type_code') || 'Deposit Type Code',
      render: (row: TaxAccountDepositTypeMappingRow) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.depositTypeCode
            ? `${row.depositTypeCode.code} - ${row.depositTypeCode.name}`
            : row.deposit_type_code || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxAccountDepositTypeMappingRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.taxType
            ? `${row.taxType.code} - ${row.taxType.name}`
            : row.tax_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'description',
      title: t('description') || 'Description',
      render: (row: TaxAccountDepositTypeMappingRow) => (
        <span style={{ minWidth: 220, display: 'inline-block' }}>
          {row.description || '-'}
        </span>
      ),
    },
    {
      accessor: 'is_deleted',
      title: t('is_deleted') || 'Deleted',
      render: (row: TaxAccountDepositTypeMappingRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_deleted ? 'Yes' : 'No'}
        </span>
      ),
    },
    { accessor: 'action', title: t('action') || 'Action' },
  ];

  return (
    <RenderDataTableTaxation<TaxAccountDepositTypeMappingRow>
      title={
        t('tax_account_deposit_type_mapping') ||
        'Tax Account Deposit Type Mapping'
      }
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_account_deposit_type_mapping'
      primaryKeyField='id'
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

export default TaxAccountDepositTypeMappingTable;
