import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxDocumentRow } from '@/hooks/taxation/master_data/taxpayer_profile/tax_document/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxDocumentRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxDocumentRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxDocumentRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxDocumentRow) => void | Promise<void>;
  restoreFunc?: (row: TaxDocumentRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxDocumentRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxDocumentTable = ({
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
      accessor: 'document_name',
      title: t('document_name') || 'Document Name',
      render: (row: TaxDocumentRow) => (
        <span
          style={{ minWidth: 220, display: 'inline-block' }}
          className={getCellClass(row)}
        >
          {row.document_name || '-'}
        </span>
      ),
    },
    {
      accessor: 'document_type_id',
      title: t('document_type') || 'Document Type',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.documentType
            ? `${row.documentType.code || ''} - ${
                row.documentType.description || row.documentType.code || ''
              }`
            : row.document_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'taxpayer_id',
      title: t('taxpayer') || 'Taxpayer',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 200, display: 'inline-block' }}>
          {row.taxpayer
            ? `${row.taxpayer.tax_number ?? row.taxpayer.id} - ${
                row.taxpayer.company_name ?? ''
              }`
            : row.taxpayer_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'branch_id',
      title: t('branch') || 'Branch',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.branch
            ? row.branch.branch_name || row.branch.branch_code
            : row.branch_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'document_number',
      title: t('document_number') || 'Document Number',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.document_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'issue_date',
      title: t('issue_date') || 'Issue Date',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.issue_date || '-'}
        </span>
      ),
    },
    {
      accessor: 'expiry_date',
      title: t('expiry_date') || 'Expiry Date',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.expiry_date || '-'}
        </span>
      ),
    },
    {
      accessor: 'status_id',
      title: t('status') || 'Status',
      render: (row: TaxDocumentRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.status
            ? `${row.status.code || ''} - ${row.status.description || ''}`
            : row.status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'file_url',
      title: t('file') || 'File',
      render: (row: TaxDocumentRow) => (
        <a
          href={row.file_url}
          target='_blank'
          rel='noopener noreferrer'
          className='text-primary underline'
        >
          {t('view') || 'View'}
        </a>
      ),
    },
    // --- Action
    {
      accessor: 'action',
      title: t('action') || 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<TaxDocumentRow>
      title={t('tax_document') || 'Tax Document'}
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
      detailPath='/taxation/master_data/taxpayer_profile/tax_document'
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

export default TaxDocumentTable;
