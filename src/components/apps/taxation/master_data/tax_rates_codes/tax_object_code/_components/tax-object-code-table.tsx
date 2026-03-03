import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxObjectCode } from '@/hooks/taxation/master_data/tax_rates_code/tax_object_code/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

export type TaxObjectCodeRow = TaxObjectCode & {
  [key: string]: string | number | boolean | Date | null | undefined;
};

interface IProps {
  data?: TaxObjectCodeRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxObjectCodeRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxObjectCodeRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxObjectCodeRow) => void | Promise<void>;
  restoreFunc?: (row: TaxObjectCodeRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxObjectCodeRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxObjectCodeTable = ({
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
      render: (row: TaxObjectCodeRow) => (
        <span
          style={{ minWidth: 120, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'description',
      title: t('description') || 'Description',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 200, display: 'inline-block' }}>
          {row.description || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_type_id',
      title: t('tax_type') || 'Tax Type',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.taxType
            ? `${row.taxType.code} - ${row.taxType.name}`
            : row.tax_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'default_rate',
      title: t('default_rate') || 'Default Rate',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.default_rate}
        </span>
      ),
    },
    {
      accessor: 'is_final',
      title: t('is_final') || 'Final',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_final ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessor: 'requires_facility',
      title: t('requires_facility') || 'Requires Facility',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.requires_facility ? 'Yes' : 'No'}
        </span>
      ),
    },
    {
      accessor: 'effective_date',
      title: t('effective_date') || 'Effective Date',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.effective_date}
        </span>
      ),
    },
    {
      accessor: 'end_date',
      title: t('end_date') || 'End Date',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.end_date || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_authority_reference',
      title: t('tax_authority_reference') || 'Reference',
      render: (row: TaxObjectCodeRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.tax_authority_reference || '-'}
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
    <RenderDataTableTaxation<TaxObjectCodeRow>
      title={t('tax_object_code') || 'Tax Object Code'}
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
      detailPath='/taxation/master_data/tax_rates_codes/tax_object_code'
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

export default TaxObjectCodeTable;
