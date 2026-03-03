import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxAccountRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_account/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxAccountRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxAccountRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxAccountRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxAccountRow) => void | Promise<void>;
  restoreFunc?: (row: TaxAccountRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxAccountRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxAccountTable = ({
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
      accessor: 'taxpayer_id',
      title: t('taxpayer') || 'Taxpayer',
      render: (row: TaxAccountRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxpayer
            ? `${row.taxpayer.tax_number ?? row.taxpayer.code ?? ''} - ${
                row.taxpayer.company_name ?? row.taxpayer.name ?? ''
              }`
            : '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxAccountRow) => (
        <span
          style={{ minWidth: 180, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxType ? `${row.taxType.code} - ${row.taxType.name}` : '-'}
        </span>
      ),
    },
    {
      accessor: 'code',
      title: t('code') || 'Code',
      render: (row: TaxAccountRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'name',
      title: t('name') || 'Name',
      render: (row: TaxAccountRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.name}
        </span>
      ),
    },
    {
      accessor: 'gl_account_code',
      title: t('gl_account_code') || 'GL Account',
      render: (row: TaxAccountRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.gl_account_code}
        </span>
      ),
    },
    {
      accessor: 'debit_credit_id',
      title: t('debit_credit') || 'Debit/Credit',
      render: (row: TaxAccountRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.debitCreditIndicator
            ? `${row.debitCreditIndicator.code} - ${row.debitCreditIndicator.description}`
            : '-'}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxAccountRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.notes || '-'}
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
    <RenderDataTableTaxation<TaxAccountRow>
      title={t('tax_account') || 'Tax Account'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_account'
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

export default TaxAccountTable;
