import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxAccountCodeRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_account_code/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxAccountCodeRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxAccountCodeRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxAccountCodeRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxAccountCodeRow) => void | Promise<void>;
  restoreFunc?: (row: TaxAccountCodeRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxAccountCodeRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxAccountCodeTable = ({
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
      render: (row: TaxAccountCodeRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'name',
      title: t('name') || 'Name',
      render: (row: TaxAccountCodeRow) => (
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
      render: (row: TaxAccountCodeRow) => (
        <span
          style={{ minWidth: 180, display: 'inline-block' }}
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
      render: (row: TaxAccountCodeRow) => (
        <span
          style={{ minWidth: 220, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.description || '-'}
        </span>
      ),
    },
    {
      accessor: 'is_deleted',
      title: t('is_deleted') || 'Deleted',
      render: (row: TaxAccountCodeRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_deleted ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessor: 'action',
      title: t('action') || 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<TaxAccountCodeRow>
      title={t('tax_account_code') || 'Tax Account Code'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_account_code'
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

export default TaxAccountCodeTable;
