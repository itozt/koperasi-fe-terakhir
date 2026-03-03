import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { PersonalTaxAllowanceRow } from '@/hooks/taxation/master_data/tax_rates_code/personal-tax-allowance/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: PersonalTaxAllowanceRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: PersonalTaxAllowanceRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: PersonalTaxAllowanceRow) => void | Promise<void>;
  hardDeleteFunc?: (row: PersonalTaxAllowanceRow) => void | Promise<void>;
  restoreFunc?: (row: PersonalTaxAllowanceRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: PersonalTaxAllowanceRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const PersonalTaxAllowanceTable = ({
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
      render: (row: PersonalTaxAllowanceRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 100, display: 'inline-block' }}
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'marital_status_id',
      title: t('marital_status') || 'Marital Status',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.maritalStatus
            ? `${row.maritalStatus.code} - ${row.maritalStatus.description}`
            : row.marital_status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'dependents_count',
      title: t('dependents_count') || 'Dependents',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.dependents_count}
        </span>
      ),
    },
    {
      accessor: 'annual_amount',
      title: t('annual_amount') || 'Annual Amount',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.annual_amount}
        </span>
      ),
    },
    {
      accessor: 'monthly_amount',
      title: t('monthly_amount') || 'Monthly Amount',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.monthly_amount}
        </span>
      ),
    },
    {
      accessor: 'effective_date',
      title: t('effective_date') || 'Effective Date',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.effective_date ? String(row.effective_date) : '-'}
        </span>
      ),
    },
    {
      accessor: 'end_date',
      title: t('end_date') || 'End Date',
      render: (row: PersonalTaxAllowanceRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.end_date ? String(row.end_date) : '-'}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: PersonalTaxAllowanceRow) => (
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
    <RenderDataTableTaxation<PersonalTaxAllowanceRow>
      title={t('personal_tax_allowance')}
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
      detailPath='/taxation/master_data/tax_rates_codes/personal_tax_allowance'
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

export default PersonalTaxAllowanceTable;
