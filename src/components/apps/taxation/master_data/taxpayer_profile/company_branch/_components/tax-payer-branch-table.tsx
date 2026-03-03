import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxpayerBranchRow } from '@/hooks/taxation/master_data/taxpayer_profile/company_branch/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxpayerBranchRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxpayerBranchRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxpayerBranchRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxpayerBranchRow) => void | Promise<void>;
  restoreFunc?: (row: TaxpayerBranchRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxpayerBranchRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

const TaxpayerBranchTable = ({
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
      accessor: 'branch_code',
      title: t('branch_code'),
      render: (row: TaxpayerBranchRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 100, display: 'inline-block' }}
        >
          {row.branch_code}
        </span>
      ),
    },
    {
      accessor: 'branch_name',
      title: t('branch_name'),
      render: (row: TaxpayerBranchRow) => (
        <span style={{ minWidth: 120 }}>{row.branch_name}</span>
      ),
    },
    {
      accessor: 'branch_tax_id',
      title: t('branch_tax_id'),
      render: (row: TaxpayerBranchRow) => <span>{row.branch_tax_id}</span>,
    },
    {
      accessor: 'npwp_branch_number',
      title: t('npwp_branch_number'),
      render: (row: TaxpayerBranchRow) => <span>{row.npwp_branch_number}</span>,
    },
    {
      accessor: 'npwp_valid_date',
      title: t('npwp_valid_date'),
      render: (row: TaxpayerBranchRow) => <span>{row.npwp_valid_date}</span>,
    },
    {
      accessor: 'tax_office_code',
      title: t('tax_office'),
      render: (row: TaxpayerBranchRow) => (
        <span>
          {row.taxOffice
            ? `${row.taxOffice.code} - ${row.taxOffice.name}`
            : row.tax_office_code}
        </span>
      ),
    },
    {
      accessor: 'branch_status_id',
      title: t('branch_status_id'),
      render: (row: TaxpayerBranchRow) => (
        <span>
          {row.branchStatus
            ? `${row.branchStatus.code} - ${row.branchStatus.description}`
            : row.branch_status_id}
        </span>
      ),
    },
    {
      accessor: 'parent_branch_id',
      title: t('parent_branch_id'),
      render: (row: TaxpayerBranchRow) => (
        <span>
          {row.parentBranch
            ? `${row.parentBranch.branch_code} - ${row.parentBranch.branch_name}`
            : row.parent_branch_id}
        </span>
      ),
    },
    {
      accessor: 'address',
      title: t('address'),
      render: (row: TaxpayerBranchRow) => <span>{row.address}</span>,
    },
    {
      accessor: 'city',
      title: t('city'),
      render: (row: TaxpayerBranchRow) => <span>{row.city}</span>,
    },
    {
      accessor: 'state_province',
      title: t('state_province'),
      render: (row: TaxpayerBranchRow) => <span>{row.state_province}</span>,
    },
    {
      accessor: 'postal_code',
      title: t('postal_code'),
      render: (row: TaxpayerBranchRow) => <span>{row.postal_code}</span>,
    },
    {
      accessor: 'phone',
      title: t('phone'),
      render: (row: TaxpayerBranchRow) => <span>{row.phone}</span>,
    },
    {
      accessor: 'email',
      title: t('email'),
      render: (row: TaxpayerBranchRow) => <span>{row.email}</span>,
    },
    {
      accessor: 'is_pkp',
      title: t('is_pkp'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.is_pkp ? 'Yes' : 'No'}</span>
      ),
    },
    {
      accessor: 'vat_number',
      title: t('vat_number'),
      render: (row: TaxpayerBranchRow) => <span>{row.vat_number}</span>,
    },
    {
      accessor: 'can_issue_tax_invoices',
      title: t('can_issue_tax_invoices'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.can_issue_tax_invoices ? 'Yes' : 'No'}</span>
      ),
    },
    {
      accessor: 'reports_through_hq',
      title: t('reports_through_hq'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.reports_through_hq ? 'Yes' : 'No'}</span>
      ),
    },
    {
      accessor: 'certificate_serial_number',
      title: t('certificate_serial_number'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.certificate_serial_number}</span>
      ),
    },
    {
      accessor: 'certificate_valid_from',
      title: t('certificate_valid_from'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.certificate_valid_from}</span>
      ),
    },
    {
      accessor: 'certificate_valid_to',
      title: t('certificate_valid_to'),
      render: (row: TaxpayerBranchRow) => (
        <span>{row.certificate_valid_to}</span>
      ),
    },
    {
      accessor: 'efin_code',
      title: t('efin_code'),
      render: (row: TaxpayerBranchRow) => <span>{row.efin_code}</span>,
    },
    // --- Action
    { accessor: 'action', title: t('action') || 'Action' },
  ];

  return (
    <RenderDataTableTaxation<TaxpayerBranchRow>
      title={t('branch') || 'Branch'}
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
      detailPath='/taxation/master_data/taxpayer_profile/company_branch'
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

export default TaxpayerBranchTable;
