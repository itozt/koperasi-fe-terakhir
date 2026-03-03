import React from 'react';

import { getTranslation } from '@/lib/lang/i18n';
import type { TaxPayerRow } from '@/hooks/taxation/master_data/taxpayer_profile/company/types';

import RenderDataTableTaxation from '@/components/apps/taxation/data-tables';

interface IProps {
  data?: TaxPayerRow[];
  isLoading?: boolean;
  refetch?: () => void;
  exportCSV?: () => void;
  onEditRow?: (data: TaxPayerRow) => void;
  onBulkInsert?: () => void;
  onPrint?: () => void;
  tableRef?: React.Ref<HTMLDivElement>;
  filterDropdown?: React.ReactNode;
  deleteFunc?: (row: TaxPayerRow) => void | Promise<void>;
  hardDeleteFunc?: (row: TaxPayerRow) => void | Promise<void>;
  restoreFunc?: (row: TaxPayerRow) => void | Promise<void>;
  filter?: {
    includeDeleted: boolean;
    onlyDeleted: boolean;
    setIncludeDeleted: (v: boolean) => void;
    setOnlyDeleted: (v: boolean) => void;
  };
}

const getCellClass = (row: TaxPayerRow) =>
  row.is_deleted
    ? 'bg-red-100 text-red-900 px-2 py-1 rounded font-semibold'
    : undefined;

function formatDate(v: string | Date | undefined | null): string {
  if (!v) return '-';
  if (typeof v === 'string') {
    if (!v || v === 'null') return '-';
    const d = new Date(v);
    if (!isNaN(d.getTime())) {
      return d.toLocaleDateString();
    }
    return v;
  }
  if (v instanceof Date) return v.toLocaleDateString();
  return '-';
}

const TaxPayerTable = ({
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
    // Basic Info
    {
      accessor: 'tax_number',
      title: 'Tax Number',
      render: (row: TaxPayerRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 160, display: 'inline-block' }}
        >
          {row.tax_number}
        </span>
      ),
    },
    {
      accessor: 'npwp_branch_number',
      title: 'NPWP Branch',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.npwp_branch_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'company_name',
      title: 'Company Name',
      render: (row: TaxPayerRow) => (
        <span
          className={getCellClass(row)}
          style={{ minWidth: 200, display: 'inline-block' }}
        >
          {row.company_name}
        </span>
      ),
    },
    {
      accessor: 'beneficial_owner_name',
      title: 'Beneficial Owner Name',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 160, display: 'inline-block' }}>
          {row.beneficial_owner_name || '-'}
        </span>
      ),
    },
    {
      accessor: 'company_type',
      title: 'Company Type',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.company_type || '-'}
        </span>
      ),
    },
    {
      accessor: 'deed_number',
      title: 'Deed Number',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.deed_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'deed_file_url',
      title: 'Deed File URL',
      render: (row: TaxPayerRow) => (
        <span
          style={{
            minWidth: 180,
            display: 'inline-block',
            wordBreak: 'break-all',
          }}
        >
          {row.deed_file_url || '-'}
        </span>
      ),
    },
    // Address
    {
      accessor: 'address',
      title: 'Address',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 220, display: 'inline-block' }}>
          {row.address || '-'}
        </span>
      ),
    },
    {
      accessor: 'city',
      title: 'City',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 100, display: 'inline-block' }}>
          {row.city || '-'}
        </span>
      ),
    },
    {
      accessor: 'state_province',
      title: 'State/Province',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.state_province || '-'}
        </span>
      ),
    },
    {
      accessor: 'postal_code',
      title: 'Postal Code',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 100, display: 'inline-block' }}>
          {row.postal_code || '-'}
        </span>
      ),
    },
    // Status & Types
    {
      accessor: 'is_vat_registered',
      title: 'VAT Registered',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_vat_registered ? t('yes') : t('no')}
        </span>
      ),
    },
    {
      accessor: 'is_pkp',
      title: 'PKP',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 50, display: 'inline-block' }}>
          {row.is_pkp ? t('yes') : t('no')}
        </span>
      ),
    },
    {
      accessor: 'vat_number',
      title: 'VAT Number',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.vat_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'taxpayer_type_id',
      title: 'Taxpayer Type',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.taxpayer_type_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'taxpayer_status_id',
      title: 'Taxpayer Status',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {row.taxpayer_status_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'business_type',
      title: 'Business Type',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 140, display: 'inline-block' }}>
          {row.business_type || '-'}
        </span>
      ),
    },
    {
      accessor: 'industry_code',
      title: 'Industry Code',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.industry_code || '-'}
        </span>
      ),
    },
    {
      accessor: 'tax_office_code',
      title: 'Tax Office Code',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.tax_office_code || '-'}
        </span>
      ),
    },
    // Contact
    {
      accessor: 'email',
      title: 'Email',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 180, display: 'inline-block' }}>
          {row.email || '-'}
        </span>
      ),
    },
    {
      accessor: 'phone',
      title: 'Phone',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.phone || '-'}
        </span>
      ),
    },
    {
      accessor: 'nik',
      title: 'NIK',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.nik || '-'}
        </span>
      ),
    },
    // Dates
    {
      accessor: 'registration_date',
      title: 'Registration Date',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.registration_date)}
        </span>
      ),
    },
    {
      accessor: 'vat_registration_date',
      title: 'VAT Registration Date',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.vat_registration_date)}
        </span>
      ),
    },
    {
      accessor: 'npwp_valid_date',
      title: 'NPWP Valid Date',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.npwp_valid_date)}
        </span>
      ),
    },
    {
      accessor: 'npwp_expiry_date',
      title: 'NPWP Expiry Date',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.npwp_expiry_date)}
        </span>
      ),
    },
    // Group member
    {
      accessor: 'is_group_member',
      title: 'Group Member',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 80, display: 'inline-block' }}>
          {row.is_group_member ? t('yes') : t('no')}
        </span>
      ),
    },
    // Certificate
    {
      accessor: 'certificate_serial_number',
      title: 'Certificate Serial',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.certificate_serial_number || '-'}
        </span>
      ),
    },
    {
      accessor: 'certificate_valid_from',
      title: 'Cert Valid From',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.certificate_valid_from)}
        </span>
      ),
    },
    {
      accessor: 'certificate_valid_to',
      title: 'Cert Valid To',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.certificate_valid_to)}
        </span>
      ),
    },
    // EFIN
    {
      accessor: 'efin_code',
      title: 'EFIN Code',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.efin_code || '-'}
        </span>
      ),
    },
    // API Credential
    {
      accessor: 'api_credential_id',
      title: 'API Credential ID',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.api_credential_id || '-'}
        </span>
      ),
    },
    {
      accessor: 'api_credential_expiry',
      title: 'API Credential Expiry',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 110, display: 'inline-block' }}>
          {formatDate(row.api_credential_expiry)}
        </span>
      ),
    },
    // Income Tax Method
    {
      accessor: 'income_tax_calculation_method',
      title: 'Income Tax Method',
      render: (row: TaxPayerRow) => (
        <span style={{ minWidth: 120, display: 'inline-block' }}>
          {row.income_tax_calculation_method || '-'}
        </span>
      ),
    },
    // --- Action
    {
      accessor: 'action',
      title: 'Action',
    },
  ];

  return (
    <RenderDataTableTaxation<TaxPayerRow>
      title={t('taxpayer')}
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
      detailPath='/taxation/master_data/taxpayer_profile/company'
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

export default TaxPayerTable;
