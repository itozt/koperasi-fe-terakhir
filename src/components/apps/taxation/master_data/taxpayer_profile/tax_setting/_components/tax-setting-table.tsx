import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxSetting } from '@/hooks/taxation/master_data/taxpayer_profile/tax_setting/taxSettingTypes';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

// Provide an index signature locally for the data table generic without polluting global type
type TaxSettingRow = TaxSetting & { [key: string]: unknown };

interface IProps {
  data?: TaxSetting[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxSetting) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxSetting) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxSetting) => void | Promise<void>;
  restoreFunc?: (row: TaxSetting) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}
const getCellClass = (row: TaxSetting) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxSettingTable = ({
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
      render: (row: TaxSetting) => (
        <span
          style={{ minWidth: 200, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.taxpayer
            ? `${row.taxpayer.tax_number} - ${row.taxpayer.company_name}`
            : row.taxpayer_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'branch_id',
      title: t('branch') || 'Branch',
      render: (row: TaxSetting) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.branch
            ? `${row.branch.branch_code} - ${row.branch.branch_name}`
            : row.branch_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'code',
      title: t('code') || 'Code',
      render: (row: TaxSetting) => (
        <span className={getCellClass(row)}>{row.code}</span>
      ),
    },
    {
      accessor: 'name',
      title: t('name') || 'Name',
      render: (row: TaxSetting) => (
        <span className={getCellClass(row)}>{row.name}</span>
      ),
    },
    {
      accessor: 'value',
      title: t('value') || 'Value',
      render: (row: TaxSetting) => (
        <span className={getCellClass(row)}>{row.value}</span>
      ),
    },
    {
      accessor: 'value_type',
      title: t('value_type') || 'Value Type',
      render: (row: TaxSetting) => (
        <span className={getCellClass(row)}>{row.value_type}</span>
      ),
    },
    {
      accessor: 'setting_scope',
      title: t('setting_scope') || 'Scope',
      render: (row: TaxSetting) => (
        <span className={getCellClass(row)}>{row.setting_scope}</span>
      ),
    },
    {
      accessor: 'notes',
      title: t('notes') || 'Notes',
      render: (row: TaxSetting) => (
        <span
          style={{ minWidth: 160, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.notes || '-'}
        </span>
      ),
    },
    { accessor: 'action', title: t('action') || 'Action' },
  ];

  return (
    <RenderDataTableTaxation<TaxSettingRow>
      title={t('tax_setting') || 'Tax Setting'}
      data={data as unknown as TaxSettingRow[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      exportCSV={exportCSV}
      toolbarButtons={[
        { key: 'export-txt', show: false },
        { key: 'create', show: false },
      ]}
      action='RUD'
      detailPath='/taxation/master_data/taxpayer_profile/tax_setting'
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

export default TaxSettingTable;
