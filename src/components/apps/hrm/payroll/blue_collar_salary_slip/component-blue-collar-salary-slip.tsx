'use client';

import {
  ChartBarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline';
import { useQueryClient } from '@tanstack/react-query';
import React, { useMemo, useState } from 'react';
import Select, { SingleValue } from 'react-select';
import Swal from 'sweetalert2';

import { writeCurrency } from '@/lib/money';
import { useGetAllEmployeeBlue } from '@/hooks/hrm/employee/useGetAllEmployee';
import { useCreateSalarySlipBatch } from '@/hooks/hrm/payroll/usePayrollApi';
import { useGetAllEmployeeSalarySlipsBlue } from '@/hooks/hrm/salary_slip/useGetAllSalarySlip';

import BlueCollarSalarySlipTable from '@/components/apps/hrm/payroll/blue_collar_salary_slip/_components/blue-collar-salary-slip-table';

import type {
  BlueCollarSalarySlip,
  EmployeeCategory,
} from '@/helpers/utils/hrm/salary_slip';

type SelectedOption = {
  value: string;
  label: string;
};

type SalarySlipWithEmployee = BlueCollarSalarySlip & {
  fullname: string;
  employee_category?: EmployeeCategory;
};

// No ItemPatched needed; use SalarySlipWithEmployee directly

const ComponentBlueCollarSalarySlip = () => {
  const [selectedEmployee, setSelectedEmployee] = useState<string | null>(null);
  const [selectedYear, setSelectedYear] = useState<string | null>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);
  const [selectedStatus, setSelectedStatus] = useState<string | null>(null);
  const [selectedCategory] = useState<EmployeeCategory | 'ALL'>('BLUE_COLLAR');
  const [showBatchActions] = useState(false);

  const queryClient = useQueryClient();

  const { data: combinedData, isLoading } = useGetAllEmployeeSalarySlipsBlue();
  const createBatch = useCreateSalarySlipBatch();
  const { data: employeesData, isLoading: isLoadingEmployees } =
    useGetAllEmployeeBlue();

  // Enhanced statistics with useMemo for performance
  const statistics = useMemo(() => {
    if (!combinedData) return null;

    const filteredItems = (combinedData as SalarySlipWithEmployee[]).filter(
      item =>
        item.employee_category === 'BLUE_COLLAR' || !item.employee_category,
    );
    const totalEmployees = new Set(
      filteredItems.map(item => item.employee_pkid),
    ).size;
    const totalSalary = filteredItems.reduce(
      (sum: number, item) => sum + Number(item.net_salary || 0),
      0,
    );
    const pendingCount = filteredItems.filter(
      item => item.payment_status === 'CALCULATED',
    ).length;
    const paidCount = filteredItems.filter(
      item => item.payment_status === 'PAID',
    ).length;
    const totalHours = filteredItems.reduce(
      (sum: number, item) => sum + Number(item.total_hours || 0),
      0,
    );
    const overtimeHours = filteredItems.reduce(
      (sum: number, item) => sum + Number(item.overtime_hours || 0),
      0,
    );

    return {
      totalEmployees,
      totalSalary,
      pendingCount,
      paidCount,
      totalHours,
      overtimeHours,
    };
  }, [combinedData]);
  const handleWriteCurrency = (value: number) => writeCurrency(value);

  const handleEmployeeChange = (
    selectedOption: SingleValue<SelectedOption>,
  ) => {
    setSelectedEmployee(selectedOption ? selectedOption.value : null);
  };

  const handleYearChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedYear(selectedOption ? selectedOption.value : null);
  };

  const handleMonthChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedMonth(selectedOption ? selectedOption.value : null);
  };

  const handleStatusChange = (selectedOption: SingleValue<SelectedOption>) => {
    setSelectedStatus(selectedOption ? selectedOption.value : null);
  };

  const handleBatchGenerate = async () => {
    if (!selectedMonth || !selectedYear) {
      Swal.fire(
        'Info',
        'Please select month and year before generating.',
        'info',
      );
      return;
    }
    try {
      await createBatch.mutateAsync({
        period_month: Number(selectedMonth),
        period_year: Number(selectedYear),
        employee_pkids: selectedEmployee
          ? [Number(selectedEmployee)]
          : undefined,
        include_processed: false,
        employee_category: 'BLUE_COLLAR',
      });
      await queryClient.invalidateQueries({ queryKey: ['salarySlipsBlue'] });
      Swal.fire('Success', 'Salary slip(s) generated.', 'success');
    } catch {
      Swal.fire('Error', 'Failed to generate salary slip(s).', 'error');
    }
  };

  const filteredData = (combinedData as SalarySlipWithEmployee[])
    ?.filter(item => {
      return (
        (!selectedEmployee ||
          item.employee_pkid?.toString() === selectedEmployee) &&
        (!selectedYear || item.period_year?.toString() === selectedYear) &&
        (!selectedMonth || item.period_month?.toString() === selectedMonth) &&
        (!selectedStatus || item.payment_status === selectedStatus) &&
        (selectedCategory === 'ALL' ||
          item.employee_category === selectedCategory ||
          (selectedCategory === 'BLUE_COLLAR' && !item.employee_category)) // Legacy support
      );
    })
    ?.map(item => {
      const newItem = {
        ...item,
        net_salary: handleWriteCurrency(Number(item.net_salary)),
        company_contribution: handleWriteCurrency(
          Number(item.health_insurance_company) +
            Number(item.social_security_jht_company) +
            Number(item.social_security_jp_company) +
            Number(item.social_security_jkk) +
            Number(item.social_security_jkm),
        ),
      };
      return newItem;
    });
  const employeeOptions = (employeesData?.data || [])
    .filter(
      (e: { pkid: number | string; fullname: string }) =>
        e.pkid != null && e.fullname != null,
    )
    .map((e: { pkid: number | string; fullname: string }) => ({
      value: e.pkid.toString(),
      label: e.fullname,
    }));

  const monthOptions = [
    { value: '1', label: 'January' },
    { value: '2', label: 'February' },
    { value: '3', label: 'March' },
    { value: '4', label: 'April' },
    { value: '5', label: 'May' },
    { value: '6', label: 'June' },
    { value: '7', label: 'July' },
    { value: '8', label: 'August' },
    { value: '9', label: 'September' },
    { value: '10', label: 'October' },
    { value: '11', label: 'November' },
    { value: '12', label: 'December' },
  ];

  // Static year options around current year
  const currentYear = new Date().getFullYear();
  const yearOptions = Array.from({ length: 5 }, (_, i) => {
    const y = (currentYear - 2 + i).toString();
    return { value: y, label: y };
  });

  const statusOptions = [
    { value: 'CALCULATED', label: 'Calculated' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'PAID', label: 'Paid' },
    { value: 'CANCELLED', label: 'Cancelled' },
  ];
  const categoryOptions = [
    { value: 'ALL', label: 'All Categories' },
    { value: 'WHITE_COLLAR', label: '🏢 White Collar (Salaried)' },
    { value: 'BLUE_COLLAR', label: '🔧 Blue Collar (Hourly)' },
    { value: 'MANAGEMENT', label: '👔 Management' },
    { value: 'EXECUTIVE', label: '⭐ Executive' },
    { value: 'OUTSOURCE', label: '🔗 Outsource' },
  ];

  return (
    <div className='space-y-5'>
      {/* Enhanced Statistics Dashboard for Blue Collar */}
      {statistics && (
        <div className='grid grid-cols-1 md:grid-cols-6 gap-4 mb-6'>
          <div className='bg-gradient-to-r from-cyan-500 to-cyan-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-cyan-100 text-sm'>Blue Collar Workers</p>
                <p className='text-2xl font-bold'>
                  {statistics.totalEmployees}
                </p>
              </div>
              <UserGroupIcon className='h-8 w-8 text-cyan-200' />
            </div>
          </div>

          <div className='bg-gradient-to-r from-green-500 to-green-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-green-100 text-sm'>Total Hourly Pay</p>
                <p className='text-2xl font-bold'>
                  {handleWriteCurrency(statistics.totalSalary)}
                </p>
              </div>
              <CurrencyDollarIcon className='h-8 w-8 text-green-200' />
            </div>
          </div>

          <div className='bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-blue-100 text-sm'>Total Hours</p>
                <p className='text-2xl font-bold'>{statistics.totalHours}h</p>
              </div>
              <ClockIcon className='h-8 w-8 text-blue-200' />
            </div>
          </div>

          <div className='bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-yellow-100 text-sm'>Overtime Hours</p>
                <p className='text-2xl font-bold'>
                  {statistics.overtimeHours}h
                </p>
              </div>
              <ChartBarIcon className='h-8 w-8 text-yellow-200' />
            </div>
          </div>

          <div className='bg-gradient-to-r from-orange-500 to-orange-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-orange-100 text-sm'>Pending Slips</p>
                <p className='text-2xl font-bold'>{statistics.pendingCount}</p>
              </div>
              <ClockIcon className='h-8 w-8 text-orange-200' />
            </div>
          </div>

          <div className='bg-gradient-to-r from-purple-500 to-purple-600 rounded-lg p-4 text-white'>
            <div className='flex items-center justify-between'>
              <div>
                <p className='text-purple-100 text-sm'>Paid Slips</p>
                <p className='text-2xl font-bold'>{statistics.paidCount}</p>
              </div>
              <ChartBarIcon className='h-8 w-8 text-purple-200' />
            </div>
          </div>
        </div>
      )}

      <div className='relative flex h-full flex-col gap-5'>
        {/* Enhanced Filter Section */}
        <div className='bg-white rounded-lg border p-4 shadow-sm'>
          <div className='flex items-center justify-between mb-4'>
            <h3 className='text-lg font-semibold text-gray-900 flex items-center'>
              🔧 Blue Collar Salary Slips
              <span className='ml-2 px-2 py-1 bg-cyan-100 text-cyan-800 text-xs rounded-full'>
                Hourly Workers
              </span>
            </h3>
            <div className='flex gap-2'>
              <button
                className='btn btn-primary flex items-center gap-2'
                onClick={handleBatchGenerate}
                disabled={
                  !selectedMonth || !selectedYear || createBatch.isPending
                }
                title='Generate slips for selected month/year (optionally employee)'
              >
                {createBatch.isPending ? 'Generating...' : '⏰ Generate'}
              </button>
            </div>
          </div>
          <div className='grid grid-cols-1 md:grid-cols-5 gap-4'>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Employee Category
              </label>
              <Select
                options={categoryOptions}
                // onChange={handleCategoryChange}
                value={categoryOptions.find(
                  opt => opt.value === selectedCategory,
                )}
                placeholder='Select Category'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Employee
              </label>
              <Select
                options={employeeOptions}
                onChange={handleEmployeeChange}
                isClearable
                isLoading={isLoadingEmployees}
                placeholder='Select Employee'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Month
              </label>
              <Select
                options={monthOptions}
                onChange={handleMonthChange}
                isClearable
                placeholder='Select Month'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Year
              </label>
              <Select
                options={yearOptions}
                onChange={handleYearChange}
                isClearable
                placeholder='Select Year'
                className='react-select-container'
              />
            </div>
            <div className='w-full'>
              <label className='mb-1 block font-medium text-gray-700'>
                Status
              </label>
              <Select
                options={statusOptions}
                onChange={handleStatusChange}
                isClearable
                placeholder='Select Status'
                className='react-select-container'
              />
            </div>
          </div>{' '}
        </div>

        {/* Enhanced Data Table with Category Visualization */}
        <div className='bg-white rounded-lg border shadow-sm'>
          <BlueCollarSalarySlipTable
            data={filteredData || []}
            isLoading={isLoading}
          />
        </div>

        {/* Batch Actions Panel */}
        {showBatchActions && filteredData && filteredData.length > 0 && (
          <div className='bg-gray-50 rounded-lg border p-4'>
            <h4 className='text-md font-semibold mb-3 text-gray-800'>
              Batch Actions for Hourly Workers
            </h4>
            <div className='flex gap-3'>
              <button className='btn btn-success flex items-center gap-2'>
                ✅ Mark All as Paid
              </button>
              <button className='btn btn-warning flex items-center gap-2'>
                📝 Calculate Overtime
              </button>
              <button className='btn btn-info flex items-center gap-2'>
                📊 Export Time Sheets
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComponentBlueCollarSalarySlip;
