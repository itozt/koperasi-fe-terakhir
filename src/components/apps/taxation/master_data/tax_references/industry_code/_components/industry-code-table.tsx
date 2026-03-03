import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { IndustryCode as IndustryCodeBase } from '@/hooks/taxation/master_data/tax_references/industry_code/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

export type IndustryCode = IndustryCodeBase & {
  is_deleted?: boolean;
  [key: string]: string | boolean | number | undefined;
};

interface IProps {
  data?: IndustryCode[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: IndustryCode) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filter: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
  deleteFunc?: (row: IndustryCode) => void | Promise<void>;
  hardDeleteFunc?: (row: IndustryCode) => void | Promise<void>;
  restoreFunc?: (row: IndustryCode) => void | Promise<void>;
  filterDropdown?: React.ReactNode;
}

const IndustryCodeTable = ({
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
      render: (row: IndustryCode) => (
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
      accessor: 'description',
      title: 'Description',
      render: (row: IndustryCode) => (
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
      accessor: 'action',
      title: 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<IndustryCode>
      title={t('industry_code')}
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
      detailPath='/taxation/master_data/tax_references/industry_code'
      primaryKeyField='code'
      onEditRow={onEditRow}
      onBulkInsert={onBulkInsert}
      onPrint={onPrint}
      tableRef={tableRef}
      leftSection={filterDropdown}
      sectionOrder={['toolbar', 'leftSection', 'columns', 'search']}
      deleteFunc={deleteFunc}
      hardDeleteFunc={hardDeleteFunc}
      restoreFunc={restoreFunc}
    />
  );
};

export default IndustryCodeTable;
