import React from 'react';

import { useToggleBPJSStatus } from '@/hooks/hrm/bpjs/useToggleBPJSStatus';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

import { AssignBPJSProperty } from '@/helpers/utils/hrm/bpjs';

export enum BPJSType {
  KESEHATAN = 'KESEHATAN',
  JHT = 'JHT',
  JKK = 'JKK',
  JKM = 'JKM',
  JP = 'JP',
}

interface BPJSTableProps {
  selectedEmployee: string | null;
  bpjsList: AssignBPJSProperty[];
  isLoadingBPJS: boolean;
  refetchBPJS: () => void;
}

interface BPJSTableRow extends AssignBPJSProperty {
  pkid: string;
  is_active: boolean;
  [key: string]: unknown;
}

const BPJSTable: React.FC<BPJSTableProps> = ({
  selectedEmployee,
  bpjsList,
  isLoadingBPJS,
  refetchBPJS,
}) => {
  const toggleStatus = useToggleBPJSStatus();

  const handleStatusChange = async (id: string, status: string) => {
    await toggleStatus.mutateAsync({
      id,
      status: status === 'ACTIVE' ? 'Active' : 'Inactive',
    });
    refetchBPJS();
  };

  const columns = [
    {
      accessor: 'bpjs_type',
      title: 'BPJS Type',
      render: (row: BPJSTableRow) => row.bpjs_type,
    },
    {
      accessor: 'calculation_type',
      title: 'Calculation Type',
      render: (row: BPJSTableRow) => row.calculation_type ?? '',
    },
    {
      accessor: 'amount',
      title: 'Amount',
      render: (row: BPJSTableRow) => {
        if (row.calculation_type === 'PERCENTAGE') {
          return `Company: ${row.company_percentage ?? '-'}% | Employee: ${
            row.employee_percentage ?? '-'
          }`;
        } else if (row.calculation_type === 'FIXED') {
          return `Company: Rp${row.company_amount ?? '-'} | Employee: Rp${
            row.employee_amount ?? '-'
          }`;
        } else {
          return '-';
        }
      },
    },
    {
      accessor: 'status',
      title: 'Status',
      render: (row: BPJSTableRow) => (
        <select
          value={row.is_active ? 'ACTIVE' : 'INACTIVE'}
          onChange={e => handleStatusChange(row.pkid, e.target.value)}
          className='form-input'
        >
          <option value='ACTIVE'>Enable</option>
          <option value='INACTIVE'>Disable</option>
        </select>
      ),
    },
  ];

  if (!selectedEmployee) return null;

  return (
    <RenderHRMDataTable
      title='Daftar BPJS'
      data={bpjsList as BPJSTableRow[]}
      columns={columns}
      isLoading={isLoadingBPJS}
    />
  );
};

export default BPJSTable;
