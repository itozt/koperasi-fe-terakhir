import React, { useMemo } from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { SignatoryRow } from '@/hooks/taxation/master_data/taxpayer_profile/signatory/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: SignatoryRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: SignatoryRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: SignatoryRow) => void | Promise<void>;
  hardDeleteFunc?: (row: SignatoryRow) => void | Promise<void>;
  restoreFunc?: (row: SignatoryRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: SignatoryRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const SignatoryTable = ({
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

  type LegacyCompat = { [key: string]: unknown };

  type ColumnShape = {
    accessor: string;
    title: string;
    sortable?: boolean;
    hidden?: boolean;
    render?: (row: LegacyCompat, index: number) => React.ReactNode;
  };

  const cols: ColumnShape[] = useMemo(
    () => [
      {
        accessor: 'taxpayer_id',
        title: t('taxpayer') || 'Taxpayer',
        render: (row: LegacyCompat) => {
          const r = row as unknown as SignatoryRow;
          return (
            <span
              className={getCellClass(r)}
              style={{ minWidth: 180, display: 'inline-block' }}
            >
              {r.taxpayer
                ? `${r.taxpayer.company_name} - ${r.taxpayer.tax_number}`
                : r.taxpayer_id || '-'}
            </span>
          );
        },
      },
      {
        accessor: 'tax_id',
        title: t('tax') || 'Tax',
        render: (row: LegacyCompat) => {
          const r = row as unknown as SignatoryRow;
          return (
            <span style={{ minWidth: 120, display: 'inline-block' }}>
              {r.tax_id || '-'}
            </span>
          );
        },
      },
      {
        accessor: 'global_signatory_id',
        title: t('signatory') || 'Signatory',
        render: (row: LegacyCompat) => {
          const r = row as unknown as SignatoryRow;
          return (
            <span style={{ minWidth: 180, display: 'inline-block' }}>
              {r.global_signatory
                ? `${r.global_signatory.name}${
                    r.global_signatory.position
                      ? ' - ' + r.global_signatory.position
                      : ''
                  }`
                : r.global_signatory_id || '-'}
            </span>
          );
        },
      },
      // --- Action
      {
        accessor: 'action',
        title: t('action') || 'Action',
      },
    ],
    [t],
  );

  return (
    <RenderDataTableTaxation<LegacyCompat>
      title={t('signatory')}
      data={data as unknown as LegacyCompat[]}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      exportCSV={exportCSV}
      toolbarButtons={[
        { key: 'export-txt', show: false },
        { key: 'create', show: false },
      ]}
      action='RUD'
      detailPath='/taxation/master_data/taxpayer_profile/signatory'
      primaryKeyField='id'
      onEditRow={
        onEditRow ? row => onEditRow(row as unknown as SignatoryRow) : undefined
      }
      onBulkInsert={onBulkInsert}
      onPrint={onPrint}
      tableRef={tableRef}
      leftSection={filterDropdown}
      deleteFunc={
        deleteFunc
          ? row => deleteFunc(row as unknown as SignatoryRow)
          : undefined
      }
      hardDeleteFunc={
        hardDeleteFunc
          ? row => hardDeleteFunc(row as unknown as SignatoryRow)
          : undefined
      }
      restoreFunc={
        restoreFunc
          ? row => restoreFunc(row as unknown as SignatoryRow)
          : undefined
      }
      sectionOrder={['toolbar', 'leftSection', 'columns', 'search']}
    />
  );
};

export default SignatoryTable;
