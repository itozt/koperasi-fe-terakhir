import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxTypeRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_type/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxTypeRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxTypeRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxTypeRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxTypeRow) => void | Promise<void>;
  restoreFunc?: (row: TaxTypeRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxTypeRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxTypeTable = ({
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
      render: (row: TaxTypeRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 100, display: 'inline-block' }}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'name',
      title: t('name') || 'Name',
      render: (row: TaxTypeRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 140, display: 'inline-block' }}
        >
          {row.name}
        </span>
      ),
    },
    {
      accessor: 'description',
      title: t('description') || 'Description',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.description || '-'}
        </span>
      ),
    },
    {
      accessor: 'return_type_id',
      title: t('return_type_id') || 'Return Type',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.returnType?.code
            ? `${row.returnType.code} - ${row.returnType.description}`
            : row.return_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'reporting_period',
      title: t('reporting_period') || 'Reporting Period',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.reporting_period || '-'}
        </span>
      ),
    },
    {
      accessor: 'filing_deadline_days',
      title: t('filing_deadline_days') || 'Filing Deadline (Days)',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 90, display: 'inline-block' }}>
          {row.filing_deadline_days}
        </span>
      ),
    },
    {
      accessor: 'payment_deadline_days',
      title: t('payment_deadline_days') || 'Payment Deadline (Days)',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 90, display: 'inline-block' }}>
          {row.payment_deadline_days}
        </span>
      ),
    },
    {
      accessor: 'is_withholding',
      title: t('is_withholding') || 'Withholding',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_withholding ? t('yes') : t('no')}
        </span>
      ),
    },
    {
      accessor: 'withholding_slip_format',
      title: t('withholding_slip_format') || 'Withholding Slip Format',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 100, display: 'inline-block' }}>
          {row.withholding_slip_format || '-'}
        </span>
      ),
    },
    {
      accessor: 'is_final',
      title: t('is_final') || 'Final',
      render: (row: TaxTypeRow) => (
        <span style={{ minWidth: 70, display: 'inline-block' }}>
          {row.is_final ? t('yes') : t('no')}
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
    <RenderDataTableTaxation<TaxTypeRow>
      title={t('tax_type')}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_type'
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

export default TaxTypeTable;
