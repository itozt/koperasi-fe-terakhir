import {
  CheckCircle as IconCircleCheck,
  DollarSign as IconDollarSignCircle,
  Eye as IconEye,
  Plus as IconPlus,
} from 'lucide-react';
import { useRouter } from 'next/navigation';

import { writeCurrency } from '@/lib/money';

import RenderHRMDataTable from '@/components/commons/hrm-data-tables';

import { WhiteCollarSummary } from '@/helpers/utils/hrm/payroll';

// Extend WhiteCollarSummary to work with MyData interface expected by RenderHRMDataTable
type WhiteCollarSummaryData = WhiteCollarSummary & { [key: string]: unknown };

interface IProps {
  data?: WhiteCollarSummary[];
  isLoading?: boolean;
  refetch?: () => void;
  onGenerateSingle?: (employeePkid: number) => void;
  onApprove?: (salarySlipId: number) => void;
  onPay?: (salarySlipId: number) => void;
}

const WhiteCollarSalarySlipTable = ({
  data,
  isLoading,
  refetch,
  onGenerateSingle,
  onApprove,
  onPay,
}: IProps) => {
  const router = useRouter();

  const handleViewDetail = (salarySlipId: number) => {
    router.push(`/hrm/payroll/white_collar_salary_slip/${salarySlipId}`);
  };
  const cols = [
    { accessor: 'pkid', title: 'ID' },
    {
      accessor: 'employee_name',
      title: 'Employee',
      render: (row: WhiteCollarSummaryData) => (
        <div>
          <div className='font-medium'>
            {row.Employee?.fullname || `Employee ${row.employee_pkid}`}
          </div>
          <div className='text-sm text-gray-500'>
            {row.Employee?.code || row.employee_pkid}
          </div>
        </div>
      ),
    },
    { accessor: 'code', title: 'Code' },
    { accessor: 'period_month', title: 'Month' },
    { accessor: 'period_year', title: 'Year' },
    {
      accessor: 'base_salary',
      title: 'Base Salary',
      render: (row: WhiteCollarSummaryData) =>
        writeCurrency(Number(row.base_salary)),
    },
    {
      accessor: 'gross_salary',
      title: 'Gross Salary',
      render: (row: WhiteCollarSummaryData) =>
        writeCurrency(Number(row.gross_salary)),
    },
    {
      accessor: 'net_salary',
      title: 'Net Salary',
      render: (row: WhiteCollarSummaryData) =>
        writeCurrency(Number(row.net_salary)),
    },
    {
      accessor: 'payment_status',
      title: 'Status',
      render: (row: WhiteCollarSummaryData) => (
        <span
          className={`px-2 py-1 text-xs font-medium rounded-full ${
            row.payment_status === 'PAID'
              ? 'bg-green-100 text-green-800'
              : row.payment_status === 'APPROVED'
                ? 'bg-blue-100 text-blue-800'
                : row.payment_status === 'CALCULATED'
                  ? 'bg-yellow-100 text-yellow-800'
                  : 'bg-gray-100 text-gray-800'
          }`}
        >
          {row.payment_status}
        </span>
      ),
    },
    {
      accessor: 'actions',
      title: 'Actions',
      render: (row: WhiteCollarSummaryData) => (
        <div className='flex items-center gap-2'>
          {/* Generate Single Salary Slip - Only if no salary slip exists */}
          {!row.pkid && onGenerateSingle && (
            <button
              onClick={() => onGenerateSingle(row.employee_pkid)}
              className='p-1 text-blue-600 hover:text-blue-800 transition-colors'
              title='Generate Salary Slip'
            >
              <IconPlus className='w-4 h-4' />
            </button>
          )}

          {/* View Detail - Available if salary slip exists */}
          {row.pkid && (
            <button
              onClick={() => handleViewDetail(row.pkid)}
              className='p-1 text-gray-600 hover:text-gray-800 transition-colors'
              title='View Salary Slip Details'
            >
              <IconEye className='w-4 h-4' />
            </button>
          )}

          {/* Approve - Only if status is CALCULATED */}
          {row.payment_status === 'CALCULATED' && onApprove && (
            <button
              onClick={() => onApprove(row.pkid)}
              className='p-1 text-green-600 hover:text-green-800 transition-colors'
              title='Approve Salary Slip'
            >
              <IconCircleCheck className='w-4 h-4' />
            </button>
          )}

          {/* Pay - Only if status is APPROVED */}
          {row.payment_status === 'APPROVED' && onPay && (
            <button
              onClick={() => onPay(row.pkid)}
              className='p-1 text-emerald-600 hover:text-emerald-800 transition-colors'
              title='Mark as Paid'
            >
              <IconDollarSignCircle className='w-4 h-4' />
            </button>
          )}
        </div>
      ),
    },
  ];

  // Cast data to match MyData interface expected by RenderHRMDataTable
  const tableData = (data || []) as WhiteCollarSummaryData[];

  return (
    <RenderHRMDataTable<WhiteCollarSummaryData>
      title='White Collar Salary Slip'
      data={tableData}
      columns={cols}
      isLoading={isLoading}
      refetch={refetch}
      hide_columns={[]}
      detailPath='/hrm/payroll/white_collar_salary_slip'
      action='R'
    />
  );
};

export default WhiteCollarSalarySlipTable;
