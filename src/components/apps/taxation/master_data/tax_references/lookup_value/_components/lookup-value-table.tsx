import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { LookupValue } from '@/hooks/taxation/master_data/tax_references/lookup_value/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

export type LookupValueRow = LookupValue & {
  is_deleted?: boolean;
  [key: string]: string | boolean | number | undefined;
};

interface IProps {
  data?: LookupValueRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: LookupValueRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: LookupValueRow) => void | Promise<void>;
  hardDeleteFunc?: (row: LookupValueRow) => void | Promise<void>;
  restoreFunc?: (row: LookupValueRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const LookupValueTable = ({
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
      title: 'Code',
      render: (row: LookupValueRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
              : undefined
          }
        >
          {row.code}
        </span>
      ),
    },
    {
      accessor: 'category',
      title: 'Category',
      render: (row: LookupValueRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded'
              : undefined
          }
        >
          {row.category}
        </span>
      ),
    },
    {
      accessor: 'description',
      title: 'Description',
      render: (row: LookupValueRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded'
              : undefined
          }
        >
          {row.description}
        </span>
      ),
    },
    {
      accessor: 'sequence_number',
      title: 'Seq. No',
      render: (row: LookupValueRow) =>
        row.sequence_number !== undefined && row.sequence_number !== null
          ? row.sequence_number
          : '-',
    },
    {
      accessor: 'action',
      title: 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<LookupValueRow>
      title={t('lookup_value')}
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
      detailPath='/taxation/master_data/tax_references/lookup_value'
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

export default LookupValueTable;
