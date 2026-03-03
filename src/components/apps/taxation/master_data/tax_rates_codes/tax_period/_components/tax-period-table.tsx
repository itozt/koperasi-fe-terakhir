import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxPeriodRow } from '@/hooks/taxation/master_data/tax_rates_code/tax_period/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxPeriodRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxPeriodRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxPeriodRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxPeriodRow) => void | Promise<void>;
  restoreFunc?: (row: TaxPeriodRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxPeriodRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxPeriodTable = ({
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
      render: (row: TaxPeriodRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxpayer
            ? `${
                row.taxpayer.tax_number ?? row.taxpayer.code ?? row.taxpayer.id
              } - ${row.taxpayer.company_name ?? row.taxpayer.name ?? ''}`
            : row.taxpayer_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxPeriodRow) => (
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
      accessor: 'period',
      title: t('period') || 'Period',
      render: (row: TaxPeriodRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
        >{`${row.period_month}/${row.period_year}`}</span>
      ),
    },
    {
      accessor: 'filing_status_id',
      title: t('filing_status') || 'Filing Status',
      render: (row: TaxPeriodRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.filingStatus
            ? `${row.filingStatus.code} - ${row.filingStatus.description}`
            : row.filing_status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'payment_status_id',
      title: t('payment_status') || 'Payment Status',
      render: (row: TaxPeriodRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.paymentStatus
            ? `${row.paymentStatus.code} - ${row.paymentStatus.description}`
            : row.payment_status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'start_date',
      title: t('start_date') || 'Start Date',
      render: (row: TaxPeriodRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.start_date}
        </span>
      ),
    },
    {
      accessor: 'end_date',
      title: t('end_date') || 'End Date',
      render: (row: TaxPeriodRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.end_date}
        </span>
      ),
    },
    {
      accessor: 'locked_by_system',
      title: t('locked_by_system') || 'Locked',
      render: (row: TaxPeriodRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.locked_by_system ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxPeriodRow) => (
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
    <RenderDataTableTaxation<TaxPeriodRow>
      title={t('tax_period') || 'Tax Period'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_period'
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

export default TaxPeriodTable;
