import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxEffectiveRateRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_effective_rate/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxEffectiveRateRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxEffectiveRateRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxEffectiveRateRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxEffectiveRateRow) => void | Promise<void>;
  restoreFunc?: (row: TaxEffectiveRateRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxEffectiveRateRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxEffectiveRateTable = ({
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
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxEffectiveRateRow) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxType
            ? `${row.taxType.code} - ${row.taxType.name}`
            : row.tax_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'marital_status_id',
      title: t('marital_status') || 'Marital Status',
      render: (row: TaxEffectiveRateRow) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.maritalStatus
            ? `${row.maritalStatus.code} - ${row.maritalStatus.description}`
            : row.marital_status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'employment_type',
      title: t('employment_type') || 'Employment Type',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.employment_type}
        </span>
      ),
    },
    {
      accessor: 'dependents_count',
      title: t('dependents_count') || 'Dependents',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.dependents_count}
        </span>
      ),
    },
    {
      accessor: 'income_min',
      title: t('income_min') || 'Income Min',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.income_min}
        </span>
      ),
    },
    {
      accessor: 'income_max',
      title: t('income_max') || 'Income Max',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.income_max}
        </span>
      ),
    },
    {
      accessor: 'effective_rate',
      title: t('effective_rate') || 'Effective Rate',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.effective_rate}
        </span>
      ),
    },
    {
      accessor: 'year',
      title: t('year') || 'Year',
      render: (row: TaxEffectiveRateRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.year}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxEffectiveRateRow) => (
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
    <RenderDataTableTaxation<TaxEffectiveRateRow>
      title={t('tax_effective_rate') || 'Tax Effective Rate'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_effective_rate'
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

export default TaxEffectiveRateTable;
