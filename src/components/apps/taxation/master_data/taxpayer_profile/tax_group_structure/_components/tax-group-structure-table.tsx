import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxGroupStructureRow } from '@/hooks/taxation/master_data/taxpayer_profile/tax_group_structure/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxGroupStructureRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxGroupStructureRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxGroupStructureRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxGroupStructureRow) => void | Promise<void>;
  restoreFunc?: (row: TaxGroupStructureRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxGroupStructureRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxGroupStructureTable = ({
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

  const getTaxpayerLabel = (tp?: unknown) => {
    if (!tp || typeof tp !== 'object') return '';
    const obj = tp as Record<string, unknown>;
    const id = (obj.id as string) || '';
    const code = (obj.code as string) || '';
    const name = (obj.name as string) || '';
    const taxNumber = (obj.tax_number as string) || (obj.npwp as string) || '';
    const companyName = (obj.company_name as string) || '';
    const left = code || taxNumber || id;
    const right = name || companyName;
    if (left && right) return `${left} - ${right}`;
    return left || right || '';
  };

  const cols = [
    {
      accessor: 'parent_taxpayer_id',
      title: t('parent_taxpayer') || 'Parent Taxpayer',
      render: (row: TaxGroupStructureRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {getTaxpayerLabel(row.parentTaxpayer) ||
            row.parent_taxpayer_id ||
            '-'}
        </span>
      ),
    },
    {
      accessor: 'child_taxpayer_id',
      title: t('child_taxpayer') || 'Child Taxpayer',
      render: (row: TaxGroupStructureRow) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {getTaxpayerLabel(row.childTaxpayer) || row.child_taxpayer_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'group_relation_type',
      title: t('group_relation_type') || 'Relation Type',
      render: (row: TaxGroupStructureRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.group_relation_type}
        </span>
      ),
    },
    {
      accessor: 'effective_date',
      title: t('effective_date') || 'Effective Date',
      render: (row: TaxGroupStructureRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.effective_date}
        </span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxGroupStructureRow) => (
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
    <RenderDataTableTaxation<TaxGroupStructureRow>
      title={t('tax_group_structure') || 'Tax Group Structure'}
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
      detailPath='/taxation/master_data/taxpayer_profile/tax_group_structure'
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

export default TaxGroupStructureTable;
