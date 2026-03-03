import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxRateRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_rate/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxRateRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxRateRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxRateRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxRateRow) => void | Promise<void>;
  restoreFunc?: (row: TaxRateRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxRateRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxRateTable = ({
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
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 140, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxType
            ? `${row.taxType.code} - ${row.taxType.name ?? ''}`
            : row.tax_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_object_code_id',
      title: t('tax_object_code') || 'Tax Object Code',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxObjectCode
            ? `${row.taxObjectCode.code}`
            : row.tax_object_code_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'percentage',
      title: t('percentage') || 'Percentage',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.percentage}%
        </span>
      ),
    },
    {
      accessor: 'effective_date',
      title: t('effective_date') || 'Effective Date',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.effective_date?.toString()?.slice(0, 10)}
        </span>
      ),
    },
    {
      accessor: 'end_date',
      title: t('end_date') || 'End Date',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.end_date ? row.end_date.toString().slice(0, 10) : '-'}
        </span>
      ),
    },
    {
      accessor: 'min_threshold',
      title: t('min_threshold') || 'Min Threshold',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 140, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.min_threshold ?? '-'}
        </span>
      ),
    },
    {
      accessor: 'max_threshold',
      title: t('max_threshold') || 'Max Threshold',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 140, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.max_threshold ?? '-'}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.notes || '-'}
        </span>
      ),
    },
    {
      accessor: 'is_deleted',
      title: t('is_deleted') || 'Deleted',
      render: (row: TaxRateRow) => (
        <span
          style={{ minWidth: 80, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.is_deleted ? 'Yes' : 'No'}
        </span>
      ),
    },
    { accessor: 'action', title: t('action') || 'Action' },
  ];

  return (
    <RenderDataTableTaxation<TaxRateRow>
      title={t('tax_rate') || 'Tax Rate'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_rate'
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

export default TaxRateTable;
