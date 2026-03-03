import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxOffice } from '@/hooks/taxation/master_data/tax_references/tax_office/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

export type TaxOfficeRow = TaxOffice & {
  is_deleted?: boolean;
  [key: string]: string | boolean | number | undefined;
};

interface IProps {
  data?: TaxOfficeRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxOfficeRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxOfficeRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxOfficeRow) => void | Promise<void>;
  restoreFunc?: (row: TaxOfficeRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const TaxOfficeTable = ({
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
      render: (row: TaxOfficeRow) => (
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
      accessor: 'name',
      title: 'Name',
      render: (row: TaxOfficeRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded'
              : undefined
          }
        >
          {row.name}
        </span>
      ),
    },
    {
      accessor: 'office_type',
      title: 'Office Type',
      render: (row: TaxOfficeRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded'
              : undefined
          }
        >
          {row.office_type}
        </span>
      ),
    },
    {
      accessor: 'parent_office_code',
      title: 'Parent Office Code',
      render: (row: TaxOfficeRow) =>
        row.parent_office_code ? row.parent_office_code : '-',
    },
    {
      accessor: 'is_head_office',
      title: 'Head Office',
      render: (row: TaxOfficeRow) => (row.is_head_office ? t('yes') : t('no')),
    },
    {
      accessor: 'address',
      title: 'Address',
      render: (row: TaxOfficeRow) => row.address || '-',
    },
    {
      accessor: 'city',
      title: 'City',
      render: (row: TaxOfficeRow) => (
        <span
          className={
            row.is_deleted
              ? 'bg-red-100 text-red-900 px-2 py-1 rounded'
              : undefined
          }
        >
          {row.city}
        </span>
      ),
    },
    {
      accessor: 'state_province',
      title: 'State/Province',
      render: (row: TaxOfficeRow) => row.state_province || '-',
    },
    {
      accessor: 'postal_code',
      title: 'Postal Code',
      render: (row: TaxOfficeRow) => row.postal_code || '-',
    },
    {
      accessor: 'phone',
      title: 'Phone',
      render: (row: TaxOfficeRow) => row.phone || '-',
    },
    {
      accessor: 'email',
      title: 'Email',
      render: (row: TaxOfficeRow) => row.email || '-',
    },
    {
      accessor: 'action',
      title: 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<TaxOfficeRow>
      title={t('tax_office')}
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
      detailPath='/taxation/master_data/tax_references/tax_office'
      primaryKeyField='code'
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

export default TaxOfficeTable;
